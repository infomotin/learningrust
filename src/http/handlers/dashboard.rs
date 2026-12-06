use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::queue;
use laravel::workflow;
use serde_json::json;

use crate::http::handlers::learning_items::LearningItemView;
use crate::models::{LearningItem, LearningStatus, Role, User};
use crate::support::tenancy::{require_active_tenant, tenant_scope};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>, session: Session) -> laravel::Result<Page> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;

    let total_items = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant.id))
        .count()
        .await?;
    let my_items = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant.id))
        .filter(LearningItem::user_id.eq(user.id))
        .count()
        .await?;
    let completed_items = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant.id))
        .filter(LearningItem::status.eq(LearningStatus::Completed))
        .count()
        .await?;
    let team_members = User::query().filter(User::tenant_id.eq(tenant.id)).count().await?;

    let recent_items = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant.id))
        .with((LearningItem::user, LearningItem::tenant))
        .order_by(LearningItem::updated_at.desc())
        .order_by(LearningItem::id.desc())
        .limit(8)
        .get()
        .await?;
    let recent_item_views = recent_items
        .iter()
        .map(LearningItemView::from_model)
        .collect::<Vec<_>>();

    let role_permissions = Role::ALL
        .into_iter()
        .map(|role| {
            json!({
                "name": role,
                "label": role.label(),
                "description": role.description(),
                "permissions": role.permissions(),
            })
        })
        .collect::<Vec<_>>();

    // The automation card shows the real state of the queues and of the last workflow run,
    // instead of fixed numbers.
    let queue_connection = laravel::config().queue.default.clone();
    let default_queue = queue_sizes(&queue_connection, "default").await?;
    let workflow_queue = queue_sizes(&queue_connection, "workflows").await?;

    let workflow_run_id = session.get::<String>("workflow_run_id");
    let workflow_run = match workflow_run_id.as_deref() {
        Some(run_id) => match run_id.parse::<workflow::RunId>() {
            Ok(run_id) => workflow::find(run_id).await?,
            Err(_) => None,
        },
        None => None,
    };

    let workflow_status = workflow_run
        .as_ref()
        .map(|run| run.status().as_str().to_owned())
        .unwrap_or_else(|| "not-started".to_owned());
    let workflow_step = workflow_run
        .as_ref()
        .and_then(|run| run.steps().last())
        .map(|step| step.name().to_owned())
        .unwrap_or_else(|| "waiting to start".to_owned());

    Ok(inertia::render(
        "Dashboard",
        props! {
            stats => json!({
                "totalItems": total_items,
                "myItems": my_items,
                "completedItems": completed_items,
                "teamMembers": team_members,
            }),
            recentItems => recent_item_views,
            rolePermissions => role_permissions,
            queueDemo => json!({
                "queued": default_queue["pending"].as_u64().unwrap_or_default()
                    + workflow_queue["pending"].as_u64().unwrap_or_default(),
                "status": if default_queue["pending"].as_u64().unwrap_or_default() > 0 {
                    "Jobs are waiting"
                } else {
                    "Queue is drained"
                },
                "pending": default_queue["pending"],
                "delayed": default_queue["delayed"],
                "reserved": default_queue["reserved"],
            }),
            workflowDemo => json!({
                "run_id": workflow_run_id.unwrap_or_else(|| "not-started".to_owned()),
                "status": workflow_status,
                "step": workflow_step,
                "queued": workflow_queue["pending"],
            }),
        },
    ))
}

/// The number of jobs a queue holds, in each state.
///
/// A driver that cannot count its jobs, such as the `sync` connection, reports zeroes.
async fn queue_sizes(connection: &str, queue_name: &str) -> laravel::Result<serde_json::Value> {
    let sizes = queue::manager().sizes(connection, queue_name).await?;

    Ok(match sizes {
        Some(sizes) => json!({
            "pending": sizes.pending,
            "delayed": sizes.delayed,
            "reserved": sizes.reserved,
        }),
        None => json!({ "pending": 0, "delayed": 0, "reserved": 0 }),
    })
}

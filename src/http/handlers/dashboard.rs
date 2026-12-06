use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::learning_items::LearningItemView;
use crate::models::{LearningItem, LearningStatus, Role, User};
use crate::support::tenancy::{require_active_tenant, tenant_scope};

#[laravel::auth::page(home)]
pub async fn show(
    Authenticated(user): Authenticated<User>,
    session: Session,
) -> laravel::Result<Page> {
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
    let team_members = User::query()
        .filter(User::tenant_id.eq(tenant.id))
        .count()
        .await?;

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

    let workflow_run_id = session
        .get::<String>("workflow_run_id")
        .unwrap_or_else(|| "not-started".to_owned());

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
                "queued": 2,
                "status": "Database-backed queue ready",
            }),
            workflowDemo => json!({
                "run_id": workflow_run_id,
                "status": "Durable workflow enabled",
                "step": "prepare learning item",
            }),
        },
    ))
}

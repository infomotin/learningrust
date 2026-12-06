use laravel::model::update;
use laravel::prelude::*;

use crate::models::{LearningItem, LearningItemPolicy, LearningStatus, User};
use crate::support::tenancy::{require_active_tenant, tenant_scope};

pub async fn store(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<Redirect> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::complete, (&item, tenant.id)).await?;

    let mut item = item;
    update!(item {
        status: LearningStatus::Completed,
        completed_at: laravel::now().timestamp(),
        processing_status: "ready",
    })
    .await?;

    Ok(redirect!(crate::http::handlers::learning_items::show, &item)
        .with("status", "Learning item completed."))
}

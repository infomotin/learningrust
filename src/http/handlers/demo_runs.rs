use laravel::prelude::*;

use crate::actions::learning_items::queue_demo_batch;
use crate::models::User;
use crate::support::tenancy::{require_active_tenant, tenant_scope};

pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
) -> laravel::Result<Redirect> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;

    if !user.has_permission("reports.view") {
        laravel::abort!(403, "Your role cannot run the background demo.");
    }

    let batch_id = queue_demo_batch(tenant.id).await?;
    let message = batch_id
        .map(|id| format!("Demo batch {id} was queued."))
        .unwrap_or_else(|| "There are no learning items to queue.".to_owned());
    session.put("demo_status", message.clone());

    Ok(Redirect::to("/dashboard").with("status", message))
}

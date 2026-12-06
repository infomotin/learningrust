use laravel::console::{Console, command};

use crate::actions::learning_items::queue_demo_batch;
use crate::console::send_daily_learning_digest;
use crate::models::Tenant;

/// Run the queue, batch, and workflow learning demo for a tenant.
#[command("lab:run-demo")]
pub async fn run_demo(
    /// The tenant to process. The first tenant is used when omitted.
    #[arg(long)]
    tenant_id: Option<u64>,
    console: &mut Console,
) -> laravel::Result<()> {
    let tenant_id = match tenant_id {
        Some(tenant_id) => tenant_id,
        None => Tenant::query()
            .order_by(Tenant::id)
            .first()
            .await?
            .map(|tenant| tenant.id)
            .ok_or_else(|| laravel::Error::msg("No tenants are available."))?,
    };

    let batch_id = queue_demo_batch(tenant_id).await?;
    console.success(format!(
        "Queued the learning demo batch {} for tenant {}.",
        batch_id.map(|id| id.to_string()).unwrap_or_else(|| "none".to_owned()),
        tenant_id
    ));

    Ok(())
}

/// Send the daily learning activity digest.
#[command("lab:send-digest")]
pub async fn send_digest(console: &mut Console) -> laravel::Result<()> {
    send_daily_learning_digest().await?;
    console.success("Daily learning digest prepared.");

    Ok(())
}

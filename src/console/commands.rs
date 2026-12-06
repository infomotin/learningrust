use std::time::Instant;

use laravel::console::{Console, command};

use crate::actions::learning_items::queue_demo_batch;
use crate::console::send_daily_learning_digest;
use crate::models::{LearningItem, Tenant};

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

/// Measure the tenant-scoped learning item query.
///
/// The command runs the query the dashboard and the list page use, so its numbers show how the
/// tenant filter, the eager loading, and the index on `learning_items` behave under repetition.
/// Build the release profile first, because a debug build measures the compiler, not the query:
///
/// ```shell
/// cargo run --release -- lab:benchmark --iterations 500
/// ```
#[command("lab:benchmark")]
pub async fn benchmark(
    /// How many queries to run.
    #[arg(long, default_value_t = 200)]
    iterations: u32,
    /// The tenant to read. The first tenant is used when omitted.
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

    let started = Instant::now();
    let mut rows = 0;

    for _ in 0..iterations {
        let items = LearningItem::query()
            .filter(LearningItem::tenant_id.eq(tenant_id))
            .with((LearningItem::user, LearningItem::tenant))
            .order_by(LearningItem::updated_at.desc())
            .order_by(LearningItem::id.desc())
            .limit(50)
            .get()
            .await?;

        rows += items.len();
    }

    let elapsed = started.elapsed();
    let average = elapsed.as_secs_f64() / f64::from(iterations.max(1));

    console.success(format!(
        "Ran {iterations} tenant-scoped queries in {:.2?} ({average:.3?} each, {rows} rows read).",
        elapsed
    ));

    Ok(())
}

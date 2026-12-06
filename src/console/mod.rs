pub mod commands;
mod inspire;

use laravel::schedule::{self, Schedule};

use crate::models::{LearningItem, Tenant};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.call(send_daily_learning_digest).daily_at("08:00");
}

pub async fn send_daily_learning_digest() -> laravel::Result<()> {
    let tenant_count = Tenant::query().count().await?;
    let item_count = LearningItem::query().count().await?;

    tracing::info!(
        tenant_count,
        item_count,
        "daily learning activity digest prepared"
    );

    Ok(())
}

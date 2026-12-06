use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::LearningItem;

#[derive(Queueable)]
pub struct RecordLearningActivity {
    pub item_id: u64,
    pub actor_id: u64,
}

#[job]
impl RecordLearningActivity {
    async fn handle(self) -> laravel::Result<()> {
        let mut item = LearningItem::find_or_fail(self.item_id).await?;

        update!(item {
            processing_status: "ready"
        })
        .await?;
        tracing::info!(
            item_id = self.item_id,
            actor_id = self.actor_id,
            "learning activity recorded"
        );

        Ok(())
    }
}

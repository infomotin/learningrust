use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::LearningItem;

#[derive(Queueable)]
pub struct ScoreLearningItem {
    pub item_id: u64,
}

#[job(tries = 3, backoff = [5.seconds(), 30.seconds()])]
impl ScoreLearningItem {
    async fn handle(self) -> laravel::Result<()> {
        let mut item = LearningItem::find_or_fail(self.item_id).await?;

        update!(item {
            processing_status: "scored"
        })
        .await?;

        Ok(())
    }
}

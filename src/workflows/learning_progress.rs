use laravel::model::update;
use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, workflow};

use crate::models::LearningItem;

#[derive(Queueable)]
pub struct LearningProgressWorkflow {
    pub item_id: u64,
    pub tenant_id: u64,
}

#[workflow(name = "learning.progress", queue = "workflows")]
impl LearningProgressWorkflow {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        run.step("prepare learning item", async {
            let mut item = LearningItem::find_or_fail(self.item_id).await?;
            update!(item {
                processing_status: "workflow_preparing"
            })
            .await?;

            Ok(())
        })
        .await?;

        run.sleep(10.minutes()).await?;

        run.step("request learning review", async {
            let mut item = LearningItem::find_or_fail(self.item_id).await?;
            update!(item {
                processing_status: "awaiting_review"
            })
            .await?;

            Ok(())
        })
        .await?;

        Ok(())
    }
}

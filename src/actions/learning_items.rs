use laravel::queue;

use crate::jobs::{RecordLearningActivity, ScoreLearningItem};
use crate::models::LearningItem;
use crate::workflows::LearningProgressWorkflow;

pub async fn queue_created_item(item: &LearningItem) -> laravel::Result<laravel::workflow::RunId> {
    queue::chain((
        ScoreLearningItem { item_id: item.id },
        RecordLearningActivity {
            item_id: item.id,
            actor_id: item.user_id,
        },
    ))
    .await?;

    let started = LearningProgressWorkflow {
        item_id: item.id,
        tenant_id: item.tenant_id,
    }
    .start()
    .await?;

    Ok(started)
}

pub async fn queue_demo_batch(tenant_id: u64) -> laravel::Result<Option<queue::BatchId>> {
    let items = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant_id))
        .order_by(LearningItem::id)
        .limit(20)
        .get()
        .await?;

    if items.is_empty() {
        return Ok(None);
    }

    let batch_id = queue::batch(
        items
            .into_iter()
            .map(|item| ScoreLearningItem { item_id: item.id }),
    )
    .await?;

    Ok(Some(batch_id))
}

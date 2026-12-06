use app::jobs::{RecordLearningActivity, ScoreLearningItem};
use app::models::{LearningItem, Tenant, User};
use laravel::testing::prelude::*;

async fn learning_item() -> laravel::Result<(Tenant, User, LearningItem)> {
    let tenant = Tenant::factory().create().await?;
    let user = User::factory().tenant(&tenant).create().await?;
    let item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &user)
        .create()
        .await?;

    Ok((tenant, user, item))
}

#[laravel::test]
async fn scoring_a_learning_item_marks_it_as_scored(app: Application) -> laravel::Result<()> {
    let (_tenant, _user, item) = learning_item().await?;

    app.job(ScoreLearningItem { item_id: item.id })
        .await
        .assert_succeeded();

    let item = LearningItem::find_or_fail(item.id).await?;

    assert_eq!(item.processing_status, "scored");

    Ok(())
}

#[laravel::test]
async fn recording_activity_marks_a_learning_item_as_ready(app: Application) -> laravel::Result<()> {
    let (_tenant, user, item) = learning_item().await?;

    app.job(RecordLearningActivity {
        item_id: item.id,
        actor_id: user.id,
    })
    .await
    .assert_succeeded();

    let item = LearningItem::find_or_fail(item.id).await?;

    assert_eq!(item.processing_status, "ready");

    Ok(())
}

#[laravel::test]
async fn the_scheduled_digest_can_run_on_demand(_app: Application) -> laravel::Result<()> {
    let (_tenant, _user, _item) = learning_item().await?;

    app::console::send_daily_learning_digest().await?;

    Ok(())
}

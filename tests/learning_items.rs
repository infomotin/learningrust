use app::models::{LearningItem, LearningStatus, Role, Tenant, User};
use laravel::testing::prelude::*;
use laravel::{queue, workflow};
use serde_json::Value;

#[laravel::test]
async fn managers_can_create_learning_items(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let manager = User::factory().tenant(&tenant).role(Role::Manager).create().await?;
    let _queue = queue::fake();
    let _workflows = workflow::fake();

    app.post("/learning-items")
        .acting_as(&manager)
        .form([
            ("title", "Learn Durable Workflows"),
            ("slug", "learn-durable-workflows"),
            ("summary", "Understand run.sleep and run.step."),
            ("status", "planned"),
            ("points", "20"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "learning_items",
        json!({
            "tenant_id": tenant.id,
            "title": "Learn Durable Workflows",
            "slug": "learn-durable-workflows",
            "status": "planned",
            "points": 20,
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn creating_a_learning_item_queues_work_and_starts_a_workflow(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let manager = User::factory().tenant(&tenant).role(Role::Manager).create().await?;
    let queue = queue::fake();
    let workflows = workflow::fake();

    app.post("/learning-items")
        .acting_as(&manager)
        .form([
            ("title", "Queued learning item"),
            ("slug", "queued-learning-item"),
            ("status", "planned"),
            ("points", "10"),
        ])
        .await
        .assert_redirect();

    queue.assert_chained::<(app::jobs::ScoreLearningItem, app::jobs::RecordLearningActivity)>();
    workflows.assert_started::<app::workflows::LearningProgressWorkflow>();

    Ok(())
}

#[laravel::test]
async fn learning_item_forms_validate_their_input(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let manager = User::factory().tenant(&tenant).role(Role::Manager).create().await?;

    app.post("/learning-items")
        .acting_as(&manager)
        .from("/learning-items/create")
        .form([
            ("title", ""),
            ("slug", "not a valid slug"),
            ("status", "planned"),
            ("points", "20"),
        ])
        .await
        .assert_redirect_back_with_errors(&["title", "slug"]);

    Ok(())
}

#[laravel::test]
async fn slugs_must_be_unique(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let manager = User::factory().tenant(&tenant).role(Role::Manager).create().await?;
    let _queue = queue::fake();
    let _workflows = workflow::fake();

    LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &manager)
        .create()
        .await?;

    app.post("/learning-items")
        .acting_as(&manager)
        .form([
            ("title", "Duplicate slug"),
            ("slug", "duplicate-slug"),
            ("status", "planned"),
            ("points", "10"),
        ])
        .await
        .assert_redirect();

    // The second attempt reuses the slug and is rejected with a conflict.
    app.post("/learning-items")
        .acting_as(&manager)
        .form([
            ("title", "Another duplicate slug"),
            ("slug", "duplicate-slug"),
            ("status", "planned"),
            ("points", "10"),
        ])
        .await
        .assert_status(409);

    let duplicate = LearningItem::query()
        .filter(LearningItem::slug.eq("duplicate-slug"))
        .count()
        .await?;

    assert_eq!(duplicate, 1);

    Ok(())
}

#[laravel::test]
async fn administrators_can_update_and_delete_learning_items(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let admin = User::factory().tenant(&tenant).role(Role::Admin).create().await?;
    let item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &admin)
        .create()
        .await?;

    app.put(format!("/learning-items/{}", item.id))
        .acting_as(&admin)
        .form([
            ("title", "Updated title"),
            ("slug", "updated-title"),
            ("summary", "Updated summary"),
            ("status", "in_progress"),
            ("points", "30"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "learning_items",
        json!({
            "id": item.id,
            "title": "Updated title",
            "status": "in_progress",
        }),
    )
    .await;

    app.delete(format!("/learning-items/{}", item.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/learning-items");

    app.assert_database_missing("learning_items", json!({ "id": item.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn members_can_complete_their_own_learning_items(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let member = User::factory().tenant(&tenant).role(Role::Member).create().await?;
    let item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &member)
        .create()
        .await?;

    app.post(format!("/learning-items/{}/completion", item.id))
        .acting_as(&member)
        .await
        .assert_redirect();

    let item = LearningItem::find_or_fail(item.id).await?;

    assert_eq!(item.status, LearningStatus::Completed);
    assert!(item.completed_at.is_some());

    Ok(())
}

#[laravel::test]
async fn the_json_api_creates_learning_items(app: Application) -> laravel::Result<()> {
    let tenant = Tenant::factory().create().await?;
    let manager = User::factory().tenant(&tenant).role(Role::Manager).create().await?;

    let response = app
        .post("/api/learning-items")
        .acting_as(&manager)
        .json(json!({
            "title": "API learning item",
            "slug": "api-learning-item",
            "summary": "Created through the JSON API.",
            "status": "planned",
            "points": 15,
        }))
        .await;

    response.assert_created();

    let body: Value = response.json();

    assert_eq!(body["data"]["title"], "API learning item");
    assert_eq!(body["data"]["tenant_name"], tenant.name);

    Ok(())
}

#[laravel::test]
async fn the_json_api_requires_authentication(app: Application) {
    app.get("/api/learning-items")
        .json(json!({}))
        .await
        .assert_unauthorized();
}

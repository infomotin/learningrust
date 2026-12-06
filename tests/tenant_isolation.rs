use app::models::{LearningItem, Tenant, User};
use app::seeders;
use laravel::testing::prelude::*;
use serde_json::Value;

#[laravel::test]
async fn a_tenant_only_lists_its_own_learning_items(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let member = User::first_where(User::email.eq("member@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme member");

    app.get("/learning-items")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("LearningItems/Index")
        .has_count("items", 3)
        .satisfies("items", |items: Vec<Value>| {
            items
                .iter()
                .all(|item| item["tenant_name"] == "Acme Learning Lab")
        });

    Ok(())
}

#[laravel::test]
async fn a_tenant_cannot_open_another_tenants_learning_item(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let member = User::first_where(User::email.eq("member@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme member");
    let globex_item = LearningItem::first_where(LearningItem::slug.eq("verify-cross-tenant-isolation"))
        .await?
        .expect("the demo seeder creates a Globex learning item");

    app.get(format!("/learning-items/{}", globex_item.id))
        .acting_as(&member)
        .await
        .assert_not_found();

    app.put(
        format!("/learning-items/{}", globex_item.id),
    )
    .acting_as(&member)
    .form([
        ("title", "Hijacked"),
        ("slug", "hijacked"),
        ("status", "planned"),
        ("points", "0"),
    ])
    .await
    .assert_not_found();

    app.delete(format!("/learning-items/{}", globex_item.id))
        .acting_as(&member)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn the_json_api_is_scoped_to_the_active_tenant(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let member = User::first_where(User::email.eq("member@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme member");

    let response = app.get("/api/learning-items").acting_as(&member).await;
    response.assert_ok();

    let body = response.json();
    let data = body["data"]
        .as_array()
        .expect("the API returns a data array")
        .clone();

    assert_eq!(data.len(), 3);
    assert!(
        data.iter()
            .all(|item| item["tenant_name"] == "Acme Learning Lab")
    );

    Ok(())
}

#[laravel::test]
async fn super_administrators_can_switch_tenants(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let super_admin = User::first_where(User::email.eq("superadmin@rustlearn.test"))
        .await?
        .expect("the demo seeder creates a super administrator");
    let globex = Tenant::first_where(Tenant::slug.eq("globex-academy"))
        .await?
        .expect("the demo seeder creates the Globex tenant");

    app.post("/tenant/switch")
        .acting_as(&super_admin)
        .form([("tenant_id", globex.id.to_string())])
        .await
        .assert_redirect_to("/dashboard")
        .assert_session_has("tenant_id", globex.id);

    Ok(())
}

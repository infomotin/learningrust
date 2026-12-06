use app::models::{LearningItem, Role, Tenant, User};
use laravel::testing::prelude::*;

async fn tenant_with_role(role: Role) -> laravel::Result<(Tenant, User)> {
    let tenant = Tenant::factory().create().await?;
    let user = User::factory().tenant(&tenant).role(role).create().await?;

    Ok((tenant, user))
}

#[laravel::test]
async fn guests_cannot_reach_protected_pages(app: Application) {
    app.get("/learning-items").await.assert_redirect_to("/login");
    app.get("/roles").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn viewers_cannot_create_learning_items(app: Application) -> laravel::Result<()> {
    let (_tenant, viewer) = tenant_with_role(Role::Viewer).await?;

    app.post("/learning-items")
        .acting_as(&viewer)
        .form([
            ("title", "Viewer attempt"),
            ("slug", "viewer-attempt"),
            ("status", "planned"),
            ("points", "5"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn viewers_cannot_delete_learning_items(app: Application) -> laravel::Result<()> {
    let (tenant, viewer) = tenant_with_role(Role::Viewer).await?;
    let owner = User::factory().tenant(&tenant).create().await?;
    let item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &owner)
        .create()
        .await?;

    app.delete(format!("/learning-items/{}", item.id))
        .acting_as(&viewer)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn members_can_only_update_their_own_learning_items(app: Application) -> laravel::Result<()> {
    let (tenant, member) = tenant_with_role(Role::Member).await?;
    let other_member = User::factory().tenant(&tenant).role(Role::Member).create().await?;
    let item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &other_member)
        .create()
        .await?;

    app.put(format!("/learning-items/{}", item.id))
        .acting_as(&member)
        .form([
            ("title", "Not my item"),
            ("slug", "not-my-item"),
            ("status", "planned"),
            ("points", "5"),
        ])
        .await
        .assert_forbidden();

    let own_item = LearningItem::factory()
        .for_(LearningItem::tenant, &tenant)
        .for_(LearningItem::user, &member)
        .create()
        .await?;

    app.put(format!("/learning-items/{}", own_item.id))
        .acting_as(&member)
        .form([
            ("title", "My item"),
            ("slug", "my-item"),
            ("status", "in_progress"),
            ("points", "15"),
        ])
        .await
        .assert_redirect();

    Ok(())
}

#[laravel::test]
async fn only_super_administrators_can_switch_tenants(app: Application) -> laravel::Result<()> {
    let (tenant, admin) = tenant_with_role(Role::Admin).await?;
    let other_tenant = Tenant::factory().create().await?;

    app.post("/tenant/switch")
        .acting_as(&admin)
        .form([("tenant_id", other_tenant.id.to_string())])
        .await
        .assert_forbidden();

    let _ = tenant;

    Ok(())
}

#[laravel::test]
async fn the_role_matrix_is_visible_to_authenticated_users(app: Application) -> laravel::Result<()> {
    let (_tenant, admin) = tenant_with_role(Role::Admin).await?;

    app.get("/roles")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Roles/Index")
        .has_count("roles", 5);

    Ok(())
}

use app::seeders;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_the_login_page(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_login_page_renders(app: Application) {
    app.get("/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login");
}

#[laravel::test]
async fn users_can_log_in(app: Application) {
    app.seed(seeders::demo).await;

    app.post("/login")
        .form([
            ("email", "admin@acme.test"),
            ("password", "password"),
        ])
        .await
        .assert_redirect_to("/dashboard")
        .assert_authenticated();
}

#[laravel::test]
async fn invalid_credentials_are_rejected(app: Application) {
    app.seed(seeders::demo).await;

    app.post("/login")
        .from("/login")
        .form([
            ("email", "admin@acme.test"),
            ("password", "not-the-password"),
        ])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();
}

#[laravel::test]
async fn users_can_log_out(app: Application) -> laravel::Result<()> {
    let admin = app::models::User::first_where(app::models::User::email.eq("admin@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme administrator");

    app.post("/logout")
        .acting_as(&admin)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}

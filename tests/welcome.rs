use laravel::testing::prelude::*;

#[laravel::test]
async fn the_root_url_redirects_to_the_dashboard(app: Application) {
    app.get("/").await.assert_redirect_to("/dashboard");
}

#[laravel::test]
async fn the_health_endpoint_responds(app: Application) {
    app.get("/up").await.assert_ok();
}

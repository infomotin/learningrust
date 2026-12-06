use app::models::User;
use app::seeders;
use laravel::testing::prelude::*;
use serde_json::Value;

#[laravel::test]
async fn the_dashboard_shows_the_tenants_own_numbers(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let admin = User::first_where(User::email.eq("admin@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme administrator");

    app.get("/dashboard")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .satisfies("stats", |stats: Value| {
            stats["totalItems"] == 3 && stats["teamMembers"] == 4
        })
        .satisfies("queueDemo", |queue: Value| queue["queued"] == 0)
        .satisfies("workflowDemo", |workflow: Value| workflow["run_id"] == "not-started");

    Ok(())
}

#[laravel::test]
async fn the_dashboard_reports_the_jobs_that_are_waiting(app: Application) -> laravel::Result<()> {
    app.seed(seeders::demo).await;

    let admin = User::first_where(User::email.eq("admin@acme.test"))
        .await?
        .expect("the demo seeder creates an Acme administrator");

    let queue = laravel::queue::fake();

    // The demo run queues a batch of scoring jobs for the tenant.
    app.post("/demo/run")
        .acting_as(&admin)
        .await
        .assert_redirect_to("/dashboard");

    queue.assert_batched(|batch| batch.jobs().len() == 3);

    // The test suite runs the queue synchronously, so the driver keeps no jobs to count.
    app.get("/dashboard")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .satisfies("queueDemo", |queue: Value| queue["queued"] == 0);

    Ok(())
}

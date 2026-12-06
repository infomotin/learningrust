use app::seeders;
use laravel::queue;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_demo_command_queues_a_batch(app: Application) {
    app.seed(seeders::demo).await;
    let queue = queue::fake();

    app.command("lab:run-demo").await.assert_successful();

    queue.assert_batched(|batch| !batch.jobs().is_empty());
}

#[laravel::test]
async fn the_digest_command_succeeds(app: Application) {
    app.seed(seeders::demo).await;

    app.command("lab:send-digest").await.assert_successful();
}

#[laravel::test]
async fn the_benchmark_command_measures_the_tenant_query(app: Application) {
    app.seed(seeders::demo).await;

    app.command("lab:benchmark --iterations 5")
        .await
        .assert_successful()
        .assert_error_output_contains("tenant-scoped queries");
}

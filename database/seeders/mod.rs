use laravel::db::seeder;

mod demo;

pub use demo::demo;

/// Seed the application's database.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    demo::demo().await
}

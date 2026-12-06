use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

/// The application's database connections.
///
/// `DB_CONNECTION` selects the default connection and `DATABASE_URL` configures it. The
/// `postgres`, `mysql`, and `sqlite` connections are also registered by name, so a deployment can
/// point one of them at a different server.
///
/// The test suite runs against PostgreSQL, which the `TEST_DATABASE_URL` variable selects. See
/// `src/testing.rs` for why.
#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "postgres",
            ConnectionConfig::new(
                env.get("POSTGRES_DATABASE_URL")
                    .unwrap_or_else(|| "postgres://postgres@127.0.0.1/laravel".to_owned()),
            ),
        )
        .add_connection(
            "mysql",
            ConnectionConfig::new(
                env.get("MYSQL_DATABASE_URL")
                    .unwrap_or_else(|| "mysql://root@127.0.0.1/laravel".to_owned()),
            ),
        )
        .add_connection(
            "sqlite",
            ConnectionConfig::new(
                env.get("SQLITE_DATABASE_URL")
                    .unwrap_or_else(|| "sqlite://storage/app/database.sqlite?mode=rwc".to_owned()),
            ),
        )
        .apply_env(env);

    database
}

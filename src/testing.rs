use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// The database the test suite runs against.
///
/// The framework gives every test its own copy of the database, such as `laravel_test_1`, and
/// rolls the test's changes back at the end. It creates the copies itself, so only the server and
/// the credentials matter here.
///
/// PostgreSQL is the default because the framework's SQLite support resolves the database file
/// against the project directory, which turns into an absolute Windows path such as
/// `C:\project\storage\app\database.sqlite`. SQLx builds a URL from that path, and the URL parser
/// rejects it because `C:` looks like a port, so the test database can't start on Windows. Set
/// `TEST_DATABASE_URL` to point the tests at another PostgreSQL or MySQL server.
fn test_database_url() -> String {
    std::env::var("TEST_DATABASE_URL")
        .unwrap_or_else(|_| "postgres://postgres:postgres@127.0.0.1:5432/laravel_test".to_owned())
}

/// Create a fresh application for tests, reading `.env.testing` or `.env` with the overrides below.
pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_env("DB_CONNECTION", "postgres")
        .with_env("DATABASE_URL", test_database_url())
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_DEBUG", "true"),
            ("BCRYPT_ROUNDS", "4"),
            ("BROADCAST_CONNECTION", "discard"),
            ("CACHE_STORE", "memory"),
            ("FEATURE_STORE", "memory"),
            ("INERTIA_SSR", "false"),
            ("MAIL_MAILER", "log"),
            ("OTEL_SDK_DISABLED", "true"),
            ("QUEUE_CONNECTION", "sync"),
            ("SEARCH_ENGINE", "database"),
            ("SESSION_DRIVER", "memory"),
            ("SMS_SENDER", "log"),
            ("WORKFLOW_STORE", "memory"),
        ])
        .refresh_database()
}

# RustLearnLab

A complete, commented learning starter for **Laravel for Rust 0.2** (the Rust port of Laravel, built
on Axum). It demonstrates the parts of a real application in one small codebase:

| Area | What the lab shows |
| --- | --- |
| CRUD | `LearningItem` with typed input, validation, policies, safe writes, and an Inertia UI |
| Inertia | A React + TypeScript + Tailwind frontend that shares auth, tenant, and permission props |
| Auth & RBAC | Session login, five roles, granular permissions, policies, and a permission-aware UI |
| Multi-tenancy | A tenant on every request, tenant-scoped queries, and a second isolation boundary in the policies |
| Background work | Queued jobs with retries, a job chain, a batch, and a durable workflow with a delay |
| Scheduling | A daily task that runs on a schedule and can also run by hand |
| Data | A repeatable demo seeder with two tenants and nine accounts |
| Tests | Feature tests for every endpoint, plus direct tests for jobs, workflows, and commands |
| Operations | A benchmark command, a load-test script, and release notes |

Every example is real code that runs. Nothing is mocked in the application itself.

---

## 1. Requirements

* Rust 1.99 or newer (the crate uses edition 2024).
* Node.js 22.18+ (the Vite toolchain needs it).
* [Laravel Herd](https://herd.laravel.com) on Windows or macOS, or any way to run the app and a
  database.
* A database: SQLite, PostgreSQL, or MySQL. All three drivers are compiled in
  (`Cargo.toml` enables `database-sqlite`, `database-postgres`, and `database-mysql`).

## 2. Setup

```shell
# 1. Install the dependencies
npm install

# 2. Create the environment file and an application key
cp .env.example .env      # Windows: copy .env.example .env
laravel key:generate      # writes a random APP_KEY into .env

# 3. Point the app at the local domain (Herd serves it there)
#    APP_URL=http://learningrust.test

# 4. Create the database and load the demo data
laravel migrate:fresh --seed

# 5. Run the app, the queue worker, and Vite
laravel dev
```

`laravel dev` is the Laravel for Rust development command. It starts the HTTP server, a queue
worker, and the Vite dev server, and restarts the Rust parts when a `.rs` file, a migration, or
`.env` changes. Vite hot-reloads the frontend. Do not start a second server by hand.

The application is then available at <http://learningrust.test>.

> **Windows and the file lock.** The server and the queue worker are two separate processes, and
> Windows refuses to replace a running `.exe`. Because both of them build the same binary, the
> second one fails with `failed to remove file target\debug\learningrust.exe` and the worker stops.
> The `dev:server` and `dev:queue` scripts therefore build into their own directories
> (`target/server` and `target/queue`), which leaves `target/debug` free for `cargo test` and for
> the `laravel` CLI. On macOS and Linux the same scripts work unchanged.

## 3. Demo accounts

The seeder is idempotent: running it again updates nothing and inserts nothing new. All accounts
use the password `password`.

| Account | Role | Tenant |
| --- | --- | --- |
| `superadmin@rustlearn.test` | Super administrator | Every tenant (switchable) |
| `admin@acme.test` | Administrator | Acme Learning Lab |
| `manager@acme.test` | Manager | Acme Learning Lab |
| `member@acme.test` | Member | Acme Learning Lab |
| `viewer@acme.test` | Viewer | Acme Learning Lab |
| `admin@globex.test` | Administrator | Globex Academy |
| `manager@globex.test` | Manager | Globex Academy |
| `member@globex.test` | Member | Globex Academy |
| `viewer@globex.test` | Viewer | Globex Academy |

Two tenants exist so the isolation rules are visible: an Acme account never sees a Globex record,
not in the list, not by direct URL, and not through the JSON API.

## 4. Databases

The application reads `DB_CONNECTION` and `DATABASE_URL` from `.env`.

```dotenv
# SQLite (the default, no server needed)
DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc

# PostgreSQL
DB_CONNECTION=postgres
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/laravel

# MySQL
DB_CONNECTION=mysql
DATABASE_URL=mysql://root:root@127.0.0.1:3306/laravel
```

`src/config/database.rs` also registers the connections under the names `postgres`, `mysql`, and
`sqlite`, so a second server can be added without changing the code.

### 4.1 The test database

The test suite runs against PostgreSQL by default:

```dotenv
# .env, or the shell
TEST_DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/laravel_test
```

The framework gives every test its own copy of that database (`laravel_test_1`, `laravel_test_2`,
…) and rolls the test's changes back at the end, so tests never share rows.

> **Why not SQLite for the tests?** Laravel for Rust 0.2 resolves a relative SQLite path against
> the project directory, which on Windows becomes `C:\project\storage\app\database.sqlite`. SQLx
> turns that path into a URL, and the URL parser rejects it because `C:` looks like a port, so the
> test database cannot start. The application itself is unaffected: it only reads and writes the
> file. Point `TEST_DATABASE_URL` at a PostgreSQL or MySQL server to run the tests anywhere.

## 5. Project layout

```text
src/
├── app.rs                     # Application::configure(): migrations, auth, routes, middleware
├── actions/                   # Use cases that coordinate models, jobs, and workflows
├── config/database.rs         # The database connections
├── console/                   # Scheduled tasks and CLI commands
├── http/
│   ├── handlers/              # One module per resource
│   └── middleware/            # Inertia props and tenant resolution
├── jobs/                      # Queued jobs
├── models/                    # Models, factories, and policies
├── routes/                    # web.rs, api.rs, channels.rs
├── support/                   # Tenancy helpers and application errors
└── workflows/                 # Durable workflows
database/
├── migrations/                # Forward-only SQL migrations
└── seeders/                   # The repeatable demo seeder
resources/js/                  # The Inertia React frontend
scripts/load-test.ps1          # A dependency-free load-test hook
tests/                         # Feature tests, one file per area
```

### 5.1 The request lifecycle

1. The global middleware runs (security headers, CORS, string trimming).
2. The `web` group runs: cookies, the session, CSRF protection.
3. `HandleInertiaRequests` shares the auth, tenant, permission, and flash props.
4. `resolve_tenant` resolves the active tenant and stores its ID in the request context.
5. The route middleware runs (`Authenticate` for the protected area).
6. The handler runs and returns a page, a redirect, or JSON.

## 6. Domain model

```text
Tenant 1 ──── * User
Tenant 1 ──── * LearningItem * ──── 1 User
```

* `Tenant` (`src/models/tenant.rs`) — a workspace with a name and a slug.
* `User` (`src/models/user.rs`) — a session-authenticated account with a `role` and a `tenant_id`.
  A super administrator has no tenant and may switch between them.
* `LearningItem` (`src/models/learning_item.rs`) — the CRUD resource: a title, a unique slug, a
  summary, a status (`planned`, `in_progress`, `completed`, `archived`), points, and a
  `processing_status` that the background work updates.

Every model keeps its factory next to it, so tests can build realistic data in one line:

```rust
let item = LearningItem::factory()
    .for_(LearningItem::tenant, &tenant)
    .for_(LearningItem::user, &user)
    .create()
    .await?;
```

## 7. Authentication and RBAC

`src/models/user.rs` defines the role matrix. A role is a fixed set of permissions:

| Permission | Super admin | Admin | Manager | Member | Viewer |
| --- | :---: | :---: | :---: | :---: | :---: |
| `items.view` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `items.create` | ✓ | ✓ | ✓ | ✓ | |
| `items.update` | ✓ | ✓ | ✓ | ✓ | |
| `items.delete` | ✓ | ✓ | | | |
| `items.complete` | ✓ | ✓ | ✓ | ✓ | |
| `team.manage` | ✓ | ✓ | | | |
| `tenants.manage` | ✓ | | | | |
| `reports.view` | ✓ | ✓ | ✓ | | |
| `roles.view` | ✓ | ✓ | ✓ | | |

Three layers use the matrix:

1. **Server-side checks.** `LearningItemPolicy` (`src/models/learning_item.rs`) decides every
   action. Handlers call `user.authorize(LearningItemPolicy::update, (&item, tenant.id)).await?`,
   which returns `403` with a message when the role is too weak.
2. **Query scoping.** Even a policy mistake cannot leak another tenant's rows, because every
   query filters on `tenant_id` first.
3. **The interface.** `HandleInertiaRequests` shares the user's permissions, and
   `resources/js/components/PermissionGate.tsx` hides what the role cannot do.

`TenantPolicy::switch` allows only super administrators to switch tenants. The switch is stored
in the session, so it survives a refresh and disappears on logout.

## 8. Tenant isolation

The rules, in the order they are applied:

1. `resolve_tenant` (`src/http/middleware/resolve_tenant.rs`) reads the signed-in user. A normal
   user gets the tenant on their account; a super administrator gets the tenant in the session,
   or the first tenant when the session holds none.
2. The tenant ID goes into the request context. `require_active_tenant()` reads it back, and
   `tenant_scope()` rejects a user whose account belongs to another tenant.
3. Every list query filters on `LearningItem::tenant_id`.
4. Every policy call re-checks `item.tenant_id == active_tenant_id`. A record from another tenant
   answers `404 Not Found`, not `403`, so the response never confirms that it exists.

`tests/tenant_isolation.rs` proves it:

```rust
app.get(format!("/learning-items/{}", globex_item.id))
    .acting_as(&acme_member)
    .await
    .assert_not_found();
```

The same test checks the list page (three Acme items, never the Globex ones) and the JSON API.

## 9. Routes

| Method | URI | Handler | Notes |
| --- | --- | --- | --- |
| GET | `/` | redirect | To `/dashboard` |
| GET, POST | `/login` | `authentication` | Guests only |
| POST | `/logout` | `authentication` | Ends the session |
| GET | `/dashboard` | `dashboard` | Statistics, recent items, role matrix |
| GET | `/roles` | `roles` | The permission matrix |
| POST | `/tenant/switch` | `tenants` | Super administrators only |
| POST | `/demo/run` | `demo_runs` | Queues the background demo batch |
| GET | `/learning-items` | `learning_items` | Search and status filters |
| GET | `/learning-items/create` | `learning_items` | |
| POST | `/learning-items` | `learning_items` | Validated, policy-checked write |
| GET | `/learning-items/{item}` | `learning_items` | |
| GET | `/learning-items/{item}/edit` | `learning_items` | |
| PUT, PATCH | `/learning-items/{item}` | `learning_items` | |
| DELETE | `/learning-items/{item}` | `learning_items` | |
| POST | `/learning-items/{item}/completion` | `learning_item_completions` | Completes an item |
| GET, POST | `/api/learning-items` | `api_learning_items` | JSON API, `201` on create |
| GET, PUT, PATCH, DELETE | `/api/learning-items/{item}` | `api_learning_items` | JSON API |
| GET | `/api/version` | `api` | The framework version |

The JSON API lives in the `web` group on purpose: it uses the same session, so it sees the same
tenant. A stateless API would use the `api` group and a request guard instead.

## 10. Input, validation, and errors

Request bodies are typed and validated with `Valid<T>`:

```rust
#[laravel::input(fills = LearningItem)]
#[validate(authenticated)]
pub struct StoreLearningItem {
    #[validate(required, max_length(160))]
    pub title: String,
    #[transform(lowercase)]
    #[validate(required, alpha_dash, max_length(180))]
    pub slug: String,
    #[validate(max_length(2000))]
    pub summary: Option<String>,
    #[validate(required)]
    pub status: LearningStatus,
    #[validate(required, min_value(0), max_value(1000))]
    pub points: i32,
}
```

* `fills = LearningItem` whitelists the columns a request may write, so a request can never set
  `tenant_id`, `user_id`, or `processing_status`.
* A browser form that fails validation redirects back with the errors and the old input. A JSON
  request gets `422` with `{"message": ..., "errors": {...}}`.
* Application errors carry their own status. `ResourceConflict` (`src/support/errors.rs`) answers
  `409` when a slug is already taken, and `TenantUnavailable` answers `403` when no tenant is
  selected.

## 11. The frontend

The frontend is an Inertia v3 React application:

```text
resources/js/
├── app.tsx                     # createInertiaApp()
├── components/                 # AppLayout, PermissionGate, TenantSwitcher, forms, icons
├── pages/
│   ├── Auth/Login.tsx
│   ├── Dashboard.tsx
│   ├── Error.tsx
│   ├── LearningItems/{Index,Create,Edit,Show}.tsx
│   └── Roles/Index.tsx
└── types/index.ts              # The shared prop contract
```

Shared props (`src/http/middleware/handle_inertia_requests.rs`):

```jsonc
{
  "appName": "RustLearnLab",
  "auth": {
    "user": { "id": 1, "name": "…", "email": "…", "role": "admin", "tenant_id": 1, "tenant_name": "…" },
    "tenant": { "id": 1, "name": "…", "slug": "…" },
    "availableTenants": [{ "id": 1, "name": "…", "slug": "…" }],
    "permissions": ["items.view", "…"]
  },
  "flash": { "success": "…", "error": null }
}
```

The pages never guess: a button is rendered from `auth.permissions`, and the server still checks
every action.

## 12. Background work

| Piece | File | What it does |
| --- | --- | --- |
| `ScoreLearningItem` | `src/jobs/score_learning_item.rs` | Scores an item. Three tries, with a 5 s and 30 s backoff |
| `RecordLearningActivity` | `src/jobs/record_learning_activity.rs` | Records the activity and marks the item ready |
| Chain | `src/actions/learning_items.rs` | `ScoreLearningItem` then `RecordLearningActivity` |
| Batch | `src/actions/learning_items.rs` | Scores up to 20 items of a tenant at once |
| `LearningProgressWorkflow` | `src/workflows/learning_progress.rs` | A durable workflow: prepare, wait ten minutes, request a review |
| Daily digest | `src/console/mod.rs` | Runs every day at 08:00 UTC |
| `lab:run-demo` | `src/console/commands.rs` | Queues the batch from the command line |
| `lab:send-digest` | `src/console/commands.rs` | Runs the scheduled task by hand |
| `lab:benchmark` | `src/console/commands.rs` | Measures the tenant-scoped query (see §14) |

The queue uses the database driver in development (`QUEUE_CONNECTION=database`), so the work
survives a restart. Redis and SQS are compiled in and can be selected with the same variable.

The workflow stores its state in the database (`WORKFLOW_STORE=database`), which is what makes the
ten-minute delay durable: the worker can stop and start again and the run continues.

The dashboard's "Automation status" card reads the real numbers: `queue::manager().sizes(..)`
reports the waiting, running, and delayed jobs, and `workflow::find(..)` reports the state of the
run that the session remembers. The "Run the background demo" button posts to `/demo/run`, which
queues the batch for the active tenant.

## 13. Testing

```shell
cargo test                      # everything
cargo test tenant_isolation     # one area
npm run types:check             # the frontend types
cargo clippy --all-targets      # the Rust linter
```

What the suite covers:

| File | What it proves |
| --- | --- |
| `tests/welcome.rs` | The root URL redirects, the health endpoint answers |
| `tests/api.rs` | The stateless API endpoint works |
| `tests/dashboard.rs` | The dashboard counts the tenant's items, reports the live queue, and the demo run queues a batch |
| `tests/authentication.rs` | Guests are redirected, login and logout work, bad credentials are rejected |
| `tests/authorization.rs` | Viewers cannot create or delete, members cannot touch other people's items, only super administrators switch tenants |
| `tests/tenant_isolation.rs` | Tenant A cannot see, open, update, or delete tenant B's data |
| `tests/learning_items.rs` | The whole CRUD flow, validation, unique slugs, completion, and the JSON API |
| `tests/background_work.rs` | The jobs update the item, and the scheduled task runs |
| `tests/console_commands.rs` | The three commands succeed, the demo command queues a batch, and the benchmark measures the query |

The tests use the framework's fakes, so nothing is sent or queued for real:

```rust
let queue = queue::fake();
let workflows = workflow::fake();

app.post("/learning-items").acting_as(&manager).form([…]).await.assert_redirect();

queue.assert_chained::<(ScoreLearningItem, RecordLearningActivity)>();
workflows.assert_started::<LearningProgressWorkflow>();
```

## 14. Performance and release notes

### 14.1 Measuring

```shell
# The database side: the query the list page runs, repeated.
laravel lab:benchmark --iterations 500

# The HTTP side: a burst of authenticated requests.
pwsh -File scripts/load-test.ps1 -Requests 50
```

Build the release profile first for a meaningful number:
`cargo build --release` and then `target\release\learningrust.exe lab:benchmark --iterations 500`.
A debug build measures the compiler, not the application.

What the two commands print on a laptop with the demo data:

```text
Ran 50 tenant-scoped queries in 51.11ms (0.001 each, 150 rows read).

Requests : 15
Average  : 38.72 ms
Fastest  : 29.11 ms
Slowest  : 50.26 ms
```

Read the numbers as a baseline to compare against, not as a promise: the hardware, the database
driver, and the number of tenants change them.

### 14.2 What the lab already does

* **Indexes.** `learning_items` has indexes on `(tenant_id, status)`, `(tenant_id, updated_at)`,
  and `(user_id, updated_at)`, so the list, the dashboard, and the "my items" count all read an
  index instead of the table.
* **Eager loading.** The list and the dashboard load `user` and `tenant` with the items, so the
  page costs two queries instead of one per row.
* **A row limit.** The list reads at most 100 items.
* **Pagination-ready.** `LearningItemFilters` is the query struct a paginator would replace; the
  frontend already understands `meta` and `links` when they are present.
* **Connection pooling.** `DB_MAX_CONNECTIONS=10` keeps the pool small enough for a laptop and
  large enough for a burst of requests.

### 14.3 Before a release

1. `cargo fmt` and `cargo clippy --all-targets` are clean.
2. `cargo test` and `npm run types:check` pass.
3. `npm run build` produces the assets, and `npm run build:ssr` is enabled when the app serves
   pages from the server.
4. `APP_DEBUG=false`, and a real `APP_KEY`.
5. `APP_URL` uses `https://`, which also turns Inertia's encrypted browser history back on (see
   §16).
6. The queue and the scheduler run as services: `laravel queue:work` and `laravel schedule:run`
   every minute.
7. The database is PostgreSQL or MySQL in production. SQLite is fine for a demo, but it serializes
   writes and has no network access.

### 14.4 Scaling notes

* The tenant filter is on the index, so a tenant's data stays fast as other tenants grow.
* Move the queue to Redis or SQS when the workers need to share load across machines.
* Cache the dashboard's counts when the data set grows; they are the only queries that scan a
  whole tenant.
* The workflow tables grow with every run. Purge finished runs (`purge_when_finished`) or archive
  them on a schedule.

## 15. Security notes

* Passwords are hashed by the framework's password hasher; the plain password never leaves the
  seeder.
* The session ID is regenerated on login and invalidated on logout.
* CSRF protection is on for every browser route; the JSON API lives in the same group and relies
  on the same-origin check of the test client and the browser's cookies.
* Model writes use fill structs, so a request can only write the columns it is allowed to write.
* Policies answer `404` for another tenant's record, so the application never confirms that a
  record exists somewhere else.

## 16. Version-specific notes

These are the places where Laravel for Rust 0.2 behaves differently from what the documentation
of older versions suggests.

* **Encrypted browser history needs HTTPS.** `HandleInertiaRequests::configure` turns Inertia's
  history encryption on only when `APP_URL` starts with `https://`. The browser encrypts the
  history with the Web Crypto API, which is unavailable outside a secure context. On plain HTTP
  (`http://learningrust.test`) the client throws `Unable to encrypt history` and the transition
  stops. Serving the site over HTTPS turns the feature back on.
* **The test database needs PostgreSQL or MySQL on Windows.** See §4.1.
* **Migrations are forward-only.** There is no `down()` and no rollback command. A change to a
  shipped schema is a new migration.
* **The middleware has no string aliases.** `route.middleware(Authenticate)` takes the value, and
  a custom middleware is passed as the function itself.
* **Validated bodies must be the last argument.** A handler takes `Valid<T>` or `Request` last,
  because they read the body.
* **The `Enum` derive lives at the crate root.** `use laravel::Enum;`, not `laravel::db::Enum`.
* **Timestamps are `Timestamp`, not `ZonedDateTime`.** `laravel::now()` returns a
  `ZonedDateTime`; store `laravel::now().timestamp()` in a model column.

## 17. Where to look next

* The framework's own documentation ships with the crate:
  `~/.cargo/registry/src/*/laravel-rust-0.2.0/docs`. Start with `structure.md`, `routing.md`,
  `authentication.md`, `authorization.md`, `inertia.md`, `queues.md`, `workflows.md`, and
  `testing.md`.
* The application code is small on purpose. Read `src/app.rs` first: it shows how the pieces are
  wired together.

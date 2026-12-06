mod handle_inertia_requests;
mod resolve_tenant;

use laravel::http::middleware;

pub use handle_inertia_requests::HandleInertiaRequests;
pub use resolve_tenant::resolve_tenant;

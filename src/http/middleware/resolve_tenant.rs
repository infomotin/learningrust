use laravel::context;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::support::tenancy::{ACTIVE_TENANT_CONTEXT, ACTIVE_TENANT_ID_CONTEXT};

#[middleware]
pub async fn resolve_tenant(request: Request, next: Next) -> Response {
    if let Ok(Some(tenant)) = crate::support::tenancy::resolve_tenant(&request).await {
        context::add(ACTIVE_TENANT_ID_CONTEXT, tenant.id);
        context::add(ACTIVE_TENANT_CONTEXT, tenant);
    }

    next.run(request).await
}

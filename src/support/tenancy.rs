use laravel::context;
use laravel::prelude::*;

use crate::models::{Tenant, User};
use crate::support::errors::TenantUnavailable;

pub const ACTIVE_TENANT_ID_CONTEXT: &str = "active_tenant_id";

/// Resolve the tenant for the current request.
///
/// Super administrators may switch tenants through the session; every other user is
/// always scoped to the tenant stored on their account.
pub async fn resolve_tenant(request: &Request) -> laravel::Result<Option<Tenant>> {
    let user: Option<User> = request.user().await?;
    let Some(user) = user else {
        return Ok(None);
    };

    if user.is_super_admin() {
        let selected_tenant_id = request
            .session()
            .ok()
            .and_then(|session| session.get::<u64>("tenant_id"));

        if let Some(tenant_id) = selected_tenant_id {
            if let Some(tenant) = Tenant::find(tenant_id).await? {
                return Ok(Some(tenant));
            }
        }

        return Tenant::query().order_by(Tenant::id).first().await;
    }

    let Some(tenant_id) = user.tenant_id else {
        return Ok(None);
    };

    Ok(Tenant::find(tenant_id).await?)
}

/// The active tenant, loaded once per request.
#[laravel::once]
pub async fn active_tenant() -> laravel::Result<Option<Tenant>> {
    let Some(tenant_id) = context::get::<u64>(ACTIVE_TENANT_ID_CONTEXT) else {
        return Ok(None);
    };

    Ok(Tenant::find(tenant_id).await?)
}

pub fn active_tenant_id() -> laravel::Result<Option<u64>> {
    Ok(context::get(ACTIVE_TENANT_ID_CONTEXT))
}

pub async fn require_active_tenant() -> laravel::Result<Tenant> {
    active_tenant()
        .await?
        .ok_or_else(|| TenantUnavailable.into())
}

pub fn tenant_scope(user: &User, tenant_id: u64) -> laravel::Result<()> {
    if user.is_super_admin() || user.tenant_id == Some(tenant_id) {
        return Ok(());
    }

    laravel::abort!(403, "This account cannot access the selected tenant.");
}

use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Tenant, User};
use crate::support::tenancy::resolve_tenant;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let tenant = resolve_tenant(request).await?;
        let available_tenants = match user.as_ref() {
            Some(user) if user.is_super_admin() => Tenant::query().order_by(Tenant::name).get().await?,
            Some(user) => {
                let mut tenants = Vec::new();

                if let Some(tenant_id) = user.tenant_id {
                    if let Some(tenant) = Tenant::find(tenant_id).await? {
                        tenants.push(tenant);
                    }
                }

                tenants
            }
            None => Vec::new(),
        };

        let user_summary = user.as_ref().map(|user| {
            json!({
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "tenant_id": user.tenant_id,
                "tenant_name": tenant.as_ref().map(|tenant| &tenant.name),
            })
        });

        let tenant_summary = tenant.as_ref().map(|tenant| {
            json!({
                "id": tenant.id,
                "name": tenant.name,
                "slug": tenant.slug,
            })
        });

        let available_tenant_values = available_tenants
            .iter()
            .map(|tenant| {
                json!({
                    "id": tenant.id,
                    "name": tenant.name,
                    "slug": tenant.slug,
                })
            })
            .collect::<Vec<_>>();

        let permissions = user
            .as_ref()
            .map(|user| user.permissions().to_vec())
            .unwrap_or_default();

        let session = request.session().ok();
        let flash = json!({
            "success": session.as_ref().and_then(|session| session.get::<String>("status")),
            "error": session.as_ref().and_then(|session| session.get::<String>("error")),
        });

        Ok(props! {
            appName => laravel::config().app.name.clone(),
            auth => json!({
                "user": user_summary,
                "tenant": tenant_summary,
                "availableTenants": available_tenant_values,
                "permissions": permissions,
            }),
            flash => flash,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        // Inertia can only encrypt browser history when the site is served over HTTPS.
        // Local development runs on plain HTTP, so encryption is enabled per environment.
        let encrypt_history = laravel::config().app.url.starts_with("https://");

        config.encrypt_history(encrypt_history)
    }
}

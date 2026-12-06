use laravel::prelude::*;

use crate::models::{Tenant, TenantPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct SwitchTenant {
    #[validate(required, min_value(1))]
    pub tenant_id: u64,
}

pub async fn switch(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(form): Valid<SwitchTenant>,
) -> laravel::Result<Redirect> {
    user.authorize(TenantPolicy::switch, ()).await?;

    let tenant = Tenant::find_or_fail(form.tenant_id).await?;
    session.put("tenant_id", tenant.id);

    Ok(Redirect::to("/dashboard").with("status", format!("Switched to {}.", tenant.name)))
}

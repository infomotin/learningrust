use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Role, User};

pub async fn index(Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let roles = Role::ALL
        .into_iter()
        .map(|role| {
            json!({
                "name": role,
                "label": role.label(),
                "description": role.description(),
                "permissions": role.permissions(),
            })
        })
        .collect::<Vec<_>>();

    Ok(inertia::render("Roles/Index", props! { roles }))
}

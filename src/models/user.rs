use laravel::auth::{Authenticatable, RememberToken};
use laravel::Enum;
use laravel::hash::PasswordHash;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::Tenant;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "kebab-case")]
pub enum Role {
    SuperAdmin,
    Admin,
    Manager,
    Member,
    Viewer,
}

impl Role {
    pub const ALL: [Self; 5] = [
        Self::SuperAdmin,
        Self::Admin,
        Self::Manager,
        Self::Member,
        Self::Viewer,
    ];

    pub fn label(self) -> &'static str {
        match self {
            Self::SuperAdmin => "Super administrator",
            Self::Admin => "Administrator",
            Self::Manager => "Manager",
            Self::Member => "Member",
            Self::Viewer => "Viewer",
        }
    }

    pub fn description(self) -> &'static str {
        match self {
            Self::SuperAdmin => "Can access every tenant and manage the platform.",
            Self::Admin => "Can manage people and learning items inside one tenant.",
            Self::Manager => "Can create, update, and complete team learning items.",
            Self::Member => "Can create and maintain their own learning items.",
            Self::Viewer => "Can browse learning items but cannot change them.",
        }
    }

    pub fn permissions(self) -> &'static [&'static str] {
        match self {
            Self::SuperAdmin => &[
                "items.view",
                "items.create",
                "items.update",
                "items.delete",
                "items.complete",
                "team.manage",
                "tenants.manage",
                "reports.view",
                "roles.view",
            ],
            Self::Admin => &[
                "items.view",
                "items.create",
                "items.update",
                "items.delete",
                "items.complete",
                "team.manage",
                "reports.view",
                "roles.view",
            ],
            Self::Manager => &[
                "items.view",
                "items.create",
                "items.update",
                "items.complete",
                "reports.view",
                "roles.view",
            ],
            Self::Member => &[
                "items.view",
                "items.create",
                "items.update",
                "items.complete",
            ],
            Self::Viewer => &["items.view", "roles.view"],
        }
    }

    pub fn has_permission(self, permission: &str) -> bool {
        self.permissions().contains(&permission)
    }
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub role: Role,
    pub tenant_id: Option<u64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub tenant: BelongsTo<Option<Tenant>>,
}

impl User {
    pub fn is_super_admin(&self) -> bool {
        self.role == Role::SuperAdmin
    }

    pub fn has_permission(&self, permission: &str) -> bool {
        self.role.has_permission(permission)
    }

    pub fn permissions(&self) -> &'static [&'static str] {
        self.role.permissions()
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now().timestamp(),
            password: "password",
            role: Role::Member,
            tenant_id: None,
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }

    pub fn role(self, role: Role) -> Self {
        self.state(move |user, _| user.role(role))
    }

    /// Attach the generated user to an existing tenant.
    pub fn tenant(self, tenant: &Tenant) -> Self {
        let tenant_id = tenant.id;

        self.state(move |user, _| user.tenant_id(Some(tenant_id)))
    }
}

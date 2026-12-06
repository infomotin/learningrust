use laravel::Enum;
use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Tenant, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum LearningStatus {
    Planned,
    InProgress,
    Completed,
    Archived,
}

impl LearningStatus {
    pub const ALL: [Self; 4] = [Self::Planned, Self::InProgress, Self::Completed, Self::Archived];

    pub fn label(self) -> &'static str {
        match self {
            Self::Planned => "Planned",
            Self::InProgress => "In progress",
            Self::Completed => "Completed",
            Self::Archived => "Archived",
        }
    }
}

#[model]
pub struct LearningItem {
    pub id: u64,
    pub tenant_id: u64,
    pub user_id: u64,
    pub title: String,
    pub slug: String,
    pub summary: Option<String>,
    pub status: LearningStatus,
    #[default]
    pub points: i32,
    pub processing_status: String,
    pub completed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub tenant: BelongsTo<Tenant>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct LearningItemPolicy;

#[policy]
impl LearningItemPolicy {
    pub fn view(user: &User, item: &LearningItem, tenant_id: u64) -> Access {
        if !Self::is_in_tenant(user, item, tenant_id) {
            return Access::deny_as_not_found();
        }

        if !user.has_permission("items.view") {
            return Access::deny("Your role cannot view learning items.");
        }

        Access::allow()
    }

    pub fn create(user: &User, tenant_id: u64) -> bool {
        user.has_permission("items.create") && Self::can_use_tenant(user, tenant_id)
    }

    pub fn update(user: &User, item: &LearningItem, tenant_id: u64) -> Access {
        if !Self::is_in_tenant(user, item, tenant_id) {
            return Access::deny_as_not_found();
        }

        if !user.has_permission("items.update") {
            return Access::deny("Your role cannot update learning items.");
        }

        if user.role == crate::models::Role::Member && item.user_id != user.id {
            return Access::deny("Members may only update their own learning items.");
        }

        Access::allow()
    }

    pub fn delete(user: &User, item: &LearningItem, tenant_id: u64) -> Access {
        if !Self::is_in_tenant(user, item, tenant_id) {
            return Access::deny_as_not_found();
        }

        if !user.has_permission("items.delete") {
            return Access::deny("Your role cannot delete learning items.");
        }

        Access::allow()
    }

    pub fn complete(user: &User, item: &LearningItem, tenant_id: u64) -> Access {
        if !Self::is_in_tenant(user, item, tenant_id) {
            return Access::deny_as_not_found();
        }

        if !user.has_permission("items.complete") {
            return Access::deny("Your role cannot complete learning items.");
        }

        if user.role == crate::models::Role::Member && item.user_id != user.id {
            return Access::deny("Members may only complete their own learning items.");
        }

        Access::allow()
    }
}

impl LearningItemPolicy {
    fn can_use_tenant(user: &User, tenant_id: u64) -> bool {
        user.is_super_admin() || user.tenant_id == Some(tenant_id)
    }

    fn is_in_tenant(user: &User, item: &LearningItem, tenant_id: u64) -> bool {
        item.tenant_id == tenant_id && Self::can_use_tenant(user, tenant_id)
    }
}

#[factory(LearningItem)]
pub struct LearningItemFactory;

impl LearningItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<LearningItem> {
        let title = fake.sentence();
        let slug = fake.unique().slug();

        create!(LearningItem {
            tenant: Tenant::factory(),
            user: User::factory(),
            title: &title,
            slug,
            summary: fake.paragraph(),
            status: LearningStatus::Planned,
            points: 10,
            processing_status: "pending".to_owned(),
            completed_at: None,
        })
    }

    pub fn completed(self) -> Self {
        self.state(|item, _| {
            item.status(LearningStatus::Completed)
                .completed_at(laravel::now().timestamp())
        })
    }

    pub fn status(self, status: LearningStatus) -> Self {
        self.state(move |item, _| item.status(status))
    }
}

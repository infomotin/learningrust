use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{LearningItem, User};

#[model]
pub struct Tenant {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub users: HasMany<User>,
    #[has_many]
    pub learning_items: HasMany<LearningItem>,
}

pub struct TenantPolicy;

#[policy]
impl TenantPolicy {
    pub fn switch(user: &User) -> bool {
        user.is_super_admin()
    }
}

#[factory(Tenant)]
pub struct TenantFactory;

impl TenantFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Tenant> {
        let name = fake.company().to_owned();

        create!(Tenant {
            name: &name,
            slug: name.to_lowercase().replace(' ', "-"),
            description: fake.sentence(),
        })
    }
}

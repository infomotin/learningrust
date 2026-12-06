use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    LearningItem, LearningItemPolicy, LearningStatus, Tenant, User,
};
use crate::support::errors::ResourceConflict;
use crate::support::tenancy::{require_active_tenant, tenant_scope};

#[laravel::query]
#[derive(Serialize)]
pub struct LearningItemFilters {
    #[default]
    pub search: String,
    pub status: Option<LearningStatus>,
}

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

#[laravel::input(fills = LearningItem)]
#[validate(authenticated)]
pub struct UpdateLearningItem {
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

#[derive(Clone, Serialize)]
pub struct LearningItemView {
    pub id: u64,
    pub title: String,
    pub slug: String,
    pub summary: Option<String>,
    pub status: String,
    pub points: i32,
    pub processing_status: String,
    pub completed_at: Option<String>,
    pub owner_name: String,
    pub tenant_name: String,
    pub created_at: String,
    pub updated_at: String,
}

impl LearningItemView {
    pub fn from_model(item: &LearningItem) -> Self {
        Self {
            id: item.id,
            title: item.title.clone(),
            slug: item.slug.clone(),
            summary: item.summary.clone(),
            status: item.status.label().to_owned(),
            points: item.points,
            processing_status: item.processing_status.clone(),
            completed_at: item.completed_at.map(|timestamp| timestamp.to_string()),
            owner_name: item.user.name.clone(),
            tenant_name: item.tenant.name.clone(),
            created_at: item.created_at.to_string(),
            updated_at: item.updated_at.to_string(),
        }
    }
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<LearningItemFilters>,
) -> laravel::Result<Page> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;

    let mut query = LearningItem::query()
        .filter(LearningItem::tenant_id.eq(tenant.id))
        .with((LearningItem::user, LearningItem::tenant))
        .order_by(LearningItem::updated_at.desc())
        .order_by(LearningItem::id.desc());

    if !filters.search.trim().is_empty() {
        let search = filters.search.trim().to_owned();
        query = query.filter(
            LearningItem::title.contains(search.clone()) | LearningItem::slug.contains(search),
        );
    }

    if let Some(status) = filters.status {
        query = query.filter(LearningItem::status.eq(status));
    }

    let items = query.limit(100).get().await?;
    let item_views = items.iter().map(LearningItemView::from_model).collect::<Vec<_>>();

    Ok(inertia::render(
        "LearningItems/Index",
        props! {
            items => item_views,
            filters => filters,
            can => serde_json::json!({
                "create": user.has_permission("items.create"),
                "update": user.has_permission("items.update"),
                "delete": user.has_permission("items.delete"),
            }),
        },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::create, tenant.id).await?;

    Ok(inertia::render("LearningItems/Create", props! {}))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(form): Valid<StoreLearningItem>,
) -> laravel::Result<Redirect> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::create, tenant.id).await?;

    if LearningItem::query()
        .filter(LearningItem::slug.eq(&form.slug))
        .exists()
        .await?
    {
        return Err(ResourceConflict::new("That slug is already in use.").into());
    }

    let completed_at = (form.status == LearningStatus::Completed).then(|| laravel::now().timestamp());
    let item = create!(LearningItem {
        tenant: &tenant,
        user: &user,
        processing_status: "pending".to_owned(),
        completed_at,
        ..form
    })
    .await?;

    let workflow_run_id = crate::actions::learning_items::queue_created_item(&item).await?;
    session.put("workflow_run_id", workflow_run_id.to_string());

    Ok(redirect!(show, &item).with("status", "Learning item created."))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<Page> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::view, (&item, tenant.id)).await?;

    let item = LearningItem::query()
        .with((LearningItem::user, LearningItem::tenant))
        .find_or_fail(item.id)
        .await?;

    Ok(inertia::render(
        "LearningItems/Show",
        props! { item => LearningItemView::from_model(&item) },
    ))
}

pub async fn edit(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<Page> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::update, (&item, tenant.id)).await?;

    let item = LearningItem::query()
        .with((LearningItem::user, LearningItem::tenant))
        .find_or_fail(item.id)
        .await?;

    Ok(inertia::render(
        "LearningItems/Edit",
        props! { item => LearningItemView::from_model(&item) },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
    Valid(form): Valid<UpdateLearningItem>,
) -> laravel::Result<Redirect> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::update, (&item, tenant.id)).await?;

    if LearningItem::query()
        .filter(LearningItem::slug.eq(&form.slug) & LearningItem::id.ne(item.id))
        .exists()
        .await?
    {
        return Err(ResourceConflict::new("That slug is already in use.").into());
    }

    let mut item = item;
    update!(item { ..form }).await?;

    let completed_at = if item.status == LearningStatus::Completed {
        item.completed_at.or_else(|| Some(laravel::now().timestamp()))
    } else {
        None
    };
    update!(item { completed_at }).await?;

    Ok(redirect!(show, &item).with("status", "Learning item updated."))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<Redirect> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::delete, (&item, tenant.id)).await?;

    item.delete().await?;

    Ok(Redirect::to("/learning-items").with("status", "Learning item deleted."))
}

pub async fn tenant_options(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<serde_json::Value> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;

    let tenants = if user.is_super_admin() {
        Tenant::query().order_by(Tenant::name).get().await?
    } else {
        vec![tenant]
    };

    Ok(serde_json::json!(tenants
        .iter()
        .map(|tenant| serde_json::json!({
            "id": tenant.id,
            "name": tenant.name,
            "slug": tenant.slug,
        }))
        .collect::<Vec<_>>()))
}

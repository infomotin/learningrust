use laravel::http::{Created, Json, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::learning_items::{
    LearningItemFilters, LearningItemView, StoreLearningItem, UpdateLearningItem,
};
use crate::models::{
    LearningItem, LearningItemPolicy, LearningStatus, User,
};
use crate::support::errors::ResourceConflict;
use crate::support::tenancy::{require_active_tenant, tenant_scope};

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<LearningItemFilters>,
) -> laravel::Result<Json<serde_json::Value>> {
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
    let data = items
        .iter()
        .map(LearningItemView::from_model)
        .collect::<Vec<_>>();

    Ok(Json(json!({ "data": data })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreLearningItem>,
) -> laravel::Result<Created<serde_json::Value>> {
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

    let item = LearningItem::query()
        .with((LearningItem::user, LearningItem::tenant))
        .find_or_fail(item.id)
        .await?;

    Ok(Created(json!({
        "data": LearningItemView::from_model(&item),
    })))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<Json<serde_json::Value>> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::view, (&item, tenant.id)).await?;

    let item = LearningItem::query()
        .with((LearningItem::user, LearningItem::tenant))
        .find_or_fail(item.id)
        .await?;

    Ok(Json(json!({ "data": LearningItemView::from_model(&item) })))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
    Valid(form): Valid<UpdateLearningItem>,
) -> laravel::Result<Json<serde_json::Value>> {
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

    let item = LearningItem::query()
        .with((LearningItem::user, LearningItem::tenant))
        .find_or_fail(item.id)
        .await?;

    Ok(Json(json!({ "data": LearningItemView::from_model(&item) })))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    item: LearningItem,
) -> laravel::Result<NoContent> {
    let tenant = require_active_tenant().await?;
    tenant_scope(&user, tenant.id)?;
    user.authorize(LearningItemPolicy::delete, (&item, tenant.id)).await?;

    item.delete().await?;

    Ok(NoContent)
}

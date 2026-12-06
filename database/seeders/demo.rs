use laravel::db::seeder;
use laravel::model::create;

use crate::models::{LearningItem, LearningStatus, Role, Tenant, User};

#[seeder(without_events)]
pub async fn demo() -> laravel::Result<()> {
    let acme = seed_tenant(
        "Acme Learning Lab",
        "acme-learning",
        "A friendly tenant for learning the complete Laravel for Rust stack.",
    )
    .await?;
    let globex = seed_tenant(
        "Globex Academy",
        "globex-academy",
        "A second tenant used to demonstrate strict data isolation.",
    )
    .await?;

    let super_admin = seed_user(
        &None,
        "Platform Administrator",
        "superadmin@rustlearn.test",
        Role::SuperAdmin,
    )
    .await?;

    for (tenant, email_prefix) in [(&acme, "acme"), (&globex, "globex")] {
        for (name, local_part, role) in [
            ("Avery Admin", "admin", Role::Admin),
            ("Morgan Manager", "manager", Role::Manager),
            ("Mika Member", "member", Role::Member),
            ("Val Viewer", "viewer", Role::Viewer),
        ] {
            let email = format!("{local_part}@{email_prefix}.test");
            seed_user(&Some(tenant), name, &email, role).await?;
        }
    }

    let acme_member = User::first_where(User::email.eq("member@acme.test"))
        .await?
        .ok_or_else(|| laravel::Error::msg("The Acme member was not seeded."))?;
    let acme_admin = User::first_where(User::email.eq("admin@acme.test"))
        .await?
        .ok_or_else(|| laravel::Error::msg("The Acme administrator was not seeded."))?;
    let globex_member = User::first_where(User::email.eq("member@globex.test"))
        .await?
        .ok_or_else(|| laravel::Error::msg("The Globex member was not seeded."))?;

    seed_item(
        &acme,
        &acme_admin,
        "Explore the Rust Learning Roadmap",
        "explore-rust-learning-roadmap",
        "Plan a practical path through routing, models, queues, and workflows.",
        LearningStatus::InProgress,
        35,
    )
    .await?;
    seed_item(
        &acme,
        &acme_member,
        "Build a Tenant-Safe CRUD Flow",
        "build-tenant-safe-crud",
        "Use policies, scoped queries, and safe fill structs together.",
        LearningStatus::Planned,
        50,
    )
    .await?;
    seed_item(
        &acme,
        &acme_member,
        "Ship a Durable Background Workflow",
        "ship-durable-background-workflow",
        "Persist workflow steps and resume work after a delay.",
        LearningStatus::Completed,
        80,
    )
    .await?;
    seed_item(
        &globex,
        &globex_member,
        "Verify Cross-Tenant Isolation",
        "verify-cross-tenant-isolation",
        "Prove that one tenant can never read another tenant's records.",
        LearningStatus::InProgress,
        45,
    )
    .await?;
    seed_item(
        &globex,
        &globex_member,
        "Review the RBAC Permission Matrix",
        "review-rbac-permission-matrix",
        "Understand how roles map to granular application permissions.",
        LearningStatus::Planned,
        25,
    )
    .await?;

    let _ = super_admin;

    Ok(())
}

async fn seed_tenant(name: &str, slug: &str, description: &str) -> laravel::Result<Tenant> {
    Tenant::first_or_create(
        Tenant::slug.eq(slug),
        create!(Tenant {
            name: name,
            slug: slug,
            description: description,
        }),
    )
    .await
}

async fn seed_user(
    tenant: &Option<&Tenant>,
    name: &str,
    email: &str,
    role: Role,
) -> laravel::Result<User> {
    User::first_or_create(
        User::email.eq(email),
        create!(User {
            name: name,
            email: email,
            email_verified_at: laravel::now().timestamp(),
            password: "password",
            role: role,
            tenant_id: tenant.map(|tenant| tenant.id),
        }),
    )
    .await
}

async fn seed_item(
    tenant: &Tenant,
    owner: &User,
    title: &str,
    slug: &str,
    summary: &str,
    status: LearningStatus,
    points: i32,
) -> laravel::Result<LearningItem> {
    let completed_at = (status == LearningStatus::Completed).then(|| laravel::now().timestamp());

    LearningItem::first_or_create(
        LearningItem::slug.eq(slug),
        create!(LearningItem {
            tenant: tenant,
            user: owner,
            title: title,
            slug: slug,
            summary: summary,
            status: status,
            points: points,
            processing_status: "ready",
            completed_at: completed_at,
        }),
    )
    .await
}

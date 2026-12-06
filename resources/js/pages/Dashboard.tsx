import { Form, Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import EmptyState from '@/components/EmptyState';
import Icon from '@/components/Icons';
import PermissionGate from '@/components/PermissionGate';
import RoleBadge from '@/components/RoleBadge';
import StatCard from '@/components/StatCard';
import TenantSwitcher from '@/components/TenantSwitcher';
import type {
    DashboardStats,
    QueueDemo,
    RecentLearningItem,
    RolePermissions,
    SharedProps,
    WorkflowDemo,
} from '@/types';

interface DashboardProps extends SharedProps {
    stats?: DashboardStats;
    recentItems?: RecentLearningItem[];
    rolePermissions?: RolePermissions[];
    queueDemo?: QueueDemo;
    workflowDemo?: WorkflowDemo;
}

const defaultStats: DashboardStats = {
    totalItems: 0,
    myItems: 0,
    completedItems: 0,
    teamMembers: 0,
};

function statusClass(status: string): string {
    const normalized = status.toLowerCase();

    if (['completed', 'complete', 'done', 'published'].includes(normalized)) {
        return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300';
    }

    if (['in_progress', 'in-progress', 'in progress', 'active', 'running'].includes(normalized)) {
        return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300';
    }

    if (['archived', 'cancelled', 'failed'].includes(normalized)) {
        return 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300';
    }

    return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300';
}

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

export default function Dashboard({
    stats = defaultStats,
    recentItems = [],
    rolePermissions = [],
    queueDemo,
    workflowDemo,
}: DashboardProps) {
    const page = usePage<DashboardProps>();
    const auth = page.props.auth;
    const user = auth?.user ?? null;
    const firstName = user?.name?.split(' ')[0] ?? 'there';
    const canSwitchTenants = user?.role?.toLowerCase().replaceAll('_', '-') === 'super-admin';
    const completionRate = stats.totalItems > 0 ? Math.round((stats.completedItems / stats.totalItems) * 100) : 0;

    return (
        <>
            <Head title="Dashboard" />

            <AppLayout
                title={`Welcome back, ${firstName}`}
                description="Here’s what’s happening across your learning workspace today."
                actions={
                    <PermissionGate permission={['learning-items.create', 'items.create']}>
                        <Link
                            href="/learning-items/create"
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                        >
                            <Icon name="plus" className="size-4" />
                            <span className="hidden sm:inline">New item</span>
                        </Link>
                    </PermissionGate>
                }
            >
                <div className="space-y-6 lg:space-y-8">
                    <section aria-labelledby="overview-heading">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2
                                    id="overview-heading"
                                    className="text-base font-semibold text-slate-900 dark:text-white"
                                >
                                    Workspace overview
                                </h2>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    A snapshot of activity and learning outcomes.
                                </p>
                            </div>
                            <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                                Live overview
                            </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                label="Total items"
                                value={stats.totalItems}
                                description="Across this workspace"
                                icon={<Icon name="layers" className="size-5" />}
                                tone="indigo"
                                href="/learning-items"
                            />
                            <StatCard
                                label="My items"
                                value={stats.myItems}
                                description="Items you own"
                                icon={<Icon name="user" className="size-5" />}
                                tone="sky"
                            />
                            <StatCard
                                label="Completed"
                                value={stats.completedItems}
                                description={`${completionRate}% completion rate`}
                                icon={<Icon name="check" className="size-5" />}
                                tone="emerald"
                            />
                            <StatCard
                                label="Team members"
                                value={stats.teamMembers}
                                description="Collaborators in scope"
                                icon={<Icon name="users" className="size-5" />}
                                tone="amber"
                            />
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(20rem,0.85fr)]">
                        <section
                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            aria-labelledby="recent-heading"
                        >
                            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                                <div>
                                    <h2
                                        id="recent-heading"
                                        className="text-base font-semibold text-slate-900 dark:text-white"
                                    >
                                        Recently updated
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        The latest learning items in your scope.
                                    </p>
                                </div>
                                <Link
                                    href="/learning-items"
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400"
                                >
                                    View all
                                    <Icon name="arrow-right" className="size-4" />
                                </Link>
                            </div>

                            {recentItems.length > 0 ? (
                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {recentItems.slice(0, 6).map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/learning-items/${item.id}`}
                                            className="group grid gap-3 px-5 py-4 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-6 dark:hover:bg-slate-800/60"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                                                    {item.title}
                                                </p>
                                                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                                    {item.owner_name} · {item.tenant_name ?? 'No workspace'} ·{' '}
                                                    {formatDate(item.updated_at)}
                                                </p>
                                            </div>
                                            <span
                                                className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass(item.status)}`}
                                            >
                                                {item.status.replaceAll('_', ' ')}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                <Icon name="points" className="size-3.5" />
                                                {item.points} pts
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <EmptyState
                                    compact
                                    title="No learning items yet"
                                    description="Create your first item to start tracking team progress."
                                    icon={<Icon name="book" className="size-5" />}
                                    action={
                                        <PermissionGate permission={['learning-items.create', 'items.create']}>
                                            <Link
                                                href="/learning-items/create"
                                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                            >
                                                <Icon name="plus" className="size-4" />
                                                Create an item
                                            </Link>
                                        </PermissionGate>
                                    }
                                />
                            )}
                        </section>

                        <div className="space-y-6">
                            <section
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                aria-labelledby="workspace-heading"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                                        <Icon name="building" className="size-5" />
                                    </span>
                                    <div>
                                        <h2
                                            id="workspace-heading"
                                            className="text-base font-semibold text-slate-900 dark:text-white"
                                        >
                                            Current workspace
                                        </h2>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            {canSwitchTenants
                                                ? 'Switch between available tenants.'
                                                : 'Your assigned learning workspace.'}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-5">
                                    {canSwitchTenants ? (
                                        <TenantSwitcher />
                                    ) : (
                                        <div className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                                            <Icon name="building" className="size-4 text-slate-400" />
                                            <span className="truncate">
                                                {auth?.tenant?.name ??
                                                    auth?.user?.tenant_name ??
                                                    'No workspace assigned'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                aria-labelledby="quick-links-heading"
                            >
                                <div className="flex items-center justify-between">
                                    <h2
                                        id="quick-links-heading"
                                        className="text-base font-semibold text-slate-900 dark:text-white"
                                    >
                                        Quick links
                                    </h2>
                                    <Icon name="sparkles" className="size-4 text-indigo-500" />
                                </div>
                                <div className="mt-4 grid gap-2">
                                    {[
                                        {
                                            label: 'Browse learning items',
                                            href: '/learning-items',
                                            icon: 'book' as const,
                                        },
                                        { label: 'Review access roles', href: '/roles', icon: 'roles' as const },
                                        {
                                            label: 'View item activity',
                                            href: '/learning-items?status=in_progress',
                                            icon: 'activity' as const,
                                        },
                                    ].map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            className="group flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-100 hover:bg-indigo-50/60 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:text-slate-200 dark:hover:border-indigo-900 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-300"
                                        >
                                            <span className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-300">
                                                <Icon name={link.icon} className="size-4" />
                                            </span>
                                            <span className="flex-1">{link.label}</span>
                                            <Icon
                                                name="arrow-right"
                                                className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500"
                                            />
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    <section
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                        aria-labelledby="role-summary-heading"
                    >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2
                                    id="role-summary-heading"
                                    className="text-base font-semibold text-slate-900 dark:text-white"
                                >
                                    Role & permission summary
                                </h2>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    A quick view of capabilities available in this workspace.
                                </p>
                            </div>
                            <Link
                                href="/roles"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400"
                            >
                                Open role matrix
                                <Icon name="arrow-right" className="size-4" />
                            </Link>
                        </div>

                        {rolePermissions.length > 0 ? (
                            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {rolePermissions.map((role) => (
                                    <div
                                        key={role.name}
                                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <RoleBadge role={role.name} />
                                            <span className="text-xs font-semibold text-slate-400">
                                                {role.permissions.length} permissions
                                            </span>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {role.permissions.slice(0, 4).map((permission) => (
                                                <span
                                                    key={permission}
                                                    className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                                >
                                                    {permission}
                                                </span>
                                            ))}
                                            {role.permissions.length > 4 ? (
                                                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                    +{role.permissions.length - 4}
                                                </span>
                                            ) : null}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                compact
                                title="No role details available"
                                description="Role permissions will appear here when they are configured."
                            />
                        )}
                    </section>

                    <section aria-labelledby="automation-heading">
                        <div className="mb-4">
                            <h2
                                id="automation-heading"
                                className="text-base font-semibold text-slate-900 dark:text-white"
                            >
                                Automation status
                            </h2>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Live visibility into queued work and durable workflows.
                            </p>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                                            <Icon name="clock" className="size-5" />
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                                Queue worker
                                            </h3>
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                Background job processing
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(queueDemo?.status ?? 'pending')}`}
                                    >
                                        <span className="size-1.5 rounded-full bg-current" />
                                        {queueDemo?.status ?? 'Pending'}
                                    </span>
                                </div>
                                <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                    <div>
                                        <p className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                            {queueDemo?.queued ?? 0}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Jobs waiting in queue
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {queueDemo?.reserved ?? 0} running · {queueDemo?.delayed ?? 0} delayed
                                        </p>
                                        <PermissionGate permission={['reports.view']}>
                                            <Form action="/demo/run" method="post">
                                                <button
                                                    type="submit"
                                                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                >
                                                    <Icon name="play" className="size-3.5" />
                                                    Run the background demo
                                                </button>
                                            </Form>
                                        </PermissionGate>
                                    </div>
                                </div>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                                            <Icon name="workflow" className="size-5" />
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                                Workflow run
                                            </h3>
                                            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                                {workflowDemo?.run_id ?? 'No active run'}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(workflowDemo?.status ?? 'pending')}`}
                                    >
                                        <span className="size-1.5 rounded-full bg-current" />
                                        {workflowDemo?.status ?? 'Pending'}
                                    </span>
                                </div>
                                <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                    <div>
                                        <p className="text-sm font-semibold capitalize text-slate-950 dark:text-white">
                                            {workflowDemo?.step ?? 'Waiting to start'}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Current workflow step
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                        <Icon name="sparkles" className="size-4" />
                                        Durable execution
                                    </div>
                                </div>
                            </article>
                        </div>
                    </section>
                </div>
            </AppLayout>
        </>
    );
}

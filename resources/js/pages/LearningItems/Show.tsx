import { Form, Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import Icon from '@/components/Icons';
import PermissionGate from '@/components/PermissionGate';
import type { LearningItem, SharedProps } from '@/types';

interface LearningItemShowProps extends SharedProps {
    item: LearningItem;
}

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

function formatDate(value: string | null): string {
    if (!value) return 'Not completed';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('en', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

export default function LearningItemShow({ item }: LearningItemShowProps) {
    const page = usePage<LearningItemShowProps>();
    const permissions = page.props.auth?.permissions ?? [];
    const normalizedStatus = item.status.toLowerCase().replaceAll(' ', '_');
    const completed = ['completed', 'complete', 'done', 'published'].includes(normalizedStatus);
    const inProgress = ['in_progress', 'in-progress'].includes(normalizedStatus);

    return (
        <>
            <Head title={item.title} />

            <AppLayout
                title={item.title}
                description="Review the scope, ownership, and progress details for this learning item."
                actions={
                    <div className="flex items-center gap-2">
                        <PermissionGate permission={['learning-items.update', 'items.update', 'learning-items.edit']}>
                            <Link
                                href={`/learning-items/${item.id}/edit`}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-950"
                            >
                                <Icon name="edit" className="size-4" />
                                <span className="hidden sm:inline">Edit</span>
                            </Link>
                        </PermissionGate>
                    </div>
                }
            >
                <div className="mb-6">
                    <Link
                        href="/learning-items"
                        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-indigo-300"
                    >
                        <Icon name="arrow-left" className="size-4" />
                        Back to learning items
                    </Link>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(18rem,0.75fr)]">
                    <div className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-200 px-5 py-5 sm:px-6 dark:border-slate-800">
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass(item.status)}`}
                                            >
                                                {item.status.replaceAll('_', ' ')}
                                            </span>
                                            <span className="font-mono text-xs text-slate-400">/{item.slug}</span>
                                        </div>
                                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                                            {item.title}
                                        </h1>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                        <Icon name="points" className="size-4" />
                                        <span className="text-sm font-bold">{item.points} points</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 sm:p-6">
                                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Summary</h2>
                                {item.summary ? (
                                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
                                        {item.summary}
                                    </p>
                                ) : (
                                    <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-4 py-5 text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500">
                                        No summary has been added for this learning item.
                                    </p>
                                )}
                            </div>
                        </section>

                        <section
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                            aria-labelledby="progress-heading"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <h2
                                        id="progress-heading"
                                        className="text-base font-semibold text-slate-900 dark:text-white"
                                    >
                                        Progress
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Completion state for this exercise.
                                    </p>
                                </div>
                                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                    {completed ? '100%' : inProgress ? '50%' : '0%'}
                                </span>
                            </div>
                            <div
                                className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                                role="progressbar"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={completed ? 100 : inProgress ? 50 : 0}
                                aria-label="Learning item progress"
                            >
                                <div
                                    className={`h-full rounded-full transition-all ${completed ? 'bg-emerald-500' : inProgress ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                                    style={{ width: completed ? '100%' : inProgress ? '50%' : '0%' }}
                                />
                            </div>
                            <div className="mt-4 flex items-center justify-between gap-4 text-xs">
                                <span className="text-slate-500 dark:text-slate-400">Started</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {formatDate(item.updated_at)}
                                </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-4 text-xs">
                                <span className="text-slate-500 dark:text-slate-400">Completed</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {formatDate(item.completed_at)}
                                </span>
                            </div>
                        </section>
                    </div>

                    <aside className="space-y-6">
                        <section
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            aria-labelledby="details-heading"
                        >
                            <h2 id="details-heading" className="text-base font-semibold text-slate-900 dark:text-white">
                                Details
                            </h2>
                            <dl className="mt-5 space-y-5">
                                <div className="flex items-start gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        <Icon name="user" className="size-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-xs text-slate-400">Owner</dt>
                                        <dd className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {item.owner_name}
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        <Icon name="building" className="size-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-xs text-slate-400">Workspace</dt>
                                        <dd className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {item.tenant_name ?? 'No workspace'}
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        <Icon name="calendar" className="size-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-xs text-slate-400">Last updated</dt>
                                        <dd className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {formatDate(item.updated_at)}
                                        </dd>
                                    </div>
                                </div>
                            </dl>
                        </section>

                        {permissions.some((permission) =>
                            ['learning-items.delete', 'items.delete', 'learning-items.destroy'].includes(permission),
                        ) ? (
                            <section
                                className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5 dark:border-rose-900/70 dark:bg-rose-950/30"
                                aria-labelledby="danger-heading"
                            >
                                <h2
                                    id="danger-heading"
                                    className="text-sm font-semibold text-rose-900 dark:text-rose-100"
                                >
                                    Delete item
                                </h2>
                                <p className="mt-2 text-xs leading-5 text-rose-800/80 dark:text-rose-200/80">
                                    This permanently removes the item and its progress data.
                                </p>
                                <Form action={`/learning-items/${item.id}`} method="delete" className="mt-4">
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            onClick={(event) => {
                                                if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) {
                                                    event.preventDefault();
                                                }
                                            }}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-slate-950"
                                        >
                                            <Icon name="trash" className="size-4" />
                                            {processing ? 'Deleting…' : 'Delete item'}
                                        </button>
                                    )}
                                </Form>
                            </section>
                        ) : null}
                    </aside>
                </div>
            </AppLayout>
        </>
    );
}

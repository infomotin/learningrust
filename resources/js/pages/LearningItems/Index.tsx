import { Form, Head, Link, router, usePage } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import EmptyState from '@/components/EmptyState';
import Icon from '@/components/Icons';
import type {
    LearningItem,
    LearningItemFilters,
    LearningItemPermissions,
    PaginationLink,
    PaginationMeta,
    SharedProps,
} from '@/types';

interface LearningItemsIndexProps extends SharedProps {
    items?: LearningItem[];
    filters?: LearningItemFilters;
    can?: LearningItemPermissions;
    meta?: PaginationMeta;
    links?: PaginationLink[];
}

const statusOptions = [
    { value: 'all', label: 'All statuses' },
    { value: 'planned', label: 'Planned' },
    { value: 'in_progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'archived', label: 'Archived' },
];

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

export default function LearningItemsIndex({
    items = [],
    filters = { search: '', status: '' },
    can = { create: false, update: false, delete: false },
    meta,
    links,
}: LearningItemsIndexProps) {
    const page = usePage<LearningItemsIndexProps>();
    const currentFilters = {
        search: filters.search ?? '',
        status: filters.status ?? '',
    };
    const knownStatus = statusOptions.some((option) => option.value === currentFilters.status);
    const activeFilterCount = [
        currentFilters.search,
        currentFilters.status && currentFilters.status !== 'all' ? currentFilters.status : '',
    ].filter(Boolean).length;

    const visitPage = (pageNumber: number) => {
        router.get(
            '/learning-items',
            {
                search: currentFilters.search || undefined,
                status: currentFilters.status && currentFilters.status !== 'all' ? currentFilters.status : undefined,
                page: pageNumber,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Learning items" />

            <AppLayout
                title="Learning items"
                description="Search, filter, and manage the learning content available in your current tenant scope."
                actions={
                    can.create ? (
                        <Link
                            href="/learning-items/create"
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                        >
                            <Icon name="plus" className="size-4" />
                            <span className="hidden sm:inline">New item</span>
                        </Link>
                    ) : null
                }
            >
                <div className="space-y-5">
                    <section
                        className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                        aria-labelledby="filter-heading"
                    >
                        <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <h2
                                    id="filter-heading"
                                    className="text-base font-semibold text-slate-900 dark:text-white"
                                >
                                    Find learning items
                                </h2>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Results are automatically limited to your authorized tenant scope.
                                </p>
                            </div>

                            <Form
                                action="/learning-items"
                                method="get"
                                transform={(data) => {
                                    if (data.status !== 'all') return data;

                                    const transformed = { ...data };
                                    delete transformed.status;

                                    return transformed;
                                }}
                                className="grid w-full gap-3 sm:grid-cols-[minmax(14rem,1fr)_11rem_auto] lg:max-w-3xl"
                            >
                                {({ processing }) => (
                                    <>
                                        <div>
                                            <label htmlFor="search" className="sr-only">
                                                Search learning items
                                            </label>
                                            <div className="relative">
                                                <Icon
                                                    name="search"
                                                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                                                />
                                                <input
                                                    id="search"
                                                    name="search"
                                                    type="search"
                                                    defaultValue={currentFilters.search}
                                                    placeholder="Search by title or owner…"
                                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="status" className="sr-only">
                                                Filter by status
                                            </label>
                                            <select
                                                id="status"
                                                name="status"
                                                defaultValue={currentFilters.status || 'all'}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                            >
                                                {!knownStatus && currentFilters.status ? (
                                                    <option value={currentFilters.status}>
                                                        {currentFilters.status}
                                                    </option>
                                                ) : null}
                                                {statusOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-950"
                                        >
                                            <Icon name="filter" className="size-4" />
                                            {processing ? 'Filtering…' : 'Apply'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>

                        {activeFilterCount > 0 ? (
                            <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                <Icon name="filter" className="size-3.5" />
                                <span>
                                    {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
                                </span>
                                <Link
                                    href="/learning-items"
                                    className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                >
                                    Clear
                                </Link>
                            </div>
                        ) : null}
                    </section>

                    <section
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                        aria-labelledby="items-heading"
                    >
                        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                            <div>
                                <h2
                                    id="items-heading"
                                    className="text-base font-semibold text-slate-900 dark:text-white"
                                >
                                    Items
                                </h2>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {meta?.total ?? items.length} {meta?.total === 1 ? 'result' : 'results'} in your
                                    scope
                                </p>
                            </div>
                            {page.props.auth?.tenant ? (
                                <span className="inline-flex max-w-[12rem] items-center gap-1.5 truncate rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                    <Icon name="building" className="size-3.5 shrink-0" />
                                    <span className="truncate">{page.props.auth.tenant.name}</span>
                                </span>
                            ) : null}
                        </div>

                        {items.length > 0 ? (
                            <>
                                <div className="hidden overflow-x-auto lg:block">
                                    <table className="w-full min-w-[58rem] text-left">
                                        <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                                            <tr>
                                                <th scope="col" className="px-6 py-3">
                                                    Learning item
                                                </th>
                                                <th scope="col" className="px-4 py-3">
                                                    Status
                                                </th>
                                                <th scope="col" className="px-4 py-3">
                                                    Owner
                                                </th>
                                                <th scope="col" className="px-4 py-3">
                                                    Tenant
                                                </th>
                                                <th scope="col" className="px-4 py-3">
                                                    Points
                                                </th>
                                                <th scope="col" className="px-4 py-3">
                                                    Updated
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-right">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {items.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                                >
                                                    <td className="max-w-md px-6 py-4">
                                                        <Link
                                                            href={`/learning-items/${item.id}`}
                                                            className="block rounded-md text-sm font-semibold text-slate-900 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-white dark:hover:text-indigo-300"
                                                        >
                                                            {item.title}
                                                        </Link>
                                                        <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                                                            /{item.slug}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass(item.status)}`}
                                                        >
                                                            {item.status.replaceAll('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                        {item.owner_name}
                                                    </td>
                                                    <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                                                        {item.tenant_name ?? '—'}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                            <Icon name="points" className="size-3.5 text-slate-400" />
                                                            {item.points}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                        {formatDate(item.updated_at)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Link
                                                                href={`/learning-items/${item.id}`}
                                                                title="View item"
                                                                aria-label={`View ${item.title}`}
                                                                className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
                                                            >
                                                                <Icon name="eye" className="size-4" />
                                                            </Link>
                                                            {can.update ? (
                                                                <Link
                                                                    href={`/learning-items/${item.id}/edit`}
                                                                    title="Edit item"
                                                                    aria-label={`Edit ${item.title}`}
                                                                    className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
                                                                >
                                                                    <Icon name="edit" className="size-4" />
                                                                </Link>
                                                            ) : null}
                                                            {can.delete ? (
                                                                <Form
                                                                    action={`/learning-items/${item.id}`}
                                                                    method="delete"
                                                                >
                                                                    {({ processing }) => (
                                                                        <button
                                                                            type="submit"
                                                                            disabled={processing}
                                                                            onClick={(event) => {
                                                                                if (
                                                                                    !window.confirm(
                                                                                        `Delete “${item.title}”? This cannot be undone.`,
                                                                                    )
                                                                                ) {
                                                                                    event.preventDefault();
                                                                                }
                                                                            }}
                                                                            title="Delete item"
                                                                            aria-label={`Delete ${item.title}`}
                                                                            className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:opacity-50 dark:hover:bg-rose-950 dark:hover:text-rose-300"
                                                                        >
                                                                            <Icon name="trash" className="size-4" />
                                                                        </button>
                                                                    )}
                                                                </Form>
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="divide-y divide-slate-100 lg:hidden dark:divide-slate-800">
                                    {items.map((item) => (
                                        <article key={item.id} className="p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/learning-items/${item.id}`}
                                                        className="rounded-md text-sm font-semibold text-slate-900 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-white dark:hover:text-indigo-300"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                                                        /{item.slug}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass(item.status)}`}
                                                >
                                                    {item.status.replaceAll('_', ' ')}
                                                </span>
                                            </div>

                                            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                                                <div>
                                                    <dt className="text-slate-400">Owner</dt>
                                                    <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                                                        {item.owner_name}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-slate-400">Workspace</dt>
                                                    <dd className="mt-1 truncate font-medium text-slate-700 dark:text-slate-200">
                                                        {item.tenant_name ?? '—'}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-slate-400">Points</dt>
                                                    <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                                                        {item.points}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-slate-400">Updated</dt>
                                                    <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                                                        {formatDate(item.updated_at)}
                                                    </dd>
                                                </div>
                                            </dl>

                                            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                                <Link
                                                    href={`/learning-items/${item.id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                                >
                                                    <Icon name="eye" className="size-3.5" />
                                                    View
                                                </Link>
                                                {can.update ? (
                                                    <Link
                                                        href={`/learning-items/${item.id}/edit`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950"
                                                    >
                                                        <Icon name="edit" className="size-3.5" />
                                                        Edit
                                                    </Link>
                                                ) : null}
                                                {can.delete ? (
                                                    <Form action={`/learning-items/${item.id}`} method="delete">
                                                        {({ processing }) => (
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                onClick={(event) => {
                                                                    if (
                                                                        !window.confirm(
                                                                            `Delete “${item.title}”? This cannot be undone.`,
                                                                        )
                                                                    ) {
                                                                        event.preventDefault();
                                                                    }
                                                                }}
                                                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950"
                                                            >
                                                                <Icon name="trash" className="size-3.5" />
                                                                Delete
                                                            </button>
                                                        )}
                                                    </Form>
                                                ) : null}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <EmptyState
                                title={activeFilterCount > 0 ? 'No items match these filters' : 'No learning items yet'}
                                description={
                                    activeFilterCount > 0
                                        ? 'Try a broader search or clear the active filters.'
                                        : 'Create a learning item to give your team something to work on.'
                                }
                                icon={<Icon name="book" className="size-5" />}
                                action={
                                    activeFilterCount > 0 ? (
                                        <Link
                                            href="/learning-items"
                                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            Clear filters
                                        </Link>
                                    ) : can.create ? (
                                        <Link
                                            href="/learning-items/create"
                                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                        >
                                            <Icon name="plus" className="size-4" />
                                            New item
                                        </Link>
                                    ) : null
                                }
                            />
                        )}

                        {meta && meta.last_page > 1 ? (
                            <nav
                                className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                aria-label="Learning item pagination"
                            >
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Showing{' '}
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {meta.from ?? 0}
                                    </span>
                                    –
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {meta.to ?? 0}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {meta.total}
                                    </span>
                                </p>

                                {links && links.length > 0 ? (
                                    <div className="flex flex-wrap items-center gap-1">
                                        {links.map((link, index) => (
                                            <Link
                                                key={`${link.url}-${index}`}
                                                href={link.url}
                                                aria-current={link.active ? 'page' : undefined}
                                                className={`min-w-8 rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                                    link.active
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                {link.label}
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => visitPage(meta.current_page - 1)}
                                            disabled={meta.current_page <= 1}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            <Icon name="arrow-left" className="size-3.5" />
                                            Previous
                                        </button>
                                        <span className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            {meta.current_page} / {meta.last_page}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => visitPage(meta.current_page + 1)}
                                            disabled={meta.current_page >= meta.last_page}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            Next
                                            <Icon name="arrow-right" className="size-3.5" />
                                        </button>
                                    </div>
                                )}
                            </nav>
                        ) : null}
                    </section>
                </div>
            </AppLayout>
        </>
    );
}

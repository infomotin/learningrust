import { Form, Link } from '@inertiajs/react';

import type { LearningItem, Tenant } from '@/types';

import Icon from './Icons';

export const learningItemStatuses = [
    { value: 'planned', label: 'Planned' },
    { value: 'in_progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'archived', label: 'Archived' },
];

interface LearningItemFormValues {
    title: string;
    slug: string;
    summary: string;
    status: string;
    points: number;
    tenant_id: number | '';
}

interface LearningItemFormProps {
    action: string;
    method: 'post' | 'put' | 'patch';
    submitLabel: string;
    item?: Partial<LearningItem> | null;
    tenants?: Tenant[];
    canSelectTenant?: boolean;
    cancelHref?: string;
}

export default function LearningItemForm({
    action,
    method,
    submitLabel,
    item,
    tenants = [],
    canSelectTenant = false,
    cancelHref = '/learning-items',
}: LearningItemFormProps) {
    const showTenantPicker = canSelectTenant && tenants.length > 0;
    const selectedTenant = item?.tenant_name
        ? tenants.find((tenant) => tenant.name === item.tenant_name)?.id
        : undefined;
    const normalizedStatus = item?.status?.trim().toLowerCase().replaceAll(' ', '_').replaceAll('-', '_');
    const selectedStatus = learningItemStatuses.some((status) => status.value === normalizedStatus)
        ? normalizedStatus
        : 'planned';

    return (
        <Form<LearningItemFormValues> action={action} method={method}>
            {({ errors, processing }) => (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Item details</h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Give learners a clear title and useful context.
                            </p>
                        </div>

                        <div className="space-y-5 p-5 sm:p-6">
                            <div>
                                <label
                                    htmlFor="title"
                                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                >
                                    Title <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    required
                                    defaultValue={item?.title ?? ''}
                                    placeholder="e.g. Build a queue-backed task"
                                    aria-invalid={Boolean(errors.title)}
                                    aria-describedby={errors.title ? 'title-error' : 'title-help'}
                                    className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950 dark:text-white ${
                                        errors.title
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                                    }`}
                                />
                                {errors.title ? (
                                    <p id="title-error" className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
                                        {errors.title}
                                    </p>
                                ) : (
                                    <p id="title-help" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                        Use a short, descriptive name learners will recognize.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="slug"
                                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                >
                                    Slug <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="slug"
                                    name="slug"
                                    type="text"
                                    required
                                    defaultValue={item?.slug ?? ''}
                                    placeholder="build-a-queue-backed-task"
                                    aria-invalid={Boolean(errors.slug)}
                                    aria-describedby={errors.slug ? 'slug-error' : 'slug-help'}
                                    className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 shadow-sm transition placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950 dark:text-white ${
                                        errors.slug
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                                    }`}
                                />
                                {errors.slug ? (
                                    <p id="slug-error" className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
                                        {errors.slug}
                                    </p>
                                ) : (
                                    <p id="slug-help" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                        Required. Use a unique, lowercase URL-safe identifier.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="summary"
                                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                >
                                    Summary
                                </label>
                                <textarea
                                    id="summary"
                                    name="summary"
                                    rows={5}
                                    defaultValue={item?.summary ?? ''}
                                    placeholder="What will learners practice, and what outcome should they achieve?"
                                    aria-invalid={Boolean(errors.summary)}
                                    className={`mt-2 w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-6 text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950 dark:text-white ${
                                        errors.summary
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                                    }`}
                                />
                                {errors.summary ? (
                                    <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{errors.summary}</p>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Progress</h2>
                            </div>
                            <div className="space-y-5 p-5">
                                <div>
                                    <label
                                        htmlFor="status"
                                        className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                    >
                                        Status
                                    </label>
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue={selectedStatus}
                                        aria-invalid={Boolean(errors.status)}
                                        className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                                            errors.status
                                                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                                        }`}
                                    >
                                        {learningItemStatuses.map((status) => (
                                            <option key={status.value} value={status.value}>
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.status ? (
                                        <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
                                            {errors.status}
                                        </p>
                                    ) : null}
                                </div>

                                <div>
                                    <label
                                        htmlFor="points"
                                        className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                    >
                                        Points
                                    </label>
                                    <div className="relative mt-2">
                                        <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400">
                                            <Icon name="points" className="size-4" />
                                        </span>
                                        <input
                                            id="points"
                                            name="points"
                                            type="number"
                                            min={0}
                                            step={1}
                                            defaultValue={item?.points ?? 0}
                                            aria-invalid={Boolean(errors.points)}
                                            className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                                                errors.points
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                                            }`}
                                        />
                                    </div>
                                    {errors.points ? (
                                        <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
                                            {errors.points}
                                        </p>
                                    ) : null}
                                </div>

                                {showTenantPicker ? (
                                    <div>
                                        <label
                                            htmlFor="tenant_id"
                                            className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                                        >
                                            Workspace
                                        </label>
                                        <select
                                            id="tenant_id"
                                            name="tenant_id"
                                            defaultValue={selectedTenant ?? tenants[0]?.id ?? ''}
                                            aria-invalid={Boolean(errors.tenant_id)}
                                            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                        >
                                            {tenants.map((tenant) => (
                                                <option key={tenant.id} value={tenant.id}>
                                                    {tenant.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.tenant_id ? (
                                            <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
                                                {errors.tenant_id}
                                            </p>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/40">
                            <div className="flex gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                                    <Icon name="sparkles" className="size-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold text-indigo-950 dark:text-indigo-100">
                                        Keep it actionable
                                    </h2>
                                    <p className="mt-1 text-xs leading-5 text-indigo-800/80 dark:text-indigo-200/80">
                                        Specific summaries help learners understand what success looks like.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row lg:flex-col">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-slate-950"
                            >
                                {processing ? (
                                    <>
                                        <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                        Saving…
                                    </>
                                ) : (
                                    submitLabel
                                )}
                            </button>
                            <Link
                                href={cancelHref}
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-950"
                            >
                                Cancel
                            </Link>
                        </div>
                    </aside>
                </div>
            )}
        </Form>
    );
}

import { Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import Icon from '@/components/Icons';
import LearningItemForm from '@/components/LearningItemForm';
import type { LearningItem, SharedProps, Tenant } from '@/types';

interface LearningItemEditProps extends SharedProps {
    item?: Partial<LearningItem> | null;
    tenants?: Tenant[];
}

export default function LearningItemEdit({ item, tenants = [] }: LearningItemEditProps) {
    const page = usePage<LearningItemEditProps>();
    const role = page.props.auth?.user?.role?.toLowerCase().replaceAll('_', '-') ?? '';
    const canSelectTenant = ['super-admin', 'super admin'].includes(role);

    return (
        <>
            <Head title={item ? `Edit ${item.title}` : 'Edit learning item'} />

            <AppLayout
                title={item ? `Edit ${item.title}` : 'Edit learning item'}
                description="Refine the details, progress state, and point value for this learning item."
            >
                <div className="mb-6">
                    <Link
                        href={item ? `/learning-items/${item.id}` : '/learning-items'}
                        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-indigo-300"
                    >
                        <Icon name="arrow-left" className="size-4" />
                        Back to learning item
                    </Link>
                </div>

                {item ? (
                    <LearningItemForm
                        action={`/learning-items/${item.id}`}
                        method="put"
                        submitLabel="Save changes"
                        item={item}
                        tenants={tenants}
                        canSelectTenant={canSelectTenant}
                        cancelHref={`/learning-items/${item.id}`}
                    />
                ) : (
                    <div
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                        role="status"
                    >
                        <div className="flex items-center gap-3">
                            <span className="size-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Loading learning item…
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Preparing the edit form.
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 grid gap-4">
                            <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                            <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                            <div className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                        </div>
                    </div>
                )}
            </AppLayout>
        </>
    );
}

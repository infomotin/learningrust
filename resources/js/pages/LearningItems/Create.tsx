import { Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import Icon from '@/components/Icons';
import LearningItemForm from '@/components/LearningItemForm';
import type { LearningItem, SharedProps, Tenant } from '@/types';

interface LearningItemCreateProps extends SharedProps {
    item?: Partial<LearningItem> | null;
    tenants?: Tenant[];
}

export default function LearningItemCreate({ item, tenants = [] }: LearningItemCreateProps) {
    const page = usePage<LearningItemCreateProps>();
    const role = page.props.auth?.user?.role?.toLowerCase().replaceAll('_', '-') ?? '';
    const canSelectTenant = ['super-admin', 'super admin', 'admin', 'administrator'].includes(role);

    return (
        <>
            <Head title="New learning item" />

            <AppLayout
                title="Create a learning item"
                description="Add a focused exercise, milestone, or practical project for your team."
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

                <LearningItemForm
                    action="/learning-items"
                    method="post"
                    submitLabel="Create learning item"
                    item={item}
                    tenants={tenants}
                    canSelectTenant={canSelectTenant}
                    cancelHref="/learning-items"
                />
            </AppLayout>
        </>
    );
}

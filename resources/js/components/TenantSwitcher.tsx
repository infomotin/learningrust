import { Form, usePage } from '@inertiajs/react';

import type { SharedProps, Tenant } from '@/types';

interface TenantSwitcherProps {
    tenants?: Tenant[];
    currentTenant?: Tenant | null;
    action?: string;
    className?: string;
    label?: string;
}

export default function TenantSwitcher({
    tenants: tenantsProp,
    currentTenant: currentTenantProp,
    action = '/tenant/switch',
    className = '',
    label = 'Workspace',
}: TenantSwitcherProps) {
    const page = usePage<SharedProps>();
    const auth = page.props.auth;
    const role = auth?.user?.role?.toLowerCase().replaceAll('_', '-') ?? '';
    const tenants = tenantsProp ?? auth?.availableTenants ?? [];
    const userTenant =
        auth?.tenant ?? auth?.availableTenants?.find((tenant) => tenant.id === auth.user?.tenant_id) ?? null;
    const currentTenant = currentTenantProp ?? userTenant ?? tenants[0] ?? null;

    if (role !== 'super-admin' || tenants.length === 0) {
        return null;
    }

    return (
        <Form action={action} method="post" className={className}>
            {({ processing }) => (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                        <label
                            htmlFor="tenant-switcher"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                        >
                            {label}
                        </label>
                        <div className="relative">
                            <select
                                key={currentTenant?.id ?? 'none'}
                                id="tenant-switcher"
                                name="tenant_id"
                                defaultValue={currentTenant?.id ?? ''}
                                disabled={processing}
                                onChange={(event) => event.currentTarget.form?.requestSubmit()}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600"
                            >
                                {tenants.map((tenant) => (
                                    <option key={tenant.id} value={tenant.id}>
                                        {tenant.name}
                                    </option>
                                ))}
                            </select>
                            <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>
                    <button type="submit" className="sr-only" disabled={processing}>
                        Switch workspace
                    </button>
                </div>
            )}
        </Form>
    );
}

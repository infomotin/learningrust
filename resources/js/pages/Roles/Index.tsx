import { Head } from '@inertiajs/react';

import AppLayout from '@/components/AppLayout';
import EmptyState from '@/components/EmptyState';
import Icon from '@/components/Icons';
import RoleBadge from '@/components/RoleBadge';
import type { Role, SharedProps } from '@/types';

interface RolesIndexProps extends SharedProps {
    roles?: Role[];
}

function roleHasPermission(role: Role, permission: string): boolean {
    return role.permissions.some((granted) => {
        if (granted === '*' || granted === permission) return true;
        if (granted.endsWith('.*')) return permission.startsWith(granted.slice(0, -1));

        return false;
    });
}

function permissionLabel(permission: string): string {
    return permission
        .replaceAll('*', 'all')
        .split(/[._-]/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export default function RolesIndex({ roles = [] }: RolesIndexProps) {
    const allPermissions = Array.from(new Set(roles.flatMap((role) => role.permissions))).sort();
    const fullAccessRoles = roles.filter((role) => role.permissions.includes('*')).length;
    const permissionCategories = new Set(
        allPermissions.map((permission) => permission.split(/[._-]/)[0]).filter(Boolean),
    ).size;

    return (
        <>
            <Head title="Roles & access" />

            <AppLayout
                title="Roles & access"
                description="Understand what each workspace role can see and do before assigning access."
            >
                <div className="space-y-6">
                    <section className="grid gap-4 sm:grid-cols-3" aria-label="Role summary">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Configured roles
                                </p>
                                <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                                    <Icon name="roles" className="size-4" />
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                {roles.length}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Permissions</p>
                                <span className="grid size-9 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300">
                                    <Icon name="layers" className="size-4" />
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                {allPermissions.length}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Access categories
                                </p>
                                <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <Icon name="check" className="size-4" />
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                {permissionCategories}
                            </p>
                            {fullAccessRoles > 0 ? (
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {fullAccessRoles} full-access role
                                </p>
                            ) : null}
                        </div>
                    </section>

                    {roles.length > 0 ? (
                        <>
                            <section
                                className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
                                aria-labelledby="role-list-heading"
                            >
                                <div className="sr-only" id="role-list-heading">
                                    Role descriptions
                                </div>
                                {roles.map((role) => (
                                    <article
                                        key={role.name}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <RoleBadge role={role.name} />
                                            <span className="text-xs font-semibold text-slate-400">
                                                {role.permissions.length} grants
                                            </span>
                                        </div>
                                        <h2 className="mt-4 text-sm font-semibold capitalize text-slate-900 dark:text-white">
                                            {role.name.replaceAll('-', ' ')}
                                        </h2>
                                        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                            {role.description || 'No description has been provided for this role.'}
                                        </p>
                                    </article>
                                ))}
                            </section>

                            <section
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                aria-labelledby="matrix-heading"
                            >
                                <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                                    <h2
                                        id="matrix-heading"
                                        className="text-base font-semibold text-slate-900 dark:text-white"
                                    >
                                        Permission matrix
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        A role-by-role view of every configured permission.
                                    </p>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[48rem] text-left">
                                        <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-800/40">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="sticky left-0 z-10 min-w-56 bg-slate-50 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/95 dark:text-slate-400"
                                                >
                                                    Permission
                                                </th>
                                                {roles.map((role) => (
                                                    <th
                                                        key={role.name}
                                                        scope="col"
                                                        className="min-w-40 px-5 py-4 text-center"
                                                    >
                                                        <span className="block text-xs font-semibold capitalize text-slate-700 dark:text-slate-200">
                                                            {role.name.replaceAll('-', ' ')}
                                                        </span>
                                                        <span className="mt-1 block text-[11px] font-normal text-slate-400">
                                                            {role.permissions.length} grants
                                                        </span>
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {allPermissions.map((permission) => (
                                                <tr
                                                    key={permission}
                                                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                                                >
                                                    <th
                                                        scope="row"
                                                        className="sticky left-0 z-10 bg-white px-6 py-3.5 font-medium dark:bg-slate-900"
                                                    >
                                                        <span className="block text-sm text-slate-800 dark:text-slate-200">
                                                            {permissionLabel(permission)}
                                                        </span>
                                                        <code className="mt-1 block font-mono text-[11px] font-normal text-slate-400">
                                                            {permission}
                                                        </code>
                                                    </th>
                                                    {roles.map((role) => {
                                                        const granted = roleHasPermission(role, permission);

                                                        return (
                                                            <td key={role.name} className="px-5 py-3.5 text-center">
                                                                {granted ? (
                                                                    <span
                                                                        className="mx-auto grid size-7 place-items-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                                        title="Granted"
                                                                        aria-label="Granted"
                                                                    >
                                                                        <Icon name="check" className="size-4" />
                                                                    </span>
                                                                ) : (
                                                                    <span
                                                                        className="mx-auto block size-2 rounded-full bg-slate-200 dark:bg-slate-700"
                                                                        title="Not granted"
                                                                        aria-label="Not granted"
                                                                    />
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="grid size-5 place-items-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
                                            <Icon name="check" className="size-3" />
                                        </span>
                                        Granted
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="size-2 rounded-full bg-slate-200 dark:bg-slate-700" />
                                        Not granted
                                    </span>
                                </div>
                            </section>
                        </>
                    ) : (
                        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <EmptyState
                                title="No roles configured"
                                description="Role descriptions and permissions will appear here once they are available."
                                icon={<Icon name="roles" className="size-5" />}
                            />
                        </section>
                    )}
                </div>
            </AppLayout>
        </>
    );
}

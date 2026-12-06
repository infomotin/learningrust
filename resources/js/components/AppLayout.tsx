import { Form, Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import type { SharedProps } from '@/types';

import Icon, { type IconName } from './Icons';
import RoleBadge from './RoleBadge';

interface AppLayoutProps {
    children: ReactNode;
    title?: string;
    description?: string;
    actions?: ReactNode;
}

interface NavigationItem {
    label: string;
    href: string;
    icon: IconName;
}

const navigation: NavigationItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
    { label: 'Learning items', href: '/learning-items', icon: 'book' },
    { label: 'Roles & access', href: '/roles', icon: 'roles' },
];

function initials(name?: string): string {
    if (!name) return '?';

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export default function AppLayout({ children, title, description, actions }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
    const auth = page.props.auth;
    const user = auth?.user ?? null;
    const appName = page.props.appName || 'RustLearnLab';
    const currentUrl = page.url;

    const isActive = (href: string) =>
        currentUrl === href || (href !== '/dashboard' && currentUrl.startsWith(`${href}/`));

    const sidebarContent = (
        <>
            <div className="flex h-16 items-center border-b border-slate-200 px-5 dark:border-slate-800">
                <Link
                    href="/dashboard"
                    onClick={() => setMobileNavigationOpen(false)}
                    className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                        <Icon name="sparkles" className="size-5" />
                    </span>
                    <span className="truncate text-sm font-bold tracking-tight text-slate-950 dark:text-white">
                        {appName}
                    </span>
                </Link>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
                <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                    Learn
                </p>
                {navigation.map((item) => {
                    const active = isActive(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileNavigationOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                active
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                            }`}
                        >
                            <Icon
                                name={item.icon}
                                className={`size-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}
                            />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                {user ? (
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                        <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-indigo-500 dark:text-white">
                                {initials(user.name)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                            <RoleBadge role={user.role} />
                            <Form action="/logout" method="post">
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        title="Sign out"
                                        aria-label="Sign out"
                                        className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-700 dark:hover:text-white"
                                    >
                                        <Icon name="logout" className="size-4" />
                                    </button>
                                )}
                            </Form>
                        </div>
                    </div>
                ) : (
                    <Link
                        href="/login"
                        className="flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                    >
                        Sign in
                    </Link>
                )}
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
                {sidebarContent}
            </aside>

            {mobileNavigationOpen ? (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 cursor-default bg-slate-950/50 backdrop-blur-sm"
                        aria-label="Close navigation"
                        onClick={() => setMobileNavigationOpen(false)}
                    />
                    <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setMobileNavigationOpen(false)}
                            aria-label="Close navigation"
                            className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            <Icon name="x" className="size-5" />
                        </button>
                        {sidebarContent}
                    </aside>
                </div>
            ) : null}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90">
                    <div className="flex min-h-16 items-center gap-4 px-4 sm:px-6 lg:px-8">
                        <button
                            type="button"
                            onClick={() => setMobileNavigationOpen(true)}
                            aria-label="Open navigation"
                            className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <Icon name="menu" className="size-5" />
                        </button>

                        <div className="min-w-0 flex-1">
                            {title ? (
                                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{title}</p>
                            ) : (
                                <Link
                                    href="/dashboard"
                                    className="truncate text-sm font-bold text-slate-900 dark:text-white"
                                >
                                    {appName}
                                </Link>
                            )}
                            {auth?.tenant ? (
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                    {auth.tenant.name}
                                </p>
                            ) : null}
                        </div>

                        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    {description ? (
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                                {title}
                            </h1>
                            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                                {description}
                            </p>
                        </div>
                    ) : null}
                    {children}
                </main>
            </div>

            {page.props.flash?.success || page.props.flash?.error ? (
                <div
                    className="fixed right-4 top-20 z-40 w-[min(24rem,calc(100vw-2rem))]"
                    role="status"
                    aria-live="polite"
                >
                    <div
                        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur ${
                            page.props.flash?.error
                                ? 'border-rose-200 bg-rose-50/95 text-rose-800 dark:border-rose-900 dark:bg-rose-950/95 dark:text-rose-200'
                                : 'border-emerald-200 bg-emerald-50/95 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/95 dark:text-emerald-200'
                        }`}
                    >
                        <Icon name={page.props.flash?.error ? 'info' : 'check'} className="mt-0.5 size-4 shrink-0" />
                        <p className="font-medium">{page.props.flash?.error ?? page.props.flash?.success}</p>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

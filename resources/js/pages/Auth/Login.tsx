import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

import Icon from '@/components/Icons';
import type { SharedProps } from '@/types';

interface LoginFields {
    email: string;
    password: string;
    remember: boolean;
}

interface DemoAccount {
    role: string;
    email: string;
    description: string;
}

const demoAccounts: DemoAccount[] = [
    {
        role: 'Super administrator',
        email: 'superadmin@rustlearn.test',
        description: 'Access every workspace',
    },
    {
        role: 'Administrator',
        email: 'admin@acme.test',
        description: 'Manage Acme workspace',
    },
    {
        role: 'Manager',
        email: 'manager@acme.test',
        description: 'Manage team content',
    },
    {
        role: 'Member',
        email: 'member@acme.test',
        description: 'Create personal items',
    },
];

const demoPassword = 'password';

export default function Login() {
    const page = usePage<SharedProps>();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const appName = page.props.appName || 'RustLearnLab';

    const useDemoAccount = (account: DemoAccount) => {
        setEmail(account.email);
        setPassword(demoPassword);
    };

    return (
        <>
            <Head title="Sign in" />

            <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute -left-32 -top-40 size-[32rem] rounded-full bg-indigo-600/25 blur-3xl" />
                    <div className="absolute -bottom-48 right-0 size-[36rem] rounded-full bg-sky-500/15 blur-3xl" />
                    <div className="absolute left-1/2 top-1/2 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl" />
                </div>

                <div className="relative mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[minmax(0,1.05fr)_minmax(28rem,0.95fr)]">
                    <section className="hidden flex-col justify-between px-12 py-10 lg:flex xl:px-20">
                        <div className="flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/30">
                                <Icon name="sparkles" className="size-5" />
                            </span>
                            <span className="text-base font-bold tracking-tight">{appName}</span>
                        </div>

                        <div className="max-w-xl py-16">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur">
                                <Icon name="sparkles" className="size-3.5" />
                                Your practical learning workspace
                            </span>
                            <h1 className="mt-6 text-5xl font-bold leading-[1.08] tracking-tight xl:text-6xl">
                                Build skills through{' '}
                                <span className="bg-gradient-to-r from-indigo-300 to-sky-300 bg-clip-text text-transparent">
                                    real projects.
                                </span>
                            </h1>
                            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
                                Track learning items, collaborate with your team, and turn every exercise into
                                measurable progress.
                            </p>

                            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                                {[
                                    { value: 'Live', label: 'Workflow status' },
                                    { value: 'Scoped', label: 'Tenant access' },
                                    { value: 'Secure', label: 'Role controls' },
                                ].map((feature) => (
                                    <div
                                        key={feature.label}
                                        className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
                                    >
                                        <p className="text-lg font-bold text-white">{feature.value}</p>
                                        <p className="mt-1 text-xs text-slate-400">{feature.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <p className="text-xs text-slate-500">A focused space for learning teams.</p>
                    </section>

                    <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:bg-slate-50 lg:text-slate-900 lg:dark:bg-slate-950 lg:dark:text-white">
                        <div className="w-full max-w-md">
                            <div className="mb-8 flex items-center gap-3 lg:hidden">
                                <span className="grid size-10 place-items-center rounded-xl bg-indigo-500 text-white">
                                    <Icon name="sparkles" className="size-5" />
                                </span>
                                <span className="text-base font-bold tracking-tight">{appName}</span>
                            </div>

                            <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:p-8 lg:border-slate-200 lg:bg-white lg:shadow-xl lg:shadow-slate-200/50 lg:dark:border-slate-800 lg:dark:bg-slate-900 lg:dark:shadow-black/20">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-400">
                                        Welcome back
                                    </p>
                                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-white lg:text-slate-950 lg:dark:text-white">
                                        Sign in to your workspace
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-400 lg:text-slate-500 lg:dark:text-slate-400">
                                        Continue learning, create content, and see what your team is building.
                                    </p>
                                </div>

                                <Form<LoginFields> action="/login" method="post" className="mt-7">
                                    {({ errors, processing }) => (
                                        <div className="space-y-5">
                                            <div>
                                                <label
                                                    htmlFor="email"
                                                    className="block text-sm font-semibold text-slate-200 lg:text-slate-800 lg:dark:text-slate-200"
                                                >
                                                    Email address
                                                </label>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    autoComplete="email"
                                                    required
                                                    value={email}
                                                    onChange={(event) => setEmail(event.target.value)}
                                                    placeholder="you@example.com"
                                                    aria-invalid={Boolean(errors.email)}
                                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                                    className={`mt-2 w-full rounded-xl border bg-slate-950 px-3.5 py-2.5 text-sm text-white shadow-sm transition placeholder:text-slate-600 focus:outline-none focus:ring-2 lg:bg-white lg:text-slate-900 lg:placeholder:text-slate-400 lg:dark:bg-slate-950 lg:dark:text-white ${
                                                        errors.email
                                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                            : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20 lg:border-slate-200'
                                                    }`}
                                                />
                                                {errors.email ? (
                                                    <p id="email-error" className="mt-1.5 text-sm text-rose-400">
                                                        {errors.email}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="password"
                                                    className="block text-sm font-semibold text-slate-200 lg:text-slate-800 lg:dark:text-slate-200"
                                                >
                                                    Password
                                                </label>
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type="password"
                                                    autoComplete="current-password"
                                                    required
                                                    value={password}
                                                    onChange={(event) => setPassword(event.target.value)}
                                                    placeholder="Enter your password"
                                                    aria-invalid={Boolean(errors.password)}
                                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                                    className={`mt-2 w-full rounded-xl border bg-slate-950 px-3.5 py-2.5 text-sm text-white shadow-sm transition placeholder:text-slate-600 focus:outline-none focus:ring-2 lg:bg-white lg:text-slate-900 lg:placeholder:text-slate-400 lg:dark:bg-slate-950 lg:dark:text-white ${
                                                        errors.password
                                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                            : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20 lg:border-slate-200'
                                                    }`}
                                                />
                                                {errors.password ? (
                                                    <p id="password-error" className="mt-1.5 text-sm text-rose-400">
                                                        {errors.password}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-slate-300 lg:text-slate-600 lg:dark:text-slate-400">
                                                <input
                                                    type="hidden"
                                                    name="remember"
                                                    value={remember ? 'true' : 'false'}
                                                />
                                                <input
                                                    type="checkbox"
                                                    checked={remember}
                                                    onChange={(event) => setRemember(event.target.checked)}
                                                    className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-950"
                                                />
                                                Keep me signed in
                                            </label>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-wait disabled:opacity-60"
                                            >
                                                {processing ? (
                                                    <>
                                                        <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                                        Signing in…
                                                    </>
                                                ) : (
                                                    <>
                                                        Sign in
                                                        <Icon name="arrow-right" className="size-4" />
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </Form>
                            </div>

                            <section
                                className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur lg:dark:border-slate-800 lg:dark:bg-slate-900/80"
                                aria-labelledby="demo-accounts-heading"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <h3
                                            id="demo-accounts-heading"
                                            className="text-sm font-semibold text-slate-900 dark:text-white"
                                        >
                                            Demo role accounts
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Select an account to fill the form.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                                        Demo
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-2">
                                    {demoAccounts.map((account) => (
                                        <button
                                            key={account.email}
                                            type="button"
                                            onClick={() => useDemoAccount(account)}
                                            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30"
                                        >
                                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-200">
                                                {account.role.slice(0, 2).toUpperCase()}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                    {account.role}
                                                </span>
                                                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                                    {account.email}
                                                </span>
                                            </span>
                                            <span className="hidden text-xs text-slate-400 sm:block">
                                                {account.description}
                                            </span>
                                            <Icon
                                                name="arrow-right"
                                                className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500"
                                            />
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
                                    Password:{' '}
                                    <code className="font-mono text-slate-600 dark:text-slate-300">{demoPassword}</code>
                                </p>
                            </section>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

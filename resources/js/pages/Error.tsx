import { Head, Link, usePage } from '@inertiajs/react';

import Icon from '@/components/Icons';
import type { InertiaError, SharedProps } from '@/types';

interface ErrorProps {
    error?: Partial<InertiaError> | null;
}

const errorContent: Record<number, { title: string; description: string }> = {
    400: {
        title: 'That request did not look right',
        description: 'Check the information you submitted and try again.',
    },
    401: {
        title: 'Please sign in to continue',
        description: 'Your session may have expired or you may not have access to this page.',
    },
    403: {
        title: 'Access is restricted',
        description: 'Your current role does not include permission to view this page.',
    },
    404: {
        title: 'We could not find that page',
        description: 'The link may be outdated, or the resource may have moved.',
    },
    419: {
        title: 'Your session has expired',
        description: 'Refresh the page and sign in again to continue safely.',
    },
    429: {
        title: 'Too many requests',
        description: 'Give the server a moment, then try your request again.',
    },
    500: {
        title: 'Something went wrong',
        description: 'The server could not complete this request. Please try again shortly.',
    },
    503: {
        title: 'The service is temporarily unavailable',
        description: 'Please wait a moment while the application finishes starting up.',
    },
};

export default function Error({ error }: ErrorProps) {
    const page = usePage<SharedProps>();
    const status = error?.status ?? 500;
    const content = errorContent[status] ?? {
        title: 'An unexpected error occurred',
        description: error?.message || 'We could not complete this request. Please try again.',
    };
    const appName = page.props.appName || 'RustLearnLab';

    return (
        <>
            <Head title={`${status} — ${content.title}`} />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-5 py-12 text-white">
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute -left-32 -top-40 size-[30rem] rounded-full bg-indigo-600/25 blur-3xl" />
                    <div className="absolute -bottom-48 -right-24 size-[34rem] rounded-full bg-sky-500/15 blur-3xl" />
                </div>

                <main className="relative w-full max-w-2xl text-center">
                    <Link
                        href="/dashboard"
                        className="mx-auto inline-flex items-center gap-2 rounded-xl text-sm font-semibold text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                        <span className="grid size-8 place-items-center rounded-lg bg-white/10">
                            <Icon name="sparkles" className="size-4 text-indigo-300" />
                        </span>
                        {appName}
                    </Link>

                    <div className="mt-10">
                        <p
                            className="text-7xl font-black tracking-tight text-transparent sm:text-8xl"
                            style={{
                                backgroundImage: 'linear-gradient(135deg, #a5b4fc 0%, #7dd3fc 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                            }}
                        >
                            {status}
                        </p>
                        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{content.title}</h1>
                        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-400">
                            {content.description}
                        </p>

                        {error?.message && !errorContent[status] ? (
                            <div className="mx-auto mt-6 max-w-xl rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left font-mono text-xs leading-5 text-slate-300">
                                {error.message}
                            </div>
                        ) : null}

                        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                            >
                                <Icon name="dashboard" className="size-4" />
                                Return to dashboard
                            </Link>
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                Go to home
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

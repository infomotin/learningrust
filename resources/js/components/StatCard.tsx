import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface StatCardProps {
    label: string;
    value: number | string;
    description?: string;
    icon?: ReactNode;
    tone?: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose';
    href?: string;
}

const tones = {
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-900/70',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900/70',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900/70',
    sky: 'bg-sky-50 text-sky-600 ring-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900/70',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900/70',
};

export default function StatCard({
    label,
    value,
    description,
    icon,
    tone = 'indigo',
    href,
}: StatCardProps) {
    const content = (
        <>
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{value}</p>
                </div>
                {icon ? (
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 ${tones[tone]}`}>
                        {icon}
                    </span>
                ) : null}
            </div>
            {description ? (
                <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p>
            ) : null}
        </>
    );

    if (href) {
        return (
            <Link
                href={href}
                className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 dark:focus-visible:ring-offset-slate-950"
            >
                {content}
            </Link>
        );
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {content}
        </div>
    );
}

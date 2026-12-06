import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    compact?: boolean;
}

export default function EmptyState({ title, description, icon, action, compact = false }: EmptyStateProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center text-center ${compact ? 'px-5 py-10' : 'px-6 py-16'}`}
        >
            {icon ? (
                <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                    {icon}
                </span>
            ) : null}
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
            {description ? (
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
            ) : null}
            {action ? <div className="mt-5">{action}</div> : null}
        </div>
    );
}

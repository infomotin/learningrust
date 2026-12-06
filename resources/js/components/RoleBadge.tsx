interface RoleBadgeProps {
    role?: string | null;
    className?: string;
}

const roleStyles: Record<string, string> = {
    admin: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300',
    'super-admin':
        'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-900/70 dark:bg-fuchsia-950/60 dark:text-fuchsia-300',
    editor: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/70 dark:bg-violet-950/60 dark:text-violet-300',
    instructor:
        'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/70 dark:bg-violet-950/60 dark:text-violet-300',
    manager:
        'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300',
    learner: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/60 dark:text-sky-300',
    member: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/60 dark:text-sky-300',
    viewer: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
};

export default function RoleBadge({ role, className = '' }: RoleBadgeProps) {
    if (!role) {
        return (
            <span
                className={`inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${className}`}
            >
                No role
            </span>
        );
    }

    const normalized = role.toLowerCase().replaceAll('_', '-');
    const style = roleStyles[normalized] ?? roleStyles.viewer;

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${style} ${className}`}
        >
            {normalized.replaceAll('-', ' ')}
        </span>
    );
}

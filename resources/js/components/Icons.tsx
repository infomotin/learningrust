import type { SVGProps } from 'react';

export type IconName =
    | 'activity'
    | 'arrow-left'
    | 'arrow-right'
    | 'book'
    | 'building'
    | 'calendar'
    | 'check'
    | 'chevron-down'
    | 'clock'
    | 'dashboard'
    | 'edit'
    | 'eye'
    | 'filter'
    | 'info'
    | 'layers'
    | 'logout'
    | 'menu'
    | 'plus'
    | 'points'
    | 'play'
    | 'roles'
    | 'search'
    | 'sparkles'
    | 'trash'
    | 'user'
    | 'users'
    | 'workflow'
    | 'x';

interface IconProps extends SVGProps<SVGSVGElement> {
    name: IconName;
}

export default function Icon({ name, className = 'size-5', ...props }: IconProps) {
    const paths: Record<IconName, React.ReactNode> = {
        activity: (
            <>
                <path d="M3 12h4l2.2-6 4.1 12 2.2-6H21" />
            </>
        ),
        'arrow-left': (
            <>
                <path d="m15 18-6-6 6-6" />
                <path d="M9 12h12" />
            </>
        ),
        'arrow-right': (
            <>
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
            </>
        ),
        book: (
            <>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
            </>
        ),
        building: (
            <>
                <path d="M3 21h18" />
                <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17" />
                <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1" />
            </>
        ),
        calendar: (
            <>
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
            </>
        ),
        check: <path d="m5 12 4 4L19 6" />,
        'chevron-down': <path d="m6 9 6 6 6-6" />,
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        dashboard: (
            <>
                <rect width="7" height="9" x="3" y="3" rx="1" />
                <rect width="7" height="5" x="14" y="3" rx="1" />
                <rect width="7" height="9" x="14" y="12" rx="1" />
                <rect width="7" height="5" x="3" y="16" rx="1" />
            </>
        ),
        edit: (
            <>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </>
        ),
        eye: (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ),
        filter: <path d="M4 5h16M7 12h10M10 19h4" />,
        info: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
            </>
        ),
        layers: (
            <>
                <path d="m12 2 9 5-9 5-9-5 9-5Z" />
                <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
            </>
        ),
        logout: (
            <>
                <path d="M10 17l5-5-5-5M15 12H3" />
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            </>
        ),
        menu: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        points: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
        play: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m10 8 6 4-6 4Z" />
            </>
        ),
        roles: (
            <>
                <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        sparkles: (
            <>
                <path d="m12 3-1.1 3.4A3 3 0 0 1 9 8.5L5.5 9.5 9 10.5a3 3 0 0 1 1.9 2.1L12 16l1.1-3.4a3 3 0 0 1 1.9-2.1l3.5-1L15 8.5a3 3 0 0 1-1.9-2.1L12 3Z" />
                <path d="m5 3-.4 1.2A2 2 0 0 1 3.2 5.6L2 6l1.2.4a2 2 0 0 1 1.4 1.4L5 9l.4-1.2a2 2 0 0 1 1.4-1.4L8 6l-1.2-.4a2 2 0 0 1-1.4-1.4L5 3ZM19 16l-.5 1.5a2 2 0 0 1-1 1L16 19l1.5.5a2 2 0 0 1 1 1L19 22l.5-1.5a2 2 0 0 1 1-1L22 19l-1.5-.5a2 2 0 0 1-1-1L19 16Z" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5" />
            </>
        ),
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
            </>
        ),
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
            </>
        ),
        workflow: (
            <>
                <rect width="6" height="6" x="3" y="3" rx="1" />
                <rect width="6" height="6" x="15" y="15" rx="1" />
                <path d="M6 9v3a3 3 0 0 0 3 3h6M15 6h3a3 3 0 0 1 3 3v2" />
            </>
        ),
        x: (
            <>
                <path d="M18 6 6 18M6 6l12 12" />
            </>
        ),
    };

    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            {paths[name]}
        </svg>
    );
}

import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '@/types';

interface PermissionGateProps {
    children: ReactNode;
    fallback?: ReactNode;
    mode?: 'any' | 'all';
    permission?: string | string[];
    permissions?: readonly string[];
}

function permissionMatches(required: string, granted: string): boolean {
    if (granted === '*' || granted === required) return true;

    if (granted.endsWith('.*')) {
        return required.startsWith(granted.slice(0, -1));
    }

    return false;
}

export default function PermissionGate({
    children,
    fallback = null,
    mode = 'any',
    permission,
    permissions: permissionProp,
}: PermissionGateProps) {
    const page = usePage<SharedProps>();
    const grantedPermissions = permissionProp ?? page.props.auth?.permissions ?? [];
    const requiredPermissions = permission
        ? Array.isArray(permission)
            ? permission
            : [permission]
        : [];

    if (requiredPermissions.length === 0) {
        return <>{children}</>;
    }

    const matches = requiredPermissions.map((required) =>
        grantedPermissions.some((granted) => permissionMatches(required, granted)),
    );
    const allowed = mode === 'all' ? matches.every(Boolean) : matches.some(Boolean);

    return <>{allowed ? children : fallback}</>;
}

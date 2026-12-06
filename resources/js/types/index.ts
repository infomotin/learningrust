export interface Tenant {
    id: number;
    name: string;
    slug: string;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
    tenant_id: number | null;
    tenant_name: string | null;
}

export interface AuthProps {
    user: AuthUser | null;
    tenant: Tenant | null;
    availableTenants: Tenant[];
    permissions: string[];
}

export interface FlashProps {
    success?: string | null;
    error?: string | null;
}

export interface SharedProps {
    [key: string]: unknown;
    auth?: AuthProps;
    flash?: FlashProps;
    appName?: string;
}

export interface DashboardStats {
    totalItems: number;
    myItems: number;
    completedItems: number;
    teamMembers: number;
}

export interface RecentLearningItem {
    id: number;
    title: string;
    status: string;
    points: number;
    owner_name: string;
    updated_at: string;
    tenant_name: string | null;
}

export interface RolePermissions {
    name: string;
    permissions: string[];
}

export interface QueueDemo {
    queued: number;
    status: string;
    pending?: number;
    delayed?: number;
    reserved?: number;
}

export interface WorkflowDemo {
    run_id: string;
    status: string;
    step: string;
    queued?: number;
}

export interface LearningItem {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    status: string;
    points: number;
    completed_at: string | null;
    owner_name: string;
    tenant_name: string | null;
    updated_at: string;
    created_at?: string;
}

export interface LearningItemPermissions {
    create: boolean;
    update: boolean;
    delete: boolean;
}

export interface LearningItemFilters {
    search: string;
    status: string;
}

export interface PaginationLink {
    url: string;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    from: number | null;
    last_page: number;
    per_page: number;
    to: number | null;
    total: number;
    links?: PaginationLink[];
}

export interface Role {
    name: string;
    description: string;
    permissions: string[];
}

export interface InertiaError {
    status: number;
    message: string;
}

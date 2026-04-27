// ============================================================
// TalentOS CRM — TypeScript Types
// ============================================================

export type CrmRole = 'ADMIN_CRM';

export type B2BStatus = 'Active' | 'Suspended' | 'Expired';
export type B2CStatus = 'Active' | 'Inactive' | 'Banned';
export type ServicePackage = 'Starter' | 'Pro' | 'Enterprise';
export type PaymentStatus = 'Pending' | 'Completed' | 'Refunded' | 'Failed';
export type PaymentMethod = 'Bank' | 'Card' | 'Momo' | 'ZaloPay' | 'Other';
export type EntityType = 'B2B' | 'B2C' | 'SYSTEM';

// ─────────────────────────────────────────────
// B2B
// ─────────────────────────────────────────────
export interface CrmB2BAccount {
    id: string;
    company_name: string;
    account_id: string; // VD: TOS-B2B-001
    status: B2BStatus;
    industry: string | null;
    website: string | null;
    address: string | null;
    tax_code: string | null;

    // Gói dịch vụ
    service_package: ServicePackage;
    subscription_start: string | null;
    subscription_end: string | null;
    features_enabled: Record<string, boolean>;

    // Tài nguyên
    storage_quota_gb: number;
    storage_used_gb: number;
    ai_quota_tokens: number;
    ai_used_tokens: number;

    // Tài chính
    budget_allocated: number;
    remaining_balance: number;

    created_at: string;
    updated_at: string;
    created_by: string | null;

    // Joined
    admins?: CrmB2BAdmin[];
}

export interface CrmB2BAdmin {
    id: string;
    account_id: string;
    full_name: string | null;
    email: string;
    phone: string | null;
    role: string;
    created_at: string;
}

// ─────────────────────────────────────────────
// B2C
// ─────────────────────────────────────────────
export interface CrmB2CUser {
    // From candidate_profiles
    id: string;
    full_name: string | null;
    email: string;
    phone: string | null;
    created_at: string;

    // From crm_b2c_extra (joined)
    status: B2CStatus;
    current_package: 'Free' | 'Pro';
    package_expires: string | null;
    wallet_balance: number;

    // Computed
    cv_count?: number;
}

export interface CrmB2CExtra {
    id: string;
    candidate_id: string;
    wallet_balance: number;
    current_package: 'Free' | 'Pro';
    package_expires: string | null;
    status: B2CStatus;
    created_at: string;
    updated_at: string;
}

// ─────────────────────────────────────────────
// Payments
// ─────────────────────────────────────────────
export interface CrmPayment {
    id: string;
    entity_type: 'B2B' | 'B2C';
    entity_id: string;
    amount: number;
    currency: string;
    method: PaymentMethod | null;
    status: PaymentStatus;
    description: string | null;
    payment_date: string;
    created_by: string | null;
}

// ─────────────────────────────────────────────
// Activity Log
// ─────────────────────────────────────────────
export interface CrmActivityLog {
    id: string;
    entity_type: EntityType;
    entity_id: string | null;
    action: string;
    details: Record<string, any>;
    performed_by: string | null;
    performed_by_name?: string; // Joined from profiles
    created_at: string;
}

// ─────────────────────────────────────────────
// Notes
// ─────────────────────────────────────────────
export interface CrmNote {
    id: string;
    entity_type: 'B2B' | 'B2C';
    entity_id: string;
    content: string;
    created_by: string | null;
    created_by_name?: string; // Joined
    created_at: string;
    updated_at: string;
}

// ─────────────────────────────────────────────
// Notifications
// ─────────────────────────────────────────────
export type NotificationType =
    | 'quota_exceeded'
    | 'payment_due'
    | 'subscription_expired'
    | 'subscription_expiring'
    | 'new_signup';

export interface CrmNotification {
    id: string;
    type: NotificationType;
    entity_type: EntityType | null;
    entity_id: string | null;
    title: string;
    message: string | null;
    is_read: boolean;
    created_at: string;
}

// ─────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────
export interface CrmDashboardStats {
    total_b2b: number;
    total_b2c: number;
    active_subscriptions: number;
    revenue_this_month: number;
    ai_tokens_consumed: number;
    b2b_by_package: { package: ServicePackage; count: number }[];
    monthly_revenue: { month: string; revenue: number; b2b: number; b2c: number }[];
    expiring_soon: CrmB2BAccount[]; // Hết hạn trong 30 ngày
    recent_b2c: CrmB2CUser[];
    unread_notifications: number;
}

// ─────────────────────────────────────────────
// List / API Pagination
// ─────────────────────────────────────────────
export interface CrmListResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}

export interface B2BListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: B2BStatus | 'All';
    package?: ServicePackage | 'All';
    orderBy?: string;
    orderDir?: 'asc' | 'desc';
}

export interface B2CListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: B2CStatus | 'All';
    package?: 'Free' | 'Pro' | 'All';
}

// ─────────────────────────────────────────────
// Admin Role Management
// ─────────────────────────────────────────────
export interface CrmAdminUser {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    created_at: string;
    last_sign_in_at: string | null;
}

// ─────────────────────────────────────────────
// Feature Config for B2B
// ─────────────────────────────────────────────
export interface TalentOSFeature {
    key: string;
    label: string;
    description: string;
    category: 'Core' | 'AI' | 'Advanced';
    availableIn: ServicePackage[];
}

export const TALENTOS_FEATURES: TalentOSFeature[] = [
    // Core
    { key: 'ats', label: 'Hệ thống ATS', description: 'Quản lý tuyển dụng, pipeline ứng viên', category: 'Core', availableIn: ['Starter', 'Pro', 'Enterprise'] },
    { key: 'job_posting', label: 'Đăng tin tuyển dụng', description: 'Tạo và quản lý tin tuyển dụng', category: 'Core', availableIn: ['Starter', 'Pro', 'Enterprise'] },
    { key: 'career_page', label: 'Trang tuyển dụng', description: 'Career page riêng cho doanh nghiệp', category: 'Core', availableIn: ['Starter', 'Pro', 'Enterprise'] },
    { key: 'email_templates', label: 'Email Templates', description: 'Mẫu email tự động cho ứng viên', category: 'Core', availableIn: ['Starter', 'Pro', 'Enterprise'] },
    // AI
    { key: 'ai_cv_scorer', label: 'AI CV Scorer', description: 'Chấm điểm và phân tích CV tự động', category: 'AI', availableIn: ['Pro', 'Enterprise'] },
    { key: 'ai_interview', label: 'AI Interview', description: 'Phỏng vấn AI tự động qua video', category: 'AI', availableIn: ['Pro', 'Enterprise'] },
    { key: 'ai_chat', label: 'AI Chat Assistant', description: 'Trợ lý AI cho recruiter', category: 'AI', availableIn: ['Pro', 'Enterprise'] },
    // Advanced
    { key: 'test_center', label: 'Test Center', description: 'Bài kiểm tra trực tuyến cho ứng viên', category: 'Advanced', availableIn: ['Pro', 'Enterprise'] },
    { key: 'workforce_planning', label: 'Workforce Planning', description: 'Lập kế hoạch nhân sự theo headcount', category: 'Advanced', availableIn: ['Enterprise'] },
    { key: 'onboarding', label: 'Onboarding Module', description: 'Quy trình onboarding nhân viên mới', category: 'Advanced', availableIn: ['Enterprise'] },
    { key: 'social_recruiting', label: 'Social Recruiting', description: 'Kết nối Facebook, Zalo, LinkedIn', category: 'Advanced', availableIn: ['Enterprise'] },
    { key: 'analytics', label: 'Advanced Analytics', description: 'Báo cáo phân tích sâu', category: 'Advanced', availableIn: ['Enterprise'] },
];

import { type ServicePackage, type B2BStatus, type B2CStatus, type PaymentStatus } from './types';

// ─────────────────────────────────────────────
// Số & Tiền tệ
// ─────────────────────────────────────────────
export function formatVND(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
    }).format(amount);
}

export function formatNumber(n: number): string {
    return new Intl.NumberFormat('vi-VN').format(n);
}

export function formatTokens(tokens: number): string {
    if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
    if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(0)}K`;
    return tokens.toString();
}

export function formatBytes(gb: number): string {
    if (gb >= 1024) return `${(gb / 1024).toFixed(1)} TB`;
    return `${gb.toFixed(1)} GB`;
}

// ─────────────────────────────────────────────
// Date & Time
// ─────────────────────────────────────────────
export function formatDate(dateStr: string | null | undefined, opts?: Intl.DateTimeFormatOptions): string {
    if (!dateStr) return '—';
    return new Intl.DateTimeFormat('vi-VN', opts ?? { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dateStr));
}

export function formatDateTime(dateStr: string | null | undefined): string {
    if (!dateStr) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    }).format(new Date(dateStr));
}

export function daysUntil(dateStr: string | null | undefined): number | null {
    if (!dateStr) return null;
    const diff = new Date(dateStr).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} giờ trước`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days} ngày trước`;
    return formatDate(dateStr);
}

// ─────────────────────────────────────────────
// Status & Package helpers
// ─────────────────────────────────────────────
export const B2B_STATUS_CONFIG: Record<B2BStatus, { label: string; color: string; bg: string }> = {
    Active: { label: 'Hoạt động', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
    Suspended: { label: 'Tạm khóa', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
    Expired: { label: 'Hết hạn', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export const B2C_STATUS_CONFIG: Record<B2CStatus, { label: string; color: string; bg: string }> = {
    Active: { label: 'Hoạt động', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
    Inactive: { label: 'Không hoạt động', color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200' },
    Banned: { label: 'Bị khóa', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export const PACKAGE_CONFIG: Record<ServicePackage, { label: string; color: string; bg: string; price: number }> = {
    Starter: { label: 'Starter', color: 'text-slate-600', bg: 'bg-slate-100 border-slate-200', price: 3_000_000 },
    Pro: { label: 'Pro', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', price: 12_000_000 },
    Enterprise: { label: 'Enterprise', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', price: 30_000_000 },
};

export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, { label: string; color: string; bg: string }> = {
    Completed: { label: 'Thành công', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
    Pending: { label: 'Chờ xử lý', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
    Refunded: { label: 'Hoàn tiền', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
    Failed: { label: 'Thất bại', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

// ─────────────────────────────────────────────
// Quota % helper
// ─────────────────────────────────────────────
export function quotaPercent(used: number, total: number): number {
    if (total <= 0) return 0;
    return Math.min(100, Math.round((used / total) * 100));
}

export function quotaColor(percent: number): string {
    if (percent >= 90) return 'bg-red-500';
    if (percent >= 70) return 'bg-amber-500';
    return 'bg-blue-500';
}

// ─────────────────────────────────────────────
// Account ID generator
// ─────────────────────────────────────────────
export function generateAccountId(index: number): string {
    return `TOS-B2B-${String(index).padStart(3, '0')}`;
}

// ─────────────────────────────────────────────
// CSV Export helper (runs in browser)
// ─────────────────────────────────────────────
export function exportToCSV(data: Record<string, any>[], filename: string): void {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const rows = data.map(row =>
        headers.map(h => {
            const val = row[h] ?? '';
            const str = String(val).replace(/"/g, '""');
            return `"${str}"`;
        }).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

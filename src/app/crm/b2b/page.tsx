'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import {
    Building2, Plus, Search, Filter, Download,
    ChevronLeft, ChevronRight, ArrowUpDown, Eye, ExternalLink
} from 'lucide-react';
import type { CrmB2BAccount, B2BStatus, ServicePackage } from '@/lib/crm/types';
import { formatVND, formatDate, daysUntil, quotaPercent, B2B_STATUS_CONFIG, PACKAGE_CONFIG, exportToCSV } from '@/lib/crm/utils';

const STATUS_OPTS: (B2BStatus | 'All')[] = ['All', 'Active', 'Suspended', 'Expired'];
const PACKAGE_OPTS: (ServicePackage | 'All')[] = ['All', 'Starter', 'Pro', 'Enterprise'];

function StatusBadge({ status }: { status: B2BStatus }) {
    const cfg = B2B_STATUS_CONFIG[status];
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status === 'Active' ? 'bg-emerald-500' : status === 'Suspended' ? 'bg-amber-500' : 'bg-red-500'}`} />
            {cfg.label}
        </span>
    );
}

function PackageBadge({ pkg }: { pkg: ServicePackage }) {
    const cfg = PACKAGE_CONFIG[pkg];
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
            {cfg.label}
        </span>
    );
}

function MiniQuotaBar({ used, total }: { used: number; total: number }) {
    const pct = quotaPercent(used, total);
    const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-blue-500';
    return (
        <div className="w-20">
            <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>{pct}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

export default function B2BListPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [accounts, setAccounts] = useState<CrmB2BAccount[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [status, setStatus] = useState<B2BStatus | 'All'>('All');
    const [pkg, setPkg] = useState<ServicePackage | 'All'>('All');

    const LIMIT = 20;
    const totalPages = Math.ceil(total / LIMIT);

    const fetchData = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams({
            page: String(page),
            limit: String(LIMIT),
            ...(search && { search }),
            ...(status !== 'All' && { status }),
            ...(pkg !== 'All' && { package: pkg }),
        });
        const res = await fetch(`/api/crm/b2b?${params}`);
        if (res.ok) {
            const json = await res.json();
            setAccounts(json.data);
            setTotal(json.total);
        }
        setLoading(false);
    }, [page, search, status, pkg]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        fetchData();
    };

    const handleExport = () => {
        const rows = accounts.map(a => ({
            'Account ID': a.account_id,
            'Công ty': a.company_name,
            'Gói': a.service_package,
            'Trạng thái': a.status,
            'Ngày bắt đầu': formatDate(a.subscription_start),
            'Ngày hết hạn': formatDate(a.subscription_end),
            'AI đã dùng': a.ai_used_tokens,
            'Ngân sách': a.budget_allocated,
            'Số dư': a.remaining_balance,
        }));
        exportToCSV(rows, `b2b-accounts-${new Date().toISOString().slice(0, 10)}.csv`);
    };

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="B2B Customers" />

            <main className="flex-1 p-6 space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Khách hàng B2B</h2>
                        <p className="text-sm text-slate-500 mt-0.5">{total} tài khoản doanh nghiệp</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            Xuất CSV
                        </button>
                        <Link
                            href="/crm/b2b/new"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors shadow-sm"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm B2B
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search */}
                        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-48">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Tìm theo tên, Account ID..."
                                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                                />
                            </div>
                        </form>

                        {/* Status filter */}
                        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                            {STATUS_OPTS.map(s => (
                                <button
                                    key={s}
                                    onClick={() => { setStatus(s); setPage(1); }}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${status === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {s === 'All' ? 'Tất cả' : B2B_STATUS_CONFIG[s]?.label || s}
                                </button>
                            ))}
                        </div>

                        {/* Package filter */}
                        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                            {PACKAGE_OPTS.map(p => (
                                <button
                                    key={p}
                                    onClick={() => { setPkg(p); setPage(1); }}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${pkg === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {p === 'All' ? 'Mọi gói' : p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Công ty</th>
                                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Gói</th>
                                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Trạng thái</th>
                                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Hết hạn</th>
                                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">AI Usage</th>
                                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Số dư</th>
                                    <th className="px-4 py-3.5" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    Array.from({ length: 6 }).map((_, i) => (
                                        <tr key={i}>
                                            {Array.from({ length: 7 }).map((_, j) => (
                                                <td key={j} className="px-5 py-4">
                                                    <div className="h-4 bg-slate-100 rounded animate-pulse" />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : accounts.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-16 text-center text-slate-400">
                                            <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                            Không tìm thấy tài khoản B2B
                                        </td>
                                    </tr>
                                ) : (
                                    accounts.map(acc => {
                                        const days = daysUntil(acc.subscription_end);
                                        const isExpiringSoon = days !== null && days <= 30 && acc.status === 'Active';
                                        return (
                                            <tr key={acc.id} className="hover:bg-slate-50/60 transition-colors">
                                                <td className="px-5 py-4">
                                                    <div>
                                                        <p className="font-semibold text-slate-900">{acc.company_name}</p>
                                                        <p className="text-xs text-slate-400 mt-0.5 font-mono">{acc.account_id}</p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <PackageBadge pkg={acc.service_package} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <StatusBadge status={acc.status} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    {acc.subscription_end ? (
                                                        <div>
                                                            <p className={`text-sm font-medium ${isExpiringSoon ? 'text-amber-600' : 'text-slate-700'}`}>
                                                                {formatDate(acc.subscription_end)}
                                                            </p>
                                                            {days !== null && (
                                                                <p className={`text-xs mt-0.5 ${isExpiringSoon ? 'text-amber-500' : 'text-slate-400'}`}>
                                                                    {days > 0 ? `còn ${days} ngày` : `đã hết hạn ${Math.abs(days)} ngày`}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ) : <span className="text-slate-400">—</span>}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <MiniQuotaBar used={acc.ai_used_tokens} total={acc.ai_quota_tokens} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className={`text-sm font-semibold ${acc.remaining_balance < 0 ? 'text-red-600' : 'text-slate-700'}`}>
                                                        {formatVND(acc.remaining_balance)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Link
                                                        href={`/crm/b2b/${acc.id}`}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        Xem
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
                            <p className="text-sm text-slate-500">
                                Hiển thị {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, total)} / {total} kết quả
                            </p>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <span className="px-3 py-1 text-sm font-medium text-slate-700">
                                    {page} / {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

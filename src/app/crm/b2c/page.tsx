'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import { Users, Search, ChevronLeft, ChevronRight, Eye, Download } from 'lucide-react';
import type { CrmB2CUser } from '@/lib/crm/types';
import { formatVND, formatDate, B2C_STATUS_CONFIG, exportToCSV } from '@/lib/crm/utils';

type B2CStatus = 'All' | 'Active' | 'Inactive' | 'Banned';
type PkgFilter = 'All' | 'Free' | 'Pro';

export default function B2CListPage() {
    const searchParams = useSearchParams();
    const [users, setUsers] = useState<CrmB2CUser[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [status, setStatus] = useState<B2CStatus>('All');
    const [pkg, setPkg] = useState<PkgFilter>('All');
    const LIMIT = 20;
    const totalPages = Math.ceil(total / LIMIT);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: String(page), limit: String(LIMIT),
                ...(search && { search }),
                ...(status !== 'All' && { status }),
                ...(pkg !== 'All' && { package: pkg }),
            });
            const res = await fetch(`/api/crm/b2c?${params}`);
            const json = await res.json();
            
            if (res.ok) {
                setUsers(json.data);
                setTotal(json.total);
            } else {
                setError(json.error || 'Failed to fetch B2C users');
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred');
        }
        setLoading(false);
    }, [page, search, status, pkg]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleExport = () => {
        const rows = users.map(u => ({
            'Họ tên': u.full_name || '',
            'Email': u.email,
            'Điện thoại': u.phone || '',
            'Gói': u.current_package,
            'Trạng thái': u.status,
            'Ví': u.wallet_balance,
            'Ngày tham gia': formatDate(u.created_at),
        }));
        exportToCSV(rows, `b2c-users-${new Date().toISOString().slice(0, 10)}.csv`);
    };

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="B2C Users" />
            <main className="flex-1 p-6 space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Người dùng B2C</h2>
                        <p className="text-sm text-slate-500 mt-0.5">{total} tài khoản cá nhân</p>
                    </div>
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                        <Download className="w-4 h-4" /> Xuất CSV
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3">
                    <div className="flex-1 min-w-48 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(1); }}
                            placeholder="Tìm theo tên, email, SĐT..."
                            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400 transition-all"
                        />
                    </div>
                    {/* Status filter */}
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                        {(['All', 'Active', 'Inactive', 'Banned'] as B2CStatus[]).map(s => (
                            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${status === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                {s === 'All' ? 'Tất cả' : B2C_STATUS_CONFIG[s as keyof typeof B2C_STATUS_CONFIG]?.label || s}
                            </button>
                        ))}
                    </div>
                    {/* Package filter */}
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                        {(['All', 'Free', 'Pro'] as PkgFilter[]).map(p => (
                            <button key={p} onClick={() => { setPkg(p); setPage(1); }}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${pkg === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                {p === 'All' ? 'Mọi gói' : p}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-700">
                        <span className="material-symbols-outlined text-red-500">error</span>
                        <div className="text-sm font-medium">{error}</div>
                        <button onClick={fetchData} className="ml-auto text-xs font-bold underline">Thử lại</button>
                    </div>
                )}

                {/* Table */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    {['Người dùng', 'Gói', 'Trạng thái', 'Ví (VNĐ)', 'Ngày tham gia', ''].map(h => (
                                        <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    Array.from({ length: 6 }).map((_, i) => (
                                        <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                                            <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse" /></td>
                                        ))}</tr>
                                    ))
                                ) : users.length === 0 ? (
                                    <tr><td colSpan={6} className="py-16 text-center text-slate-400">
                                        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                        Không tìm thấy người dùng B2C
                                    </td></tr>
                                ) : users.map(user => {
                                    const sCfg = B2C_STATUS_CONFIG[user.status as keyof typeof B2C_STATUS_CONFIG];
                                    return (
                                        <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {(user.full_name || user.email).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-900">{user.full_name || '—'}</p>
                                                        <p className="text-xs text-slate-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${user.current_package === 'Pro' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                                                    {user.current_package}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {sCfg ? (
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${sCfg.bg} ${sCfg.color}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${user.status === 'Active' ? 'bg-emerald-500' : user.status === 'Banned' ? 'bg-red-500' : 'bg-gray-400'}`} />
                                                        {sCfg.label}
                                                    </span>
                                                ) : <span className="text-slate-400 text-xs">{user.status}</span>}
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-slate-700">
                                                {formatVND(user.wallet_balance)}
                                            </td>
                                            <td className="px-5 py-4 text-slate-500">{formatDate(user.created_at)}</td>
                                            <td className="px-5 py-4">
                                                <Link href={`/crm/b2c/${user.id}`}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                                                    <Eye className="w-3.5 h-3.5" /> Xem
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
                            <p className="text-sm text-slate-500">
                                {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, total)} / {total}
                            </p>
                            <div className="flex gap-1 items-center">
                                <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 transition-colors">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <span className="px-3 text-sm font-medium text-slate-700">{page}/{totalPages}</span>
                                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}
                                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 transition-colors">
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

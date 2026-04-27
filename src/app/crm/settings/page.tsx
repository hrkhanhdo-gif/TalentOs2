'use client';

import { useState, useEffect } from 'react';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import { Shield, UserPlus, Trash2, Search, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { formatDate, formatDateTime } from '@/lib/crm/utils';
import type { CrmAdminUser } from '@/lib/crm/types';
import { FeatureReadinessMatrix } from '@/components/crm/FeatureReadinessMatrix';

export default function SettingsPage() {
    const [admins, setAdmins] = useState<CrmAdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchEmail, setSearchEmail] = useState('');
    const [searchResult, setSearchResult] = useState<any>(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [grantLoading, setGrantLoading] = useState(false);
    const [revokeLoading, setRevokeLoading] = useState<string>('');
    const [toast, setToast] = useState('');

    const fetchAdmins = async () => {
        setLoading(true);
        const res = await fetch('/api/crm/admin/roles');
        if (res.ok) setAdmins(await res.json());
        setLoading(false);
    };

    useEffect(() => { fetchAdmins(); }, []);

    const showToast = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const handleSearch = async () => {
        if (!searchEmail.trim()) return;
        setSearchLoading(true);
        setSearchError('');
        setSearchResult(null);

        const res = await fetch('/api/crm/admin/roles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: searchEmail }),
        });
        const data = await res.json();
        if (!res.ok) setSearchError(data.error);
        else setSearchResult(data);
        setSearchLoading(false);
    };

    const handleGrant = async (userId: string) => {
        setGrantLoading(true);
        const res = await fetch('/api/crm/admin/roles', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId }),
        });
        if (res.ok) {
            showToast('✅ Đã cấp quyền ADMIN_CRM thành công');
            setSearchResult(null);
            setSearchEmail('');
            await fetchAdmins();
        } else {
            showToast('❌ Lỗi khi cấp quyền');
        }
        setGrantLoading(false);
    };

    const handleRevoke = async (userId: string, email: string) => {
        if (!confirm(`Xác nhận thu hồi quyền ADMIN_CRM của ${email}?`)) return;
        setRevokeLoading(userId);
        const res = await fetch(`/api/crm/admin/roles?userId=${userId}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('✅ Đã thu hồi quyền thành công');
            await fetchAdmins();
        } else {
            showToast('❌ Lỗi khi thu hồi quyền');
        }
        setRevokeLoading('');
    };

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="Settings" />

            {/* Toast */}
            {toast && (
                <div className="fixed top-16 right-6 z-50 px-5 py-3 bg-slate-800 text-white text-sm font-medium rounded-xl shadow-xl animate-fade-in">
                    {toast}
                </div>
            )}

            <main className="flex-1 p-6 max-w-3xl space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Cài đặt CRM</h2>
                    <p className="text-sm text-slate-500 mt-0.5">Quản lý quyền truy cập và cấu hình hệ thống</p>
                </div>

                {/* Admin Role Management */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-blue-600" />
                            <h3 className="font-semibold text-slate-900">Quản lý quyền ADMIN_CRM</h3>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            Chỉ những tài khoản có role <span className="font-mono text-blue-600">ADMIN_CRM</span> mới được truy cập hệ thống CRM này.
                        </p>
                    </div>

                    {/* Grant new admin */}
                    <div className="px-6 py-5 border-b border-slate-100">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Cấp quyền cho Admin mới</h4>
                        <div className="flex gap-3">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    value={searchEmail}
                                    onChange={e => setSearchEmail(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                    placeholder="Nhập email người dùng..."
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                                />
                            </div>
                            <button
                                onClick={handleSearch}
                                disabled={searchLoading || !searchEmail.trim()}
                                id="crm-search-user-btn"
                                className="px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl disabled:opacity-60 transition-colors"
                            >
                                {searchLoading ? (
                                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                ) : 'Tìm kiếm'}
                            </button>
                        </div>

                        {searchError && (
                            <div className="flex items-center gap-2 mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {searchError}
                            </div>
                        )}

                        {searchResult && (
                            <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-slate-800">{searchResult.full_name || '(Không có tên)'}</p>
                                        <p className="text-sm text-slate-500">{searchResult.email}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-slate-400">Role hiện tại:</span>
                                            <span className={`text-xs font-mono font-semibold ${searchResult.role === 'ADMIN_CRM' ? 'text-blue-600' : 'text-slate-600'}`}>
                                                {searchResult.role}
                                            </span>
                                        </div>
                                    </div>
                                    {searchResult.role === 'ADMIN_CRM' ? (
                                        <div className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium">
                                            <CheckCircle className="w-4 h-4" />
                                            Đã có quyền
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleGrant(searchResult.id)}
                                            disabled={grantLoading}
                                            id="crm-grant-role-btn"
                                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl disabled:opacity-60 transition-colors"
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            {grantLoading ? 'Đang cấp...' : 'Cấp quyền ADMIN_CRM'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Current admins list */}
                    <div className="px-6 py-5">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-semibold text-slate-700">Danh sách Admin hiện tại ({admins.length})</h4>
                            <button onClick={fetchAdmins} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <RefreshCw className="w-4 h-4" />
                            </button>
                        </div>

                        {loading ? (
                            <div className="space-y-2">
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="h-16 bg-slate-50 rounded-xl animate-pulse" />
                                ))}
                            </div>
                        ) : admins.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 text-sm">
                                Chưa có admin nào. Hãy cấp quyền cho người dùng đầu tiên.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-50">
                                {admins.map(admin => (
                                    <div key={admin.id} className="flex items-center justify-between py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                                {(admin.full_name || admin.email).charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-800">{admin.full_name || '—'}</p>
                                                <p className="text-xs text-slate-500">{admin.email}</p>
                                                <p className="text-xs text-slate-400">
                                                    Đăng nhập lần cuối: {admin.last_sign_in_at ? formatDateTime(admin.last_sign_in_at) : 'Chưa đăng nhập'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                                                ADMIN_CRM
                                            </span>
                                            <button
                                                onClick={() => handleRevoke(admin.id, admin.email!)}
                                                disabled={revokeLoading === admin.id}
                                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all"
                                                title="Thu hồi quyền"
                                            >
                                                {revokeLoading === admin.id ? (
                                                    <div className="w-3 h-3 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* System Info */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="font-semibold text-slate-900 mb-4">Thông tin hệ thống</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        {[
                            { label: 'Tên hệ thống', value: 'TalentOS CRM' },
                            { label: 'Phiên bản', value: 'v1.0.0' },
                            { label: 'Stack', value: 'Next.js 14 + Supabase' },
                            { label: 'Database', value: 'PostgreSQL (Supabase)' },
                        ].map(item => (
                            <div key={item.label}>
                                <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                                <p className="font-medium text-slate-800">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Internal: Feature Readiness Matrix */}
                <div className="pt-6 border-t border-slate-200">
                    <FeatureReadinessMatrix />
                </div>
            </main>
        </div>
    );
}

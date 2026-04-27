'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import {
    ArrowLeft, Building2, CheckCircle2, XCircle,
    AlertTriangle, Clock, Save, Plus, Trash2, Activity,
    Edit3, Sparkles
} from 'lucide-react';
import EditB2BModal from '@/components/crm/b2b/EditB2BModal';
import UpgradePackageModal from '@/components/crm/b2b/UpgradePackageModal';
import type { CrmB2BAccount, CrmPayment, CrmNote, CrmActivityLog } from '@/lib/crm/types';
import { TALENTOS_FEATURES } from '@/lib/crm/types';
import {
    formatVND, formatDate, formatDateTime, formatBytes, formatTokens,
    daysUntil, quotaPercent, quotaColor, timeAgo,
    B2B_STATUS_CONFIG, PACKAGE_CONFIG, PAYMENT_STATUS_CONFIG
} from '@/lib/crm/utils';

type Tab = 'overview' | 'users' | 'subscription' | 'resources' | 'finance' | 'notes' | 'activity';

function QuotaBar({ label, used, total, unit }: { label: string; used: number; total: number; unit: string }) {
    const pct = quotaPercent(used, total);
    const color = quotaColor(pct);
    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-700">{label}</span>
                <span className="text-sm text-slate-500">{unit === 'gb' ? `${formatBytes(used)} / ${formatBytes(total)}` : `${formatTokens(used)} / ${formatTokens(total)}`}</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between mt-1">
                <span className="text-xs text-slate-400">{pct}% đã dùng</span>
                <span className={`text-xs font-medium ${pct >= 90 ? 'text-red-600' : pct >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {pct >= 90 ? '⚠️ Gần đầy' : pct >= 70 ? 'Sắp đầy' : 'Bình thường'}
                </span>
            </div>
        </div>
    );
}

export default function B2BDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [saving, setSaving] = useState(false);
    const [newNote, setNewNote] = useState('');
    const [noteLoading, setNoteLoading] = useState(false);
    const [newPayment, setNewPayment] = useState({ amount: '', method: 'Bank', description: '' });
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
    
    // User Tab State
    const [newUser, setNewUser] = useState({ fullName: '', email: '', role: 'Admin', department: '' });
    const [userLoading, setUserLoading] = useState(false);

    const fetchData = async () => {
        const res = await fetch(`/api/crm/b2b/${id}`);
        if (res.ok) setData(await res.json());
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [id]);

    const handleStatusChange = async (newStatus: string) => {
        setSaving(true);
        await fetch(`/api/crm/b2b/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });
        await fetchData();
        setSaving(false);
    };

    const handleUpdateAccount = async (updatedFields: Partial<CrmB2BAccount>) => {
        await fetch(`/api/crm/b2b/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedFields),
        });
        await fetchData();
    };

    const handleFeatureToggle = async (key: string, enabled: boolean) => {
        const newFeatures = { ...data.features_enabled, [key]: enabled };
        setData((prev: any) => ({ ...prev, features_enabled: newFeatures }));
        await fetch(`/api/crm/b2b/${id}/features`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ features_enabled: newFeatures }),
        });
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;
        setNoteLoading(true);
        await fetch('/api/crm/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entity_type: 'B2B', entity_id: id, content: newNote }),
        });
        setNewNote('');
        await fetchData();
        setNoteLoading(false);
    };

    const handleAddPayment = async () => {
        if (!newPayment.amount) return;
        setPaymentLoading(true);
        await fetch('/api/crm/payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                entity_type: 'B2B',
                entity_id: id,
                amount: parseFloat(newPayment.amount),
                method: newPayment.method,
                description: newPayment.description,
            }),
        });
        setNewPayment({ amount: '', method: 'Bank', description: '' });
        await fetchData();
        setPaymentLoading(false);
    };

    const handleAddUser = async () => {
        if (!newUser.email || !newUser.fullName) return;
        setUserLoading(true);
        const res = await fetch(`/api/crm/b2b/${id}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });
        if (res.ok) {
            setNewUser({ fullName: '', email: '', role: 'Admin', department: '' });
            await fetchData();
            alert("Đã gửi email lời mời thành công!");
        } else {
            const data = await res.json();
            alert(`Lỗi: ${data.error}`);
        }
        setUserLoading(false);
    };
    
    const handleDeleteUser = async (adminId: string, email: string) => {
        if (!confirm(`Xác nhận xoá tài khoản ${email}?`)) return;
        await fetch(`/api/crm/b2b/${id}/users?adminId=${adminId}&email=${email}`, { method: 'DELETE' });
        await fetchData();
    };

    if (loading) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar />
                <div className="flex-1 flex items-center justify-center text-slate-400">Không tìm thấy tài khoản</div>
            </div>
        );
    }

    const statusCfg = B2B_STATUS_CONFIG[data.status as keyof typeof B2B_STATUS_CONFIG];
    const packageCfg = PACKAGE_CONFIG[data.service_package as keyof typeof PACKAGE_CONFIG];
    const days = daysUntil(data.subscription_end);

    const TABS: { key: Tab; label: string }[] = [
        { key: 'overview', label: 'Tổng quan' },
        { key: 'users', label: `Quản lý Users (${data.admins?.length || 0})` },
        { key: 'subscription', label: 'Gói dịch vụ' },
        { key: 'resources', label: 'Tài nguyên' },
        { key: 'finance', label: 'Tài chính' },
        { key: 'notes', label: `Ghi chú (${data.notes?.length || 0})` },
        { key: 'activity', label: `Lịch sử (${data.activity?.length || 0})` },
    ];

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title={data.company_name} />

            <main className="flex-1 p-6 space-y-5">
                {/* Breadcrumb & Header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <Link href="/crm/b2b" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Danh sách B2B
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{data.company_name}</h2>
                                <p className="text-sm text-slate-500 font-mono">{data.account_id}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border ${statusCfg?.bg} ${statusCfg?.color}`}>
                            {statusCfg?.label}
                        </span>
                        {/* Quick status change */}
                        {data.status === 'Active' && (
                            <button
                                onClick={() => handleStatusChange('Suspended')}
                                disabled={saving}
                                className="px-3 py-1.5 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors disabled:opacity-60"
                            >
                                Tạm khóa
                            </button>
                        )}
                        {data.status === 'Suspended' && (
                            <button
                                onClick={() => handleStatusChange('Active')}
                                disabled={saving}
                                className="px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors disabled:opacity-60"
                            >
                                Kích hoạt
                            </button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-slate-200">
                    <nav className="flex gap-1">
                        {TABS.map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                                    activeTab === tab.key
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                <div>
                    {/* ─── OVERVIEW TAB ─── */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {/* Info card */}
                            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-semibold text-slate-700">Thông tin tài khoản</h3>
                                    <button 
                                        onClick={() => setIsEditModalOpen(true)}
                                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                        title="Chỉnh sửa thông tin"
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    {[
                                        { label: 'Tên công ty', value: data.company_name },
                                        { label: 'Account ID', value: data.account_id, mono: true },
                                        { label: 'Ngành', value: data.industry || '—' },
                                        { label: 'Website', value: data.website || '—' },
                                        { label: 'MST', value: data.tax_code || '—', mono: true },
                                        { label: 'Địa chỉ', value: data.address || '—' },
                                        { label: 'Ngày tạo', value: formatDate(data.created_at) },
                                        { label: 'Cập nhật', value: formatDate(data.updated_at) },
                                    ].map(item => (
                                        <div key={item.label}>
                                            <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                                            <p className={`font-medium text-slate-800 ${item.mono ? 'font-mono' : ''}`}>{item.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Admins + Subscription quick info */}
                            <div className="space-y-4">
                                {/* Subscription info */}
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Gói hiện tại</h3>
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border mb-3 ${packageCfg?.bg} ${packageCfg?.color}`}>
                                        {data.service_package}
                                    </span>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Bắt đầu</span>
                                            <span className="font-medium">{formatDate(data.subscription_start)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Hết hạn</span>
                                            <span className={`font-medium ${days !== null && days <= 30 ? 'text-amber-600' : ''}`}>
                                                {formatDate(data.subscription_end)}
                                            </span>
                                        </div>
                                        {days !== null && (
                                            <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg ${days <= 7 ? 'bg-red-50 text-red-600' : days <= 30 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                                {days > 0 ? `còn ${days} ngày` : `đã hết hạn ${Math.abs(days)} ngày trước`}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Admin users */}
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Admin người dùng ({data.admins?.length || 0})</h3>
                                    <div className="space-y-2.5">
                                        {(data.admins || []).length === 0 ? (
                                            <p className="text-sm text-slate-400">Chưa có admin</p>
                                        ) : (
                                            data.admins.map((admin: any) => (
                                                <div key={admin.id} className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {(admin.full_name || admin.email).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-slate-800 truncate">{admin.full_name || admin.email}</p>
                                                        <p className="text-xs text-slate-500 truncate">{admin.email}</p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ─── USERS TAB ─── */}
                    {activeTab === 'users' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Danh sách User */}
                            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                                <h3 className="text-sm font-semibold text-slate-700 mb-5">Tài khoản thuộc doanh nghiệp ({data.admins?.length || 0})</h3>
                                <div className="divide-y divide-slate-100">
                                    {(data.admins || []).length === 0 ? (
                                        <p className="text-sm text-slate-400 py-8 text-center">Chưa có user nào</p>
                                    ) : (
                                        data.admins.map((admin: any) => (
                                            <div key={admin.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-4 gap-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-sm">
                                                        {(admin.full_name || admin.email).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{admin.full_name || admin.email}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">{admin.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border ${admin.role === 'CompanyAdmin' ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                                        {admin.role}
                                                    </span>
                                                    <button onClick={() => handleDeleteUser(admin.id, admin.email)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Xóa User này">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                            
                            {/* Add User Form */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-fit">
                                <h3 className="text-sm font-semibold text-slate-700 mb-5">Thêm tài khoản mới</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Họ tên</label>
                                        <input value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-blue-400 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email *</label>
                                        <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-blue-400 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phân quyền ATS</label>
                                        <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none">
                                            <option value="Admin">Admin (Toàn quyền)</option>
                                            <option value="Manager">Manager (Quản lý)</option>
                                            <option value="Recruiter">Recruiter (Tuyển dụng)</option>
                                            <option value="Viewer">Viewer (Chỉ xem)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phòng ban (Tuỳ chọn)</label>
                                        <input type="text" placeholder="Vd: HR, IT..." value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-blue-400 outline-none" />
                                    </div>
                                    <button disabled={userLoading || !newUser.email || !newUser.fullName} onClick={handleAddUser} className="w-full py-2.5 mt-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                                        {userLoading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
                                        Mời tham gia qua Email
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ─── SUBSCRIPTION TAB ─── */}
                    {activeTab === 'subscription' && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-sm font-semibold text-slate-700">Tính năng đã kích hoạt</h3>
                                    <button 
                                        onClick={() => setIsUpgradeModalOpen(true)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                                    >
                                        <Sparkles className="w-3 h-3 text-amber-400" /> Nâng cấp gói
                                    </button>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${packageCfg?.bg} ${packageCfg?.color}`}>
                                    Gói {data.service_package}
                                </span>
                            </div>
                            {['Core', 'AI', 'Advanced'].map(category => (
                                <div key={category} className="mb-6">
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{category}</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {TALENTOS_FEATURES.filter(f => f.category === category).map(feature => {
                                            const available = feature.availableIn.includes(data.service_package as any);
                                            const enabled = data.features_enabled?.[feature.key] ?? false;
                                            return (
                                                <div key={feature.key} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${enabled ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-slate-50/50'}`}>
                                                    <div className="flex-1 min-w-0 mr-3">
                                                        <p className="text-sm font-medium text-slate-800">{feature.label}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">{feature.description}</p>
                                                        {!available && (
                                                            <span className="text-xs text-amber-600 font-medium">Cần nâng gói</span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => handleFeatureToggle(feature.key, !enabled)}
                                                        disabled={!available || saving}
                                                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ${
                                                            enabled ? 'bg-blue-600 border-blue-600' : 'bg-slate-200 border-slate-200'
                                                        } ${(!available || saving) ? 'opacity-40 cursor-not-allowed' : ''}`}
                                                    >
                                                        <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0'}`} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ─── RESOURCES TAB ─── */}
                    {activeTab === 'resources' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                                <h3 className="text-sm font-semibold text-slate-700">Tài nguyên lưu trữ</h3>
                                <QuotaBar
                                    label="Dung lượng lưu trữ"
                                    used={data.storage_used_gb}
                                    total={data.storage_quota_gb}
                                    unit="gb"
                                />
                            </div>
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                                <h3 className="text-sm font-semibold text-slate-700">AI Quota</h3>
                                <QuotaBar
                                    label="AI Tokens"
                                    used={data.ai_used_tokens}
                                    total={data.ai_quota_tokens}
                                    unit="tokens"
                                />
                            </div>
                            {/* Quota stats */}
                            <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: 'Quota Storage', value: formatBytes(data.storage_quota_gb), color: 'text-blue-600' },
                                    { label: 'Đã dùng Storage', value: formatBytes(data.storage_used_gb), color: 'text-slate-700' },
                                    { label: 'Quota AI Token', value: formatTokens(data.ai_quota_tokens), color: 'text-purple-600' },
                                    { label: 'Đã dùng AI', value: formatTokens(data.ai_used_tokens), color: 'text-slate-700' },
                                ].map(s => (
                                    <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center">
                                        <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                                        <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ─── FINANCE TAB ─── */}
                    {activeTab === 'finance' && (
                        <div className="space-y-4">
                            {/* Summary */}
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { label: 'Ngân sách', value: formatVND(data.budget_allocated), color: 'text-slate-700' },
                                    { label: 'Số dư còn lại', value: formatVND(data.remaining_balance), color: data.remaining_balance < 0 ? 'text-red-600' : 'text-emerald-600' },
                                    { label: 'Đã chi', value: formatVND(data.budget_allocated - data.remaining_balance), color: 'text-blue-600' },
                                ].map(s => (
                                    <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                        <p className="text-xs text-slate-500 mb-2">{s.label}</p>
                                        <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Add payment form */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <h3 className="text-sm font-semibold text-slate-700 mb-4">Thêm thanh toán</h3>
                                <div className="flex gap-3 flex-wrap">
                                    <input
                                        type="number"
                                        placeholder="Số tiền (VNĐ)"
                                        value={newPayment.amount}
                                        onChange={e => setNewPayment(p => ({ ...p, amount: e.target.value }))}
                                        className="flex-1 min-w-32 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400"
                                    />
                                    <select
                                        value={newPayment.method}
                                        onChange={e => setNewPayment(p => ({ ...p, method: e.target.value }))}
                                        className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white"
                                    >
                                        {['Bank', 'Card', 'Momo', 'ZaloPay', 'Other'].map(m => (
                                            <option key={m} value={m}>{m}</option>
                                        ))}
                                    </select>
                                    <input
                                        placeholder="Mô tả..."
                                        value={newPayment.description}
                                        onChange={e => setNewPayment(p => ({ ...p, description: e.target.value }))}
                                        className="flex-1 min-w-48 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400"
                                    />
                                    <button
                                        onClick={handleAddPayment}
                                        disabled={paymentLoading || !newPayment.amount}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg disabled:opacity-60 transition-colors"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Thêm
                                    </button>
                                </div>
                            </div>

                            {/* Payment history */}
                            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-5 py-4 border-b border-slate-100">
                                    <h3 className="text-sm font-semibold text-slate-700">Lịch sử thanh toán</h3>
                                </div>
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100">
                                            <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500">Ngày</th>
                                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Số tiền</th>
                                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Phương thức</th>
                                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Trạng thái</th>
                                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Mô tả</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {(data.payments || []).length === 0 ? (
                                            <tr><td colSpan={5} className="py-8 text-center text-slate-400 text-sm">Chưa có lịch sử thanh toán</td></tr>
                                        ) : (
                                            data.payments.map((p: CrmPayment) => {
                                                const sCfg = PAYMENT_STATUS_CONFIG[p.status];
                                                return (
                                                    <tr key={p.id} className="hover:bg-slate-50/60">
                                                        <td className="px-5 py-3 text-slate-600">{formatDate(p.payment_date)}</td>
                                                        <td className="px-4 py-3 font-semibold text-slate-800">{formatVND(p.amount)}</td>
                                                        <td className="px-4 py-3 text-slate-600">{p.method || '—'}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${sCfg?.bg} ${sCfg?.color}`}>
                                                                {sCfg?.label}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-500 text-xs">{p.description || '—'}</td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ─── NOTES TAB ─── */}
                    {activeTab === 'notes' && (
                        <div className="space-y-4">
                            {/* Add note */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <h3 className="text-sm font-semibold text-slate-700 mb-3">Thêm ghi chú</h3>
                                <textarea
                                    rows={4}
                                    placeholder="Ghi chú nội bộ về tài khoản này..."
                                    value={newNote}
                                    onChange={e => setNewNote(e.target.value)}
                                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                                />
                                <div className="flex justify-end mt-3">
                                    <button
                                        onClick={handleAddNote}
                                        disabled={noteLoading || !newNote.trim()}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl disabled:opacity-60 transition-colors"
                                    >
                                        <Save className="w-4 h-4" />
                                        Lưu ghi chú
                                    </button>
                                </div>
                            </div>

                            {/* Notes list */}
                            <div className="space-y-3">
                                {(data.notes || []).length === 0 ? (
                                    <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-400 shadow-sm">Chưa có ghi chú nào</div>
                                ) : (
                                    data.notes.map((note: CrmNote) => (
                                        <div key={note.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                                            <p className="text-xs text-slate-400 mt-3">{formatDateTime(note.created_at)}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* ─── ACTIVITY TAB ─── */}
                    {activeTab === 'activity' && (
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100">
                                <h3 className="text-sm font-semibold text-slate-700">Lịch sử hoạt động</h3>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {(data.activity || []).length === 0 ? (
                                    <div className="py-12 text-center text-slate-400 text-sm">Chưa có hoạt động nào</div>
                                ) : (
                                    data.activity.map((log: CrmActivityLog) => (
                                        <div key={log.id} className="flex items-start gap-3 px-5 py-4">
                                            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <Activity className="w-3.5 h-3.5 text-slate-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-slate-800">{log.action.replace(/_/g, ' ')}</p>
                                                {log.details && Object.keys(log.details).length > 0 && (
                                                    <p className="text-xs text-slate-500 mt-0.5 font-mono">
                                                        {JSON.stringify(log.details, null, 0).slice(0, 120)}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="text-xs text-slate-400 flex-shrink-0">{timeAgo(log.created_at)}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Modals */}
            <EditB2BModal 
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                account={data}
                onUpdate={handleUpdateAccount}
            />
            <UpgradePackageModal 
                isOpen={isUpgradeModalOpen}
                onClose={() => setIsUpgradeModalOpen(false)}
                account={data}
                onUpdate={handleUpdateAccount}
            />
        </div>
    );
}

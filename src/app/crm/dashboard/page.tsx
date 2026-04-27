'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import {
    Building2, Users, CheckCircle2, TrendingUp,
    Cpu, AlertTriangle, ArrowUpRight, ArrowRight,
    RefreshCw,
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import type { CrmDashboardStats, CrmB2BAccount } from '@/lib/crm/types';
import { formatVND, formatTokens, formatDate, daysUntil, B2B_STATUS_CONFIG, PACKAGE_CONFIG } from '@/lib/crm/utils';

const PACKAGE_COLORS: Record<string, string> = {
    Starter: '#64748b',
    Pro: '#3b82f6',
    Enterprise: '#8b5cf6',
};

const MONTH_LABELS: Record<string, string> = {
    '01': 'Th1', '02': 'Th2', '03': 'Th3', '04': 'Th4',
    '05': 'Th5', '06': 'Th6', '07': 'Th7', '08': 'Th8',
    '09': 'Th9', '10': 'Th10', '11': 'Th11', '12': 'Th12',
};

function MetricCard({
    label, value, icon: Icon, color, sub, href
}: {
    label: string;
    value: string | number;
    icon: React.ElementType;
    color: string;
    sub?: string;
    href?: string;
}) {
    const inner = (
        <div className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow ${href ? 'cursor-pointer' : ''}`}>
            <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5" />
                </div>
                {href && <ArrowUpRight className="w-4 h-4 text-slate-400" />}
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
            {sub && <p className="text-xs text-emerald-600 font-medium mt-2">{sub}</p>}
        </div>
    );
    return href ? <Link href={href}>{inner}</Link> : inner;
}

function StatusBadge({ status }: { status: string }) {
    const cfg = B2B_STATUS_CONFIG[status as keyof typeof B2B_STATUS_CONFIG];
    if (!cfg) return <span className="text-xs text-slate-500">{status}</span>;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}>
            {cfg.label}
        </span>
    );
}

function PackageBadge({ pkg }: { pkg: string }) {
    const cfg = PACKAGE_CONFIG[pkg as keyof typeof PACKAGE_CONFIG];
    if (!cfg) return null;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
            {cfg.label}
        </span>
    );
}

export default function CrmDashboardPage() {
    const [stats, setStats] = useState<CrmDashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = async () => {
        try {
            const res = await fetch('/api/crm/dashboard');
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchStats(); }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    // Format monthly data for chart
    const chartData = stats?.monthly_revenue?.map(m => ({
        name: MONTH_LABELS[m.month.split('-')[1]] || m.month,
        B2B: Math.round(m.b2b / 1_000_000),
        B2C: Math.round(m.b2c / 1_000_000),
        Total: Math.round(m.revenue / 1_000_000),
    })) || [];

    const pieData = stats?.b2b_by_package?.map(p => ({
        name: p.package,
        value: p.count,
        color: PACKAGE_COLORS[p.package] || '#94a3b8',
    })) || [];

    if (loading) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar title="Dashboard" />
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex items-center gap-3 text-slate-500">
                        <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
                        Đang tải dữ liệu...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="Dashboard" />

            <main className="flex-1 p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Tổng quan hệ thống</h2>
                        <p className="text-sm text-slate-500 mt-0.5">Cập nhật theo thời gian thực</p>
                    </div>
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        id="crm-refresh-btn"
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-60"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>

                {/* Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <MetricCard
                        label="Tổng B2B"
                        value={stats?.total_b2b ?? 0}
                        icon={Building2}
                        color="bg-blue-50 text-blue-600"
                        href="/crm/b2b"
                    />
                    <MetricCard
                        label="Tổng B2C"
                        value={stats?.total_b2c ?? 0}
                        icon={Users}
                        color="bg-purple-50 text-purple-600"
                        href="/crm/b2c"
                    />
                    <MetricCard
                        label="Active Subs"
                        value={stats?.active_subscriptions ?? 0}
                        icon={CheckCircle2}
                        color="bg-emerald-50 text-emerald-600"
                    />
                    <MetricCard
                        label="Doanh thu tháng này"
                        value={formatVND(stats?.revenue_this_month ?? 0)}
                        icon={TrendingUp}
                        color="bg-amber-50 text-amber-600"
                    />
                    <MetricCard
                        label="AI Tokens dùng"
                        value={formatTokens(stats?.ai_tokens_consumed ?? 0)}
                        icon={Cpu}
                        color="bg-rose-50 text-rose-600"
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Revenue Line Chart */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900">Doanh thu 6 tháng (triệu VNĐ)</h3>
                                <p className="text-xs text-slate-500 mt-0.5">B2B và B2C theo tháng</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, padding: '8px 12px' }}
                                    labelStyle={{ color: '#94a3b8', fontSize: 11 }}
                                    itemStyle={{ color: '#f8fafc', fontSize: 12 }}
                                    formatter={(v: any) => [`${v}M VNĐ`]}
                                />
                                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                                <Line type="monotone" dataKey="B2B" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                                <Line type="monotone" dataKey="B2C" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Package Distribution Donut */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-slate-900 mb-1">Phân bổ gói B2B</h3>
                        <p className="text-xs text-slate-500 mb-4">Theo số lượng tài khoản</p>
                        {pieData.length > 0 ? (
                            <>
                                <ResponsiveContainer width="100%" height={160}>
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={45}
                                            outerRadius={70}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }}
                                            itemStyle={{ color: '#f8fafc' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="space-y-2 mt-2">
                                    {pieData.map(p => (
                                        <div key={p.name} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                                                <span className="text-slate-600">{p.name}</span>
                                            </div>
                                            <span className="font-semibold text-slate-800">{p.value} công ty</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="h-40 flex items-center justify-center text-slate-400 text-sm">Chưa có dữ liệu</div>
                        )}
                    </div>
                </div>

                {/* Bottom Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Expiring Soon */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                                <h3 className="text-sm font-semibold text-slate-900">B2B sắp hết hạn (30 ngày)</h3>
                            </div>
                            <Link href="/crm/b2b?status=Active" className="text-xs text-blue-600 flex items-center gap-1 hover:text-blue-700">
                                Xem tất cả <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {(stats?.expiring_soon || []).length === 0 ? (
                                <div className="py-8 text-center text-slate-400 text-sm">Không có tài khoản sắp hết hạn 🎉</div>
                            ) : (
                                (stats?.expiring_soon || []).map((acc: CrmB2BAccount) => {
                                    const days = daysUntil(acc.subscription_end);
                                    return (
                                        <Link
                                            key={acc.id}
                                            href={`/crm/b2b/${acc.id}`}
                                            className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors"
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-slate-800">{acc.company_name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <PackageBadge pkg={acc.service_package} />
                                                    <span className="text-xs text-slate-500">{acc.account_id}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={`text-sm font-bold ${days !== null && days <= 7 ? 'text-red-600' : 'text-amber-600'}`}>
                                                    {days !== null ? `${days} ngày` : '—'}
                                                </span>
                                                <p className="text-xs text-slate-400 mt-0.5">{formatDate(acc.subscription_end)}</p>
                                            </div>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Recent B2C */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-purple-500" />
                                <h3 className="text-sm font-semibold text-slate-900">B2C mới đăng ký</h3>
                            </div>
                            <Link href="/crm/b2c" className="text-xs text-blue-600 flex items-center gap-1 hover:text-blue-700">
                                Xem tất cả <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {(stats?.recent_b2c || []).length === 0 ? (
                                <div className="py-8 text-center text-slate-400 text-sm">Chưa có dữ liệu B2C</div>
                            ) : (
                                (stats?.recent_b2c || []).map(user => (
                                    <Link
                                        key={user.id}
                                        href={`/crm/b2c/${user.id}`}
                                        className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                {(user.full_name || user.email).charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-800">{user.full_name || '—'}</p>
                                                <p className="text-xs text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${user.current_package === 'Pro' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                                                {user.current_package}
                                            </span>
                                            <p className="text-xs text-slate-400 mt-1">{formatDate(user.created_at)}</p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

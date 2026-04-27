'use client';

import { useState, useEffect } from 'react';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import { BarChart3, TrendingUp, Users, Building2, Download } from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { formatVND, exportToCSV } from '@/lib/crm/utils';

const MONTH_LABELS: Record<string, string> = {
    '01': 'Th1', '02': 'Th2', '03': 'Th3', '04': 'Th4',
    '05': 'Th5', '06': 'Th6', '07': 'Th7', '08': 'Th8',
    '09': 'Th9', '10': 'Th10', '11': 'Th11', '12': 'Th12',
};

export default function ReportsPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/crm/dashboard').then(r => r.json()).then(d => {
            setStats(d);
            setLoading(false);
        });
    }, []);

    const chartData = stats?.monthly_revenue?.map((m: any) => ({
        name: MONTH_LABELS[m.month.split('-')[1]] || m.month,
        'Tổng': Math.round(m.revenue / 1_000_000),
        'B2B': Math.round(m.b2b / 1_000_000),
        'B2C': Math.round(m.b2c / 1_000_000),
    })) || [];

    const pieData = stats?.b2b_by_package?.map((p: any) => ({
        name: p.package, value: p.count,
        color: p.package === 'Enterprise' ? '#8b5cf6' : p.package === 'Pro' ? '#3b82f6' : '#64748b',
    })) || [];

    const totalRevenue = stats?.monthly_revenue?.reduce((s: number, m: any) => s + m.revenue, 0) || 0;

    if (loading) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar title="Reports" />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="Reports" />
            <main className="flex-1 p-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Báo cáo & Thống kê</h2>
                        <p className="text-sm text-slate-500 mt-0.5">Tổng quan 6 tháng gần nhất</p>
                    </div>
                    <button
                        onClick={() => exportToCSV(chartData, 'revenue-report.csv')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
                    >
                        <Download className="w-4 h-4" /> Xuất CSV
                    </button>
                </div>

                {/* Stats summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Tổng doanh thu 6 tháng', value: formatVND(totalRevenue), icon: TrendingUp, color: 'bg-blue-50 text-blue-600' },
                        { label: 'Tổng tài khoản B2B', value: stats?.total_b2b || 0, icon: Building2, color: 'bg-purple-50 text-purple-600' },
                        { label: 'Tổng người dùng B2C', value: stats?.total_b2c || 0, icon: Users, color: 'bg-emerald-50 text-emerald-600' },
                        { label: 'Active Subscriptions', value: stats?.active_subscriptions || 0, icon: BarChart3, color: 'bg-amber-50 text-amber-600' },
                    ].map(s => (
                        <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
                                <s.icon className="w-5 h-5" />
                            </div>
                            <p className="text-xl font-bold text-slate-900">{s.value}</p>
                            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Revenue Bar Chart */}
                    <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-slate-700 mb-1">Doanh thu theo tháng (triệu VNĐ)</h3>
                        <p className="text-xs text-slate-400 mb-5">So sánh B2B và B2C</p>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12 }}
                                    labelStyle={{ color: '#94a3b8', fontSize: 11 }}
                                    itemStyle={{ color: '#f8fafc', fontSize: 12 }}
                                    formatter={(v: any) => [`${v}M VNĐ`]}
                                />
                                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                                <Bar dataKey="B2B" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="B2C" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Package Pie */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-slate-700 mb-1">Phân bổ gói B2B</h3>
                        <p className="text-xs text-slate-400 mb-4">Theo số lượng công ty</p>
                        {pieData.length ? (
                            <>
                                <ResponsiveContainer width="100%" height={160}>
                                    <PieChart>
                                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={4} dataKey="value">
                                            {pieData.map((e: any, i: number) => <Cell key={i} fill={e.color} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} itemStyle={{ color: '#f8fafc' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="space-y-2 mt-2">
                                    {pieData.map((p: any) => (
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
                        ) : <div className="h-40 flex items-center justify-center text-slate-400 text-sm">Chưa có dữ liệu</div>}
                    </div>
                </div>

                {/* Trend line */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-700 mb-1">Xu hướng tổng doanh thu</h3>
                    <p className="text-xs text-slate-400 mb-5">Tổng B2B + B2C 6 tháng</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12 }} labelStyle={{ color: '#94a3b8', fontSize: 11 }} itemStyle={{ color: '#f8fafc', fontSize: 12 }} formatter={(v: any) => [`${v}M VNĐ`]} />
                            <Line type="monotone" dataKey="Tổng" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </main>
        </div>
    );
}

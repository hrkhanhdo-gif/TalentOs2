'use client';

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import {
    LayoutDashboard, FileText, Send, Sparkles, Brain, Plus,
    Clock, CheckCircle2, XCircle, AlertCircle, Eye,
    Target, Activity, PieChart as PieChartIcon, ArrowRight,
    BarChart3, Lock, Zap, LogOut
} from 'lucide-react';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { OWNER_EMAIL, OWNER_NAME } from '@/lib/admin-utils';

// Mock data
const MOCK_CVS = [
    { id: 1, name: 'CV Marketing Manager', updated: '20/03/2025', score: 85, role: 'Marketing' },
    { id: 2, name: 'CV Product Manager', updated: '18/03/2025', score: 72, role: 'Product' },
];

const MOCK_APPLICATIONS = [
    { id: 1, position: 'Marketing Manager', company: 'FPT Software', status: 'pending', date: '20/03/2025' },
    { id: 2, position: 'Product Lead', company: 'VNG', status: 'interview', date: '17/03/2025' },
    { id: 3, position: 'Growth Hacker', company: 'MoMo', status: 'rejected', date: '10/03/2025' },
];

const STATUS_MAP = {
    pending: { label: 'Chờ kết quả', color: 'bg-yellow-100 text-yellow-700' },
    interview: { label: 'Phỏng vấn', color: 'bg-blue-100 text-blue-700' },
    rejected: { label: 'Từ chối', color: 'bg-red-100 text-red-600' },
    offer: { label: 'Nhận offer', color: 'bg-green-100 text-green-700' },
};

export default function CandidateDashboard() {
    const [activeTab, setActiveTab] = useState<'overview' | 'cvs' | 'applications' | 'tests'>('overview');
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>(null);
    const [subscription, setSubscription] = useState<any>(null);
    const [usageLogs, setUsageLogs] = useState<any[]>([]);
    const [interviewSessions, setInterviewSessions] = useState<any[]>([]);

    const supabase = createClientComponentClient();

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            setProfile(user.user_metadata || {});

            const { data: sub } = await supabase.from('candidate_subscriptions').select('*').eq('candidate_id', user.id).single();
            setSubscription(sub || { plan_tier: 'Free' });

            // Fetch AI Activity Logs
            const { data: logs } = await supabase.from('ai_usage_logs')
                .select('*')
                .eq('candidate_id', user.id)
                .order('created_at', { ascending: false });
            setUsageLogs(logs || []);

            // Fetch Interview Sessions
            const { data: sessions } = await supabase.from('interview_sessions')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });
            setInterviewSessions(sessions || []);
            
            setLoading(false);
        }
        fetchData();
    }, [supabase]);

    const planTier = subscription?.plan_tier || 'Free';
    const isPro = planTier === 'Pro';
    const totalAiLimit = isPro ? 'Không giới hạn' : 2;
    
    // Đếm số lượt dùng hôm nay
    const today = new Date().toDateString();
    const todayLogsCount = usageLogs.filter((l: any) => new Date(l.created_at).toDateString() === today).length;

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent animate-spin rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-left">
            {/* ===== TOPBAR ===== */}
            <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                            <span className="text-white text-xs font-bold">T</span>
                        </div>
                        <span className="font-extrabold text-slate-900">TalentOS</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-1">
                        <div className="flex bg-white rounded-2xl border border-slate-200 shadow-sm p-2 overflow-x-auto custom-scrollbar">
                            {[
                                { id: 'overview', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Tổng quan' },
                                { id: 'cvs', icon: <FileText className="w-4 h-4" />, label: 'Quản lý CV' },
                                { id: 'applications', icon: <Send className="w-4 h-4" />, label: 'Đơn ứng tuyển' },
                                { id: 'tests', icon: <Target className="w-4 h-4" />, label: 'Kết quả Test' },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
                                        activeTab === tab.id 
                                        ? 'bg-blue-50 text-blue-700 shadow-sm' 
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                                >
                                    {tab.icon} {tab.label}
                                </button>
                            ))}
                        </div>
                    </nav>
                    <div className="flex items-center gap-3">
                        {/* Đặc quyền Owner: Quay lại Dashboard doanh nghiệp */}
                        {profile?.email === OWNER_EMAIL && (
                            <Link
                                href="/dashboard"
                                className="hidden sm:flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Quản trị Doanh nghiệp
                            </Link>
                        )}
                        <Link
                            href="/candidate/cv-scorer"
                            className="text-sm font-semibold bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
                        >
                            + Phân tích CV
                        </Link>
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-sm" title={profile?.email === OWNER_EMAIL ? 'SYSTEM OWNER' : 'User'}>
                            {profile?.email === OWNER_EMAIL ? 'TK' : (profile?.full_name?.charAt(0) || profile?.email?.charAt(0).toUpperCase() || 'U')}
                        </div>
                        <button 
                            onClick={async () => {
                                await supabase.auth.signOut();
                                window.location.href = '/login';
                            }}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                {/* ===== OVERVIEW TAB ===== */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Welcome + Upgrade Banner */}
                        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white text-left">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-32 -translate-y-32" />
                            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div>
                                    <p className="text-blue-100 text-sm mb-1">👋 Xin chào {profile?.email === OWNER_EMAIL ? OWNER_NAME : (profile?.full_name || 'Ứng viên')}!</p>
                                    <h2 className="text-2xl font-extrabold">Bảng điều khiển của bạn</h2>
                                    <p className="text-blue-100 mt-1 text-sm">Bạn đang dùng gói <strong>{planTier}</strong> · {isPro ? 'Không giới hạn lượt gọi AI' : `${totalAiLimit} lượt gọi AI / ngày`}</p>
                                </div>
                                <Link
                                    href="/register?plan=pro"
                                    className="flex items-center gap-2 bg-yellow-400 text-yellow-900 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-yellow-300 transition whitespace-nowrap"
                                >
                                    <Sparkles className="w-4 h-4" /> Nâng cấp Pro
                                </Link>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'CV đã tạo', value: '2', icon: <FileText className="w-5 h-5" />, color: 'text-blue-600 bg-blue-50' },
                                { label: 'Lần phân tích', value: usageLogs.length.toString(), icon: <Brain className="w-5 h-5" />, color: 'text-purple-600 bg-purple-50' },
                                { label: 'Đơn ứng tuyển', value: '3', icon: <Send className="w-5 h-5" />, color: 'text-green-600 bg-green-50' },
                                { label: 'Điểm trung bình', value: '78%', icon: <Activity className="w-5 h-5" />, color: 'text-orange-600 bg-orange-50' },
                            ].map(s => (
                                <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-left">
                                    <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-3`}>{s.icon}</div>
                                    <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                                    <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Recent CVs */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-left">
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="font-bold text-slate-900">CV gần đây</h3>
                                    <button onClick={() => setActiveTab('cvs')} className="text-xs text-blue-600 font-semibold hover:text-blue-700">Xem tất cả →</button>
                                </div>
                                <div className="space-y-3">
                                    {MOCK_CVS.map(cv => (
                                        <div key={cv.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition cursor-pointer">
                                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                                                <FileText className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-slate-900 text-sm truncate">{cv.name}</p>
                                                <p className="text-slate-400 text-xs">{cv.updated}</p>
                                            </div>
                                            <div className={`text-xs font-bold px-2 py-1 rounded-lg ${
                                                cv.score >= 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {cv.score}%
                                            </div>
                                        </div>
                                    ))}
                                    <Link href="/candidate/cv-builder" className="flex items-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 text-sm hover:border-blue-300 hover:text-blue-600 transition">
                                        <Plus className="w-4 h-4" /> Tạo CV mới
                                    </Link>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-left">
                                <h3 className="font-bold text-slate-900 mb-5">Công cụ nhanh</h3>
                                <div className="space-y-3">
                                    {[
                                        { icon: <FileText className="w-5 h-5 text-green-600" />, bg: 'bg-green-50', label: 'Tạo CV mới', desc: 'Template chuẩn ATS chuyên nghiệp', href: '/candidate/cv-builder' },
                                        { icon: <Brain className="w-5 h-5 text-blue-600" />, bg: 'bg-blue-50', label: 'CV AI Scorer', desc: 'Chấm điểm & tối ưu bằng AI', href: '/candidate/cv-scorer', badge: 'Miễn phí' },
                                        { icon: <BarChart3 className="w-5 h-5 text-purple-600" />, bg: 'bg-purple-50', label: 'JD Matching', desc: 'So khớp CV với mô tả công việc', href: '/candidate/cv-matching', badge: 'Mới' },
                                        { icon: <Target className="w-5 h-5 text-indigo-600" />, bg: 'bg-indigo-50', label: 'Luyện phỏng vấn AI', desc: 'AI Coach giả lập buổi phỏng vấn', href: '/candidate/ai-interview' },
                                    ].map(a => (
                                        <Link key={a.label} href={a.href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition group">
                                            <div className={`w-10 h-10 ${a.bg} rounded-xl flex items-center justify-center shrink-0`}>{a.icon}</div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-slate-900 text-sm">{a.label}</p>
                                                <p className="text-slate-400 text-xs">{a.desc}</p>
                                            </div>
                                            {a.badge && (
                                                <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{a.badge}</span>
                                            )}
                                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Upgrade CTA */}
                        <div className="bg-slate-900 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                    <span className="font-bold text-white">Nâng cấp lên Pro</span>
                                </div>
                                <p className="text-slate-400 text-sm">Dùng không giới hạn · Export PDF · Ưu tiên AI · Không quảng cáo</p>
                            </div>
                            <Link href="/register?plan=pro" className="flex items-center gap-2 bg-yellow-400 text-yellow-900 px-6 py-3 rounded-xl font-bold hover:bg-yellow-300 transition whitespace-nowrap">
                                <Sparkles className="w-4 h-4" /> Nâng cấp ngay – Miễn phí 7 ngày
                            </Link>
                        </div>
                    </div>
                )}

                {/* ===== MY CVs TAB ===== */}
                {activeTab === 'cvs' && (
                    <div className="space-y-4 text-left">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-extrabold text-slate-900">CV của tôi</h2>
                            <Link href="/candidate/cv-builder" className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition">
                                <Plus className="w-4 h-4" /> Tạo CV mới
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {MOCK_CVS.map(cv => (
                                <div key={cv.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition group text-left">
                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">{cv.name}</h3>
                                    <p className="text-slate-400 text-xs mb-4">Cập nhật: {cv.updated} · {cv.role}</p>
                                    <div className="flex items-center justify-between">
                                        <span className={`text-sm font-bold px-3 py-1 rounded-lg ${cv.score >= 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            Match {cv.score}%
                                        </span>
                                        <div className="flex gap-2">
                                            <button className="text-xs text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition">Chỉnh sửa</button>
                                            <button className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition">Xuất PDF</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {/* Empty slot */}
                            <Link href="/candidate/cv-builder" className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center hover:border-blue-300 hover:bg-blue-50/30 transition group min-h-[180px]">
                                <div className="w-12 h-12 bg-slate-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center mb-3 transition">
                                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-blue-600 transition" />
                                </div>
                                <p className="font-medium text-slate-400 group-hover:text-blue-600 transition text-sm">Tạo CV mới</p>
                            </Link>
                        </div>
                    </div>
                )}

                {/* ===== APPLICATIONS TAB ===== */}
                {activeTab === 'applications' && (
                    <div className="space-y-4 text-left">
                        <h2 className="text-xl font-extrabold text-slate-900">Đơn ứng tuyển</h2>
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left">
                            <div className="divide-y divide-slate-50">
                                {MOCK_APPLICATIONS.map(app => {
                                    const status = STATUS_MAP[app.status as keyof typeof STATUS_MAP];
                                    return (
                                        <div key={app.id} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition">
                                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
                                                {app.company[0]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-slate-900 text-sm">{app.position}</p>
                                                <p className="text-slate-400 text-xs">{app.company} · {app.date}</p>
                                            </div>
                                            <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* ===== TESTS & ASSESSMENTS TAB (Consolidated) ===== */}
                {activeTab === 'tests' && (
                    <div className="space-y-8 text-left">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-extrabold text-slate-900">Kết quả & Lịch sử hoạt động AI</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* JD Matching Tool Card */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition text-left">
                                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                                    <BarChart3 className="w-6 h-6 text-purple-600" />
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2 text-lg">AI JD Matching</h3>
                                <p className="text-slate-500 text-sm mb-6 leading-relaxed">So khớp CV của bạn với mô tả công việc (JD) bất kỳ. AI sẽ phân tích tỉ lệ phần trăm phù hợp và đưa ra lời khuyên chỉnh sửa.</p>
                                <Link href="/candidate/cv-matching" className="inline-flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-purple-700 transition">
                                    Thử ngay <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            {/* Interview Coach Tool Card */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition text-left">
                                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                                    <Brain className="w-6 h-6 text-indigo-600" />
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2 text-lg">AI Interview Coach</h3>
                                <p className="text-slate-500 text-sm mb-6 leading-relaxed">Luyện tập phỏng vấn 1-1 với trợ lý AI. Nhận phản hồi chuyên sâu tức thì về nội dung câu trả lời và kỹ năng giao tiếp.</p>
                                <Link href="/candidate/ai-interview" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition">
                                    Phỏng vấn thử <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>

                        {/* Consolidated History Table */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left">
                            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                                <h3 className="font-bold text-slate-900">Lịch sử hoạt động gần đây</h3>
                                <div className="text-xs text-slate-500">Tổng cộng: {usageLogs.length + interviewSessions.length} lượt</div>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {[
                                    ...usageLogs.map(l => ({ ...l, uiType: 'ai_tool' })),
                                    ...interviewSessions.map(s => ({ ...s, uiType: 'interview' }))
                                ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                            item.uiType === 'interview' ? 'bg-indigo-50' : 'bg-purple-50'
                                        }`}>
                                            {item.uiType === 'interview' 
                                                ? <Brain className="w-5 h-5 text-indigo-600" />
                                                : <BarChart3 className="w-5 h-5 text-purple-600" />
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-900 text-sm">
                                                {item.uiType === 'interview' 
                                                    ? `Phỏng vấn AI: ${item.position}`
                                                    : item.feature === 'CV_MATCH' ? 'AI JD Matching' 
                                                    : item.feature === 'CV_SCORER' ? 'AI CV Scorer' : 'Công cụ AI'
                                                }
                                            </p>
                                            <p className="text-slate-400 text-xs">
                                                {new Date(item.created_at).toLocaleString('vi-VN')} 
                                                {item.uiType === 'interview' && ` · ${item.status === 'completed' ? 'Hoàn tất' : 'Đang diễn ra'}`}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {item.overall_score !== undefined && item.overall_score !== null && (
                                                <span className={`text-sm font-bold px-3 py-1 rounded-lg ${
                                                    item.uiType === 'interview' ? 'text-blue-600 bg-blue-50' : 'text-purple-600 bg-purple-50'
                                                }`}>
                                                    {item.overall_score}{item.uiType === 'interview' ? '/10' : '%'}
                                                </span>
                                            )}
                                            <Link 
                                                href={item.uiType === 'interview' ? `/candidate/ai-interview/result/${item.id}` : '#'}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                                {usageLogs.length === 0 && interviewSessions.length === 0 && (
                                    <div className="p-12 text-center text-slate-400 text-sm italic">
                                        Chưa có lịch sử hoạt động AI.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

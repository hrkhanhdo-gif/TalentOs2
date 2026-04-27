'use client';

import { useState, useEffect, useRef } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import {
    LayoutDashboard, FileText, Send, Sparkles, Brain, Plus,
    Clock, CheckCircle2, XCircle, AlertCircle, Eye,
    Target, Activity, PieChart as PieChartIcon, ArrowRight,
    BarChart3, Lock, Zap, LogOut, Trash2
} from 'lucide-react';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { OWNER_EMAIL, OWNER_NAME } from '@/lib/admin-utils';
import { UserMenu } from '@/components/candidate/UserMenu';
import toast from 'react-hot-toast';
import { Upload, Folder, Star, Search, Filter, History as HistoryIcon, Download, MoreVertical, Share2, Eye as EyeIcon, Copy, Loader2 } from 'lucide-react';
import { deleteCvAction, toggleMainCvAction, togglePublicStatusAction, getCandidateBillingAction, uploadCvAction } from '@/app/actions/candidate';

const STATUS_MAP = {
    pending:   { label: 'Chờ kết quả', color: 'bg-yellow-100 text-yellow-700' },
    interview: { label: 'Phỏng vấn',   color: 'bg-blue-100 text-blue-700' },
    rejected:  { label: 'Từ chối',     color: 'bg-red-100 text-red-600' },
    offer:     { label: 'Nhận offer',  color: 'bg-green-100 text-green-700' },
    New:       { label: 'Mới nộp',     color: 'bg-slate-100 text-slate-600' },
    Hired:     { label: 'Đã nhận',     color: 'bg-green-100 text-green-700' },
};

export default function CandidateDashboard() {
    const [activeTab, setActiveTab] = useState<'overview' | 'cvs' | 'applications' | 'tests'>('overview');
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>(null);
    const [subscription, setSubscription] = useState<any>(null);
    const [usageLogs, setUsageLogs] = useState<any[]>([]);
    const [interviewSessions, setInterviewSessions] = useState<any[]>([]);
    const [myCVs, setMyCVs] = useState<any[]>([]);
    const [myApplications, setMyApplications] = useState<any[]>([]);
    const [balance, setBalance] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const supabase = createClientComponentClient();

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch CVs
        const { data: cvs, error: cvError } = await supabase
            .from('candidate_cvs')
            .select('id, title, created_at, updated_at, ai_score, target_role, cv_type, file_url, file_size, file_extension, is_main, is_public')
            .eq('candidate_id', user.id)
            .order('is_main', { ascending: false })
            .order('updated_at', { ascending: false });
        
        if (cvError) console.error("Error fetching CVs:", cvError);
        console.log("Fetched CVs:", cvs?.length, cvs);
        setMyCVs(cvs || []);

        // Fetch Applications
        const { data: apps } = await supabase
            .from('applications')
            .select('id, status, applied_at, project:projects(name), ticket:tickets(position)')
            .eq('candidate_id', user.id)
            .order('applied_at', { ascending: false });
        setMyApplications(apps || []);

        // Fetch AI Logs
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

        // Fetch Billing
        const billingRes = await getCandidateBillingAction();
        if (billingRes.success) {
            setBalance(billingRes.data.balance);
        }
    };

    useEffect(() => {
        async function initialFetch() {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setProfile({ ...user.user_metadata, email: user.email } || {});
                
                // Gói đăng ký
                const { data: sub } = await supabase.from('candidate_subscriptions').select('*').eq('candidate_id', user.id).single();
                setSubscription(sub || { plan_tier: 'Free' });
                
                await fetchData();
            }
            setLoading(false);
        }
        initialFetch();
    }, [supabase]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file extension
        const allowedExts = ['pdf', 'doc', 'docx'];
        const fileExt = file.name.split('.').pop()?.toLowerCase();
        if (!fileExt || !allowedExts.includes(fileExt)) {
            toast.error('Chỉ hỗ trợ định dạng PDF, DOC, DOCX');
            return;
        }

        setIsUploading(true);
        const toastId = toast.loading('Đang tải lên CV...');

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('title', file.name.replace(/\.[^/.]+$/, "")); // Remove extension from title

            const res = await uploadCvAction(formData);

            if (res.success) {
                toast.success('Đã tải lên CV thành công', { id: toastId });
                fetchData(); // Refresh list
            } else {
                toast.error(res.message || 'Lỗi khi tải lên CV', { id: toastId });
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Lỗi hệ thống khi tải lên', { id: toastId });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDeleteCv = async (cv: any) => {
        if (!confirm(`Bạn có chắc chắn muốn xóa CV "${cv.title}"?`)) return;
        
        const tid = toast.loading("Đang xóa...");
        try {
            const res = await deleteCvAction(cv.id);
            if (res.success) {
                toast.success("Đã xóa CV", { id: tid });
                fetchData();
            } else {
                toast.error(res.message, { id: tid });
            }
        } catch (err) {
            toast.error("Lỗi xóa CV", { id: tid });
        }
    };

    const handleToggleMain = async (cv: any) => {
        const tid = toast.loading("Đang cập nhật...");
        try {
            const res = await toggleMainCvAction(cv.id, cv.is_main);
            if (res.success) {
                toast.success(cv.is_main ? "Đã bỏ chọn CV chính" : "Đã đặt làm CV chính", { id: tid });
                fetchData();
            } else {
                toast.error(res.message, { id: tid });
            }
        } catch (err) {
            toast.error("Lỗi cập nhật", { id: tid });
        }
    };

    const handleShareCv = async (cv: any) => {
        if (cv.cv_type === 'created' && !cv.is_public) {
            const res = await togglePublicStatusAction(cv.id, true);
            if (!res.success) {
                toast.error("Không thể bật chế độ công khai");
                return;
            }
        }

        const shareUrl = cv.cv_type === 'uploaded' 
            ? cv.file_url 
            : `${window.location.origin}/preview/cv/${cv.id}`;
        
        navigator.clipboard.writeText(shareUrl);
        toast.success("Đã sao chép liên kết vào bộ nhớ tạm");
    };


    const createdCVs = myCVs.filter(cv => cv.cv_type === 'created' || !cv.cv_type);
    const uploadedCVs = myCVs.filter(cv => cv.cv_type === 'uploaded');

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
                        
                        <UserMenu profile={profile} balance={balance} />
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
                                { label: 'CV đã tạo', value: myCVs.length.toString(), icon: <FileText className="w-5 h-5" />, color: 'text-blue-600 bg-blue-50' },
                                { label: 'Lần phân tích', value: usageLogs.length.toString(), icon: <Brain className="w-5 h-5" />, color: 'text-purple-600 bg-purple-50' },
                                { label: 'Đơn ứng tuyển', value: myApplications.length.toString(), icon: <Send className="w-5 h-5" />, color: 'text-green-600 bg-green-50' },
                                { label: 'Phỏng vấn AI', value: interviewSessions.length.toString(), icon: <Activity className="w-5 h-5" />, color: 'text-orange-600 bg-orange-50' },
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
                                    {myCVs.length === 0 ? (
                                        <p className="text-slate-400 text-sm text-center py-4">Chưa có CV nào. Hãy tạo CV đầu tiên của bạn!</p>
                                    ) : myCVs.slice(0, 3).map(cv => (
                                        <div key={cv.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition cursor-pointer">
                                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                                                <FileText className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-slate-900 text-sm truncate">{cv.title || 'CV chưa đặt tên'}</p>
                                                <p className="text-slate-400 text-xs">{new Date(cv.updated_at || cv.created_at).toLocaleDateString('vi-VN')}</p>
                                            </div>
                                            {cv.ai_score != null && (
                                                <div className={`text-xs font-bold px-2 py-1 rounded-lg ${
                                                    cv.ai_score >= 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {cv.ai_score}%
                                                </div>
                                            )}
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

                {/* ===== MY CVs TAB (Redesigned) ===== */}
                {activeTab === 'cvs' && (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Section 1: CV đã tạo */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3 italic">
                                    <Sparkles className="w-6 h-6 text-blue-600 fill-blue-100" />
                                    CV đã tạo trên TalentOS
                                </h2>
                                <Link 
                                    href="/candidate/cv-builder" 
                                    className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-2xl font-black text-sm transition-all shadow-lg shadow-emerald-100 uppercase tracking-widest"
                                >
                                    <Plus className="w-5 h-5" /> Tạo CV
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {createdCVs.length === 0 ? (
                                    <EmptyState 
                                        icon={<Folder className="w-16 h-16 text-slate-200" />}
                                        message="Chưa có CV nào được tạo."
                                    />
                                ) : createdCVs.map(cv => (
                                    <CvCard 
                                        key={cv.id} 
                                        cv={cv} 
                                        onDelete={() => handleDeleteCv(cv)}
                                        onToggleMain={() => handleToggleMain(cv)}
                                        onShare={() => handleShareCv(cv)}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Section 2: CV đã tải lên */}
                        <div className="space-y-6 pt-10 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3 italic">
                                    <Upload className="w-6 h-6 text-emerald-600" />
                                    CV đã tải lên TalentOS
                                </h2>
                                <div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        onChange={handleFileUpload} 
                                        className="hidden" 
                                        accept=".pdf,.doc,.docx" 
                                    />
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-2xl font-black text-sm transition-all shadow-lg shadow-emerald-100 uppercase tracking-widest"
                                    >
                                        <Upload className={`w-5 h-5 ${isUploading ? 'animate-bounce' : ''}`} /> 
                                        {isUploading ? 'Đang tải...' : 'Tải CV lên'}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {uploadedCVs.length === 0 ? (
                                    <EmptyState 
                                        icon={<Upload className="w-16 h-16 text-slate-200" />}
                                        message="Bạn chưa tải lên CV cá nhân nào."
                                    />
                                ) : uploadedCVs.map(cv => (
                                    <CvCard 
                                        key={cv.id} 
                                        cv={cv} 
                                        isUploaded 
                                        onDelete={() => handleDeleteCv(cv)}
                                        onToggleMain={() => handleToggleMain(cv)}
                                        onShare={() => handleShareCv(cv)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ===== APPLICATIONS TAB ===== */}
                {activeTab === 'applications' && (
                    <div className="space-y-4 text-left">
                        <h2 className="text-xl font-extrabold text-slate-900">Đơn ứng tuyển</h2>
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left">
                            <div className="divide-y divide-slate-50">
                                {myApplications.length === 0 ? (
                                    <div className="p-12 text-center text-slate-400">
                                        <Send className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                        <p className="font-medium">Chưa có đơn ứng tuyển nào</p>
                                        <p className="text-sm mt-1">Hãy khám phá các vị trí tuyển dụng phù hợp!</p>
                                    </div>
                                ) : myApplications.map(app => {
                                    const statusKey = app.status as keyof typeof STATUS_MAP;
                                    const status = STATUS_MAP[statusKey] || { label: app.status, color: 'bg-slate-100 text-slate-600' };
                                    const position = app.ticket?.position || 'Vị trí không xác định';
                                    const company = app.project?.name || 'Dự án';
                                    return (
                                        <div key={app.id} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition">
                                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
                                                {company[0]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-slate-900 text-sm">{position}</p>
                                                <p className="text-slate-400 text-xs">{company} · {new Date(app.applied_at).toLocaleDateString('vi-VN')}</p>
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

function EmptyState({ icon, message }: { icon: any, message: string }) {
    return (
        <div className="col-span-full bg-white border border-slate-100 rounded-[2.5rem] p-16 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
            <div className="relative">
                <div className="absolute inset-0 bg-slate-100 blur-2xl rounded-full scale-150 opacity-50" />
                <div className="relative">{icon}</div>
            </div>
            <p className="text-sm font-bold text-slate-400 italic">{message}</p>
        </div>
    );
}

function CvCard({ 
    cv, 
    isUploaded,
    onDelete,
    onToggleMain,
    onShare
}: { 
    cv: any, 
    isUploaded?: boolean,
    onDelete?: () => void,
    onToggleMain?: () => void,
    onShare?: () => void
}) {
    const [showMenu, setShowMenu] = useState(false);

    return (
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden text-left">
            {/* Main CV Star Indicator */}
            <div className="absolute top-4 right-4 z-20 text-left">
                <button 
                    onClick={(e) => { e.preventDefault(); onToggleMain?.(); }}
                    className={`p-2 rounded-xl border transition-all ${
                        cv.is_main 
                        ? 'bg-yellow-400 border-yellow-300 shadow-md shadow-yellow-100' 
                        : 'bg-white/80 backdrop-blur-md border-slate-100 shadow-sm hover:bg-yellow-50 hover:border-yellow-200'
                    }`}
                    title={cv.is_main ? "Đây là CV chính" : "Chọn làm CV chính"}
                >
                    <Star className={`w-4 h-4 ${cv.is_main ? 'text-white fill-white' : 'text-slate-300'}`} />
                </button>
            </div>
            
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Icon Placeholder (Hides on hover) */}
                <div className={`relative transition-all duration-300 group-hover:opacity-0 group-hover:scale-95 ${showMenu ? 'opacity-0' : 'opacity-100'}`}>
                    {isUploaded ? (
                        <div className="relative flex flex-col items-center">
                            <Folder className="w-20 h-20 text-emerald-400" />
                            <div className="absolute inset-0 flex items-center justify-center pt-4">
                                <span className="bg-white px-2 py-0.5 rounded-lg text-[10px] font-black text-emerald-600 border border-emerald-100 shadow-sm">CV</span>
                            </div>
                        </div>
                    ) : (
                        <FileText className="w-16 h-16 text-blue-400" />
                    )}
                </div>

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3 z-10">
                    <button 
                        onClick={() => {
                            if (isUploaded) window.open(cv.file_url, '_blank');
                            else window.open(`/preview/cv/${cv.id}`, '_blank');
                        }}
                        className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-700 hover:bg-blue-600 hover:text-white transition-all shadow-lg active:scale-90"
                        title="Xem CV"
                    >
                        <EyeIcon className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={onShare}
                        className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-700 hover:bg-emerald-600 hover:text-white transition-all shadow-lg active:scale-90"
                        title="Chia sẻ"
                    >
                        <Share2 className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={onDelete}
                        className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-700 hover:bg-red-600 hover:text-white transition-all shadow-lg active:scale-90"
                        title="Xóa"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>

            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <h3 className="font-black text-slate-800 truncate text-sm flex-1">{cv.title || 'CV chưa đặt tên'}</h3>
                    {cv.is_main && (
                        <span className="bg-yellow-100 text-yellow-700 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">Chính</span>
                    )}
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {isUploaded ? 'File tải lên' : 'Hệ thống'} · {new Date(cv.updated_at || cv.created_at).toLocaleString('vi-VN', { 
                        day: '2-digit', month: '2-digit', year: 'numeric'
                    })}
                </p>
            </div>

            <div className="mt-6">
                {isUploaded ? (
                    <a 
                        href={cv.file_url} 
                        download
                        onClick={(e) => e.stopPropagation()}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                    >
                        <Download className="w-3.5 h-3.5" /> Tải file về
                    </a>
                ) : (
                    <div className="flex gap-2">
                        <Link 
                            href={`/candidate/cv-builder?id=${cv.id}`}
                            className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-blue-50 text-blue-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95"
                        >
                            Chỉnh sửa
                        </Link>
                        <button className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-95">
                            Xuất PDF
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

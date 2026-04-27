'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Zap, Brain, Building2, Users2, LineChart, ChevronLeft, Info, Loader2 } from 'lucide-react';

export default function WelcomePage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [role, setRole] = useState<'candidate' | 'employer'>('candidate');
    const [hasOrg, setHasOrg] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const supabase = createClientComponentClient();

    const checkAndSyncOrg = useCallback(async (user: any) => {
        const userRole = user.user_metadata?.role?.toLowerCase();
        const orgId = user.user_metadata?.org_id;
        const isEmployerRole = ['employer', 'recruiter', 'admin', 'companyadmin', 'company_admin'].includes(userRole);

        if (isEmployerRole && !orgId) {
            setIsSyncing(true);
            try {
                const res = await fetch('/api/auth/sync-org', { method: 'POST' });
                const result = await res.json();
                if (result.success && result.org_id) {
                    setHasOrg(true);
                    // Refresh session to get new metadata
                    await supabase.auth.getSession();
                    // Auto-refresh to ensure middleware recognizes the new org_id
                    setTimeout(() => {
                        window.location.href = '/dashboard';
                    }, 1500);
                } else {
                    setHasOrg(false);
                }
            } catch (error) {
                console.error('Failed to sync org:', error);
                setHasOrg(false);
            } finally {
                setIsSyncing(false);
            }
        } else {
            setHasOrg(!!orgId);
        }
    }, [supabase, router]);

    useEffect(() => {
        async function getProfile() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const userRole = user.user_metadata?.role?.toLowerCase();
                const isEmployerRole = ['employer', 'recruiter', 'admin', 'companyadmin', 'company_admin'].includes(userRole);
                
                setName(user.user_metadata?.full_name || user.email?.split('@')[0] || (isEmployerRole ? 'Nhà tuyển dụng' : 'Ứng viên'));
                setRole(isEmployerRole ? 'employer' : 'candidate');
                
                await checkAndSyncOrg(user);
            }
        }
        getProfile();
    }, [supabase, checkAndSyncOrg]);

    const isEmployer = role === 'employer';
    const marketingPath = isEmployer ? '/business' : '/candidate';

    return (
        <div className={`min-h-screen ${isEmployer ? 'bg-slate-900' : 'bg-emerald-600'} flex flex-col items-center justify-center relative overflow-hidden antialiased font-sans text-left transition-colors duration-700`}>
            {/* Top Navigation / Back Button */}
            <div className="absolute top-8 left-8 z-20">
                <Link 
                    href={marketingPath}
                    className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-bold uppercase tracking-widest text-xs group"
                >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Quay lại trang giới thiệu
                </Link>
            </div>

            {/* Background Decorative Elements */}
            <div className={`absolute top-0 left-0 w-[800px] h-[800px] ${isEmployer ? 'bg-blue-500/10' : 'bg-white/5'} rounded-full blur-[120px] -ml-96 -mt-96 animate-pulse-slow`}></div>
            <div className={`absolute bottom-0 right-0 w-[800px] h-[800px] ${isEmployer ? 'bg-indigo-500/10' : 'bg-emerald-400/20'} rounded-full blur-[120px] -mr-96 -mb-96 animate-pulse-slow`}></div>
            
            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-10 p-8">
                {/* Left Content */}
                <div className="space-y-10 text-white">
                    <div className="space-y-4">
                        <Link href="/" className={`inline-block px-4 py-2 ${isEmployer ? 'bg-blue-500/20 border border-blue-400/30' : 'bg-white/10 backdrop-blur-md'} rounded-xl text-sm font-black uppercase tracking-[0.3em] mb-4`}>
                            TalentOS {isEmployer && 'Business'}
                        </Link>
                        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1]">
                            Chào mừng bạn đến với TalentOS, <br />
                            <span className={isEmployer ? 'text-blue-400 text-glow-blue' : 'text-emerald-300'}>{name}</span>
                        </h1>
                        <p className={`text-xl ${isEmployer ? 'text-slate-300' : 'text-emerald-50/80'} font-medium max-w-lg leading-relaxed`}>
                            {isEmployer 
                                ? 'Hãy bắt đầu thiết lập không gian làm việc chuyên nghiệp để tối ưu hóa quy trình tuyển dụng và quản trị nhân tài của bạn.'
                                : 'Hãy bắt đầu bằng cách cung cấp một số thông tin cơ bản để chúng tôi có thể giúp bạn tối ưu hóa sự nghiệp.'
                            }
                        </p>
                    </div>

                    {isEmployer && (isSyncing || !hasOrg) && (
                        <div className={`border p-6 rounded-[2rem] flex items-start gap-4 animate-fade-in ${isSyncing ? 'bg-white/5 border-white/10' : 'bg-blue-500/10 border-blue-400/20'}`}>
                            <div className="w-10 h-10 bg-blue-400/20 rounded-xl flex items-center justify-center shrink-0">
                                {isSyncing ? <Loader2 className="w-6 h-6 text-blue-400 animate-spin" /> : <Info className="w-6 h-6 text-blue-400" />}
                            </div>
                            <div className="space-y-1 flex-1">
                                <p className="font-bold text-blue-100">
                                    {isSyncing ? 'Đang xác thực không gian làm việc...' : 'Tài khoản chưa được kích hoạt không gian làm việc'}
                                </p>
                                <p className="text-sm text-blue-200/60 leading-relaxed">
                                    {isSyncing 
                                        ? 'Vui lòng chờ trong giây lát, chúng tôi đang đồng bộ dữ liệu tổ chức của bạn từ hệ thống CRM.' 
                                        : 'Chúng tôi không tìm thấy mã tổ chức (org_id) gắn với email của bạn. Nếu bạn vừa được cấp quyền, hãy thử nhấn nút đồng bộ bên dưới.'}
                                </p>
                                
                                <div className="pt-3 flex items-center gap-3">
                                    <button 
                                        onClick={() => supabase.auth.getUser().then(({data}) => data.user && checkAndSyncOrg(data.user))}
                                        disabled={isSyncing}
                                        className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/40 border border-blue-400/30 rounded-xl text-xs font-bold text-blue-100 transition-all flex items-center gap-2"
                                    >
                                        <Zap className={`w-3 h-3 ${isSyncing ? 'animate-pulse' : ''}`} />
                                        {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
                                    </button>
                                    
                                    {!isSyncing && !hasOrg && (
                                        <Link href="/contact" className="text-xs text-white/40 hover:text-white transition-colors underline underline-offset-4">
                                            Liên hệ hỗ trợ
                                        </Link>
                                    )}
                                </div>

                                {hasOrg && !isSyncing && (
                                    <p className="text-sm text-emerald-400 font-bold mt-2 animate-bounce">
                                        ✅ Kích hoạt thành công! Đang chuyển hướng...
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="space-y-6">
                        {isEmployer ? (
                            <>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-blue-400/20 rounded-xl flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <span className="font-bold text-lg">Quản trị tổ chức đa chi nhánh</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-blue-400/20 rounded-xl flex items-center justify-center">
                                        <Users2 className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <span className="font-bold text-lg">Cộng tác tuyển dụng thông minh</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-blue-400/20 rounded-xl flex items-center justify-center">
                                        <LineChart className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <span className="font-bold text-lg">Báo cáo phân tích dữ liệu AI</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-emerald-400/20 rounded-xl flex items-center justify-center">
                                        <Sparkles className="w-6 h-6 text-emerald-300" />
                                    </div>
                                    <span className="font-bold text-lg">Trải nghiệm tìm việc cá nhân hoá</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-emerald-400/20 rounded-xl flex items-center justify-center">
                                        <Zap className="w-6 h-6 text-emerald-300" />
                                    </div>
                                    <span className="font-bold text-lg">Gợi ý công việc phù hợp tức thì</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all transform hover:translate-x-2">
                                    <div className="w-10 h-10 bg-emerald-400/20 rounded-xl flex items-center justify-center">
                                        <Brain className="w-6 h-6 text-emerald-300" />
                                    </div>
                                    <span className="font-bold text-lg">Hỗ trợ định hướng sự nghiệp bởi AI</span>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-6 pt-4">
                        <Link 
                            href={isEmployer ? (hasOrg ? "/dashboard" : "/business") : "/dashboard/candidate"}
                            className={`${isEmployer ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-500/20' : 'bg-white text-emerald-700 hover:bg-emerald-50 shadow-emerald-900/20'} px-10 py-5 rounded-[2rem] font-black text-xl transition-all shadow-xl transform hover:-translate-y-1 uppercase tracking-widest flex items-center gap-2`}
                        >
                            {isEmployer && !hasOrg ? (isSyncing ? 'Đang đồng bộ...' : 'Xem trang giới thiệu') : 'Bắt đầu ngay'}
                        </Link>
                        <Link 
                            href={isEmployer ? (hasOrg ? "/dashboard" : "/contact") : "/dashboard/candidate"}
                            className="bg-transparent border-2 border-white/20 text-white px-10 py-5 rounded-[2rem] font-black text-xl hover:bg-white/10 transition-all uppercase tracking-widest"
                        >
                            {isEmployer ? (hasOrg ? 'Vào bảng điều khiển' : 'Liên hệ hỗ trợ') : 'Tôi sẽ hoàn thiện sau'}
                        </Link>
                    </div>
                </div>

                {/* Right Illustration */}
                <div className="relative hidden lg:block">
                    <div className={`absolute inset-0 ${isEmployer ? 'bg-blue-400/10' : 'bg-emerald-400/20'} blur-3xl rounded-full animate-pulse-slow`}></div>
                    <img 
                        src={isEmployer 
                            ? "https://lh3.googleusercontent.com/aida-public/AB6AXuCvpH8Lo8DrHYrHbWrroe6WmBju4NkH0Xi5lx6Jxh9zNxugS-GCeYuBdhxIF4qOq-YpJi1J2YzXcQsGzHkggTYZJ2ZncSMoGMwNZkdKmwIbBRaqDBpMRqt4gKZFCuvOrc8ib9X5OJ8J0daCvwNw9YiYwZGP_OxqIPiR3rOeaE9ITEvXR-_3VLBt02q84i6ikDCHwGOzXdTPswLSFL5tdjDAkYzm4DzMwlhlWsnKNZLweMvi8nrdYPGj6_eJZqOjdiAkbJx9DCaMLKZR"
                            : "https://nxuquhdyqlypjxtqshup.supabase.co/storage/v1/object/public/system/assets/talentos_welcome_illustration.png"
                        } 
                        alt="Welcome Illustration" 
                        className="relative z-10 w-full h-auto drop-shadow-2xl animate-float rounded-[3rem]"
                    />
                </div>
            </div>
            
            <style jsx>{`
                .text-glow-blue {
                    text-shadow: 0 0 20px rgba(96, 165, 250, 0.4);
                }
                @keyframes float {
                    0% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                    100% { transform: translateY(0px); }
                }
                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.3; }
                    50% { opacity: 0.6; }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 8s ease-in-out infinite;
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 1s ease-out forwards;
                }
            `}</style>
        </div>
    );
}

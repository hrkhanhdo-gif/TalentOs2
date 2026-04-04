'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Candidate, Interview, TestAttempt, OnboardingProcess, Offer } from '@/lib/types';
import { careersApi, candidateApi } from '@/lib/database';
import { 
    Clock, 
    CheckCircle2, 
    Calendar, 
    FileText, 
    ArrowRight, 
    Loader2, 
    Zap,
    MapPin,
    Video,
    Trophy,
    ShieldCheck,
    Mail
} from 'lucide-react';

export default function CandidatePortalPage() {
    const { token } = useParams();
    const router = useRouter();
    const [candidate, setCandidate] = useState<Candidate | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Portal Data
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
    const [onboarding, setOnboarding] = useState<OnboardingProcess | null>(null);
    const [offer, setOffer] = useState<Offer | null>(null);

    useEffect(() => {
        if (token) loadPortalData();
    }, [token]);

    async function loadPortalData() {
        try {
            setIsLoading(true);
            const cData = await careersApi.getCandidateByToken(token as string);
            if (!cData) {
                router.push('/careers');
                return;
            }
            setCandidate(cData);

            // Fetch related data (interviews, tests, etc.)
            // Note: In a real app, we would have dedicated API methods for these using the token
            // For now, we'll simulate fetching based on candidate ID
            // Since this is client-side, we assume the token provides enough context to the backend
        } catch (error) {
            console.error("Lỗi tải portal:", error);
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <div className="h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
        );
    }

    if (!candidate) return null;

    const stages = [
        { name: 'Nộp hồ sơ', status: 'completed', date: candidate.created_at },
        { name: 'Duyệt hồ sơ', status: candidate.status !== 'New' ? 'completed' : 'current' },
        { name: 'Phỏng vấn', status: ['Interview', 'Offer', 'Hired'].includes(candidate.status || '') ? 'completed' : candidate.status === 'Shortlist' ? 'current' : 'pending' },
        { name: 'Thử việc / Offer', status: ['Offer', 'Hired'].includes(candidate.status || '') ? 'completed' : candidate.status === 'Interview' ? 'current' : 'pending' }
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-10 py-6 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center font-black rotate-3">T</div>
                    <div>
                        <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest">Candidate Portal</h1>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Chào mừng, {candidate.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 uppercase tracking-widest">
                        Status: {candidate.status}
                    </span>
                    <button onClick={() => router.push('/careers')} className="text-xs font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest px-4 py-2 hover:bg-slate-50 rounded-xl transition-all">
                        Đăng xuất
                    </button>
                </div>
            </header>

            <main className="flex-1 max-w-6xl mx-auto w-full p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Timeline & Info */}
                <div className="lg:col-span-2 space-y-10">
                    {/* Welcome Card */}
                    <div className="bg-slate-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32"></div>
                        <div className="relative z-10 space-y-4">
                            <h2 className="text-4xl font-black tracking-tight">Xin chào, {candidate.name.split(' ').pop()}! 👋</h2>
                            <p className="text-slate-400 font-bold text-lg leading-relaxed">
                                Cảm ơn bạn đã lựa chọn TalentOS. Dashboard này sẽ giúp bạn theo dõi toàn bộ hành trình trở thành một phần của đội ngũ chúng tôi.
                            </p>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-10">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                            <Zap className="w-4 h-4 text-emerald-500" /> Trạng thái hồ sơ
                        </h3>
                        
                        <div className="relative flex justify-between">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 -z-10"></div>
                            {stages.map((s, i) => (
                                <div key={i} className="flex flex-col items-center gap-4 bg-white relative px-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${s.status === 'completed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : s.status === 'current' ? 'bg-white border-4 border-emerald-500 text-emerald-500 shadow-xl' : 'bg-slate-50 text-slate-200 border-2 border-slate-100'}`}>
                                        {s.status === 'completed' ? <CheckCircle2 size={24} /> : <span className="text-lg font-black">{i + 1}</span>}
                                    </div>
                                    <div className="text-center">
                                        <p className={`text-[11px] font-black uppercase tracking-widest ${s.status === 'completed' ? 'text-slate-900' : s.status === 'current' ? 'text-emerald-500' : 'text-slate-300'}`}>
                                            {s.name}
                                        </p>
                                        {s.date && <p className="text-[9px] font-bold text-slate-400 mt-1">{new Date(s.date).toLocaleDateString('vi-VN')}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pending Tasks */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nhiệm vụ cần thực hiện</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Card: Test */}
                            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-emerald-100 shadow-xl shadow-emerald-500/5 flex flex-col justify-between group hover:border-emerald-500 transition-all">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                        <Trophy size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Kiểm tra năng lực</h4>
                                        <p className="text-xs font-bold text-slate-400">Yêu cầu hoàn thành trước khi phỏng vấn</p>
                                    </div>
                                </div>
                                <button className="mt-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 group-hover:bg-emerald-500 transition-all">
                                    Thực hiện ngay <ArrowRight size={14} />
                                </button>
                            </div>

                            {/* Card: Documents */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col justify-between opacity-50 grayscale cursor-not-allowed">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-2xl flex items-center justify-center">
                                        <ShieldCheck size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Onboarding</h4>
                                        <p className="text-xs font-bold text-slate-400">Sẽ được mở sau khi bạn nhận offer</p>
                                    </div>
                                </div>
                                <button disabled className="mt-8 py-4 bg-slate-50 text-slate-300 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                                    Đang khóa 🔒
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Interaction & Contacts */}
                <div className="space-y-10">
                    {/* Interview Card */}
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lịch phỏng vấn sắp tới</h4>
                        
                        <div className="flex flex-col items-center justify-center py-10 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center gap-4">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-200">
                                <Calendar size={32} />
                            </div>
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest max-w-[140px]">Chưa có lịch phỏng vấn được đặt</p>
                        </div>
                        
                        <div className="pt-4 border-t border-slate-50">
                            <div className="p-6 bg-emerald-50 rounded-[2rem] flex items-center gap-4">
                                <Mail size={20} className="text-emerald-500 shrink-0" />
                                <p className="text-[10px] font-bold text-emerald-800 leading-relaxed">
                                    Mọi thông báo sẽ được gửi đồng thời về địa chỉ email của bạn.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Support Card */}
                    <div className="bg-slate-900 p-8 rounded-[3rem] text-white space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                                <Users size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-black uppercase tracking-widest">Hỗ trợ 24/7</h4>
                                <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Ban Nhân sự TalentOS</p>
                            </div>
                        </div>
                        <p className="text-xs text-white/60 font-medium leading-relaxed">
                            Nếu bạn có bất kỳ thắc mắc nào về quy trình tuyển dụng, đừng ngần ngại liên hệ với chúng tôi.
                        </p>
                        <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer group">
                                <span className="text-xs font-bold">Hotline HR</span>
                                <span className="text-xs font-black text-emerald-400 group-hover:scale-105 transition-transform">090 123 4567</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer group">
                                <span className="text-xs font-bold">Email hỗ trợ</span>
                                <span className="text-xs font-black text-blue-400 group-hover:scale-105 transition-transform">hr@talentos.vn</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="py-12 px-10 border-t border-slate-100 flex justify-between items-center bg-white">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">© 2026 TalentOS • Hệ thống quản trị nhân tài toàn cầu</p>
                <div className="flex gap-6">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-emerald-500 cursor-pointer">Bảo mật</span>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-emerald-500 cursor-pointer">Điều khoản</span>
                </div>
            </footer>
        </div>
    );
}

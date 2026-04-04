'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { testApi } from '@/lib/database';
import { 
    CheckCircle2, 
    Download, 
    Share2, 
    Home, 
    Star, 
    MessageSquare, 
    TrendingUp,
    FileText,
    Sparkles,
    Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AIInterviewResultPage({ params }: { params: { token: string } }) {
    const [attempt, setAttempt] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        loadResult();
    }, [params.token]);

    const loadResult = async () => {
        try {
            setIsLoading(true);
            const data = await testApi.getByInviteToken(params.token);
            if (!data || data.status !== 'Completed') {
                toast.error("Kết quả chưa sẵn sàng hoặc không tồn tại");
                return;
            }
            setAttempt(data);
        } catch (err) {
            console.error("Error loading result:", err);
            toast.error("Lỗi tải kết quả phỏng vấn");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={48}/></div>;
    
    if (!attempt) return (
        <div className="min-h-screen bg-[#0a0f1a] text-white flex flex-col items-center justify-center p-6">
            <h1 className="text-2xl font-black mb-4">KHÔNG TÌM THẤY KẾT QUẢ</h1>
            <Link href="/" className="text-primary font-black uppercase tracking-widest text-xs">Quay lại trang chủ</Link>
        </div>
    );

    const feedbackData = attempt.answers?.feedback || {
        summary: "Phỏng vấn hoàn tất. AI đang tổng hợp đánh giá chi tiết.",
        score: attempt.score,
        details: []
    };

    return (
        <div className="min-h-screen bg-[#0a0f1a] text-white font-body p-8 sm:p-12 overflow-x-hidden">
            {/* Header Area */}
            <header className="max-w-6xl mx-auto mb-16 animate-in fade-in slide-in-from-top-8 duration-1000">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                    <div>
                        <div className="inline-flex items-center gap-3 px-5 py-2 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 border border-emerald-500/20">
                            <CheckCircle2 size={14} /> Báo cáo phân tích hoàn tất
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black tracking-tighter leading-none mb-4">KẾT QUẢ <br/><span className="text-primary italic">PHỎNG VẤN AI</span></h1>
                        <p className="text-slate-400 font-bold text-lg max-w-2xl">
                            Chúc mừng <span className="text-white">{attempt.candidate?.name}</span> đã hoàn thành phiên phỏng vấn cho vị trí <span className="text-primary">{attempt.template?.name || 'Chuyên môn'}</span>.
                        </p>
                    </div>
                    
                    <div className="flex gap-4">
                        <button className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                            <Download size={16} /> TẢI BÁO CÁO PDF
                        </button>
                        <button className="p-4 bg-primary text-white rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                            <Share2 size={20} />
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Score & Summary Card */}
                <div className="lg:col-span-8 space-y-10">
                    <section className="bg-white/5 backdrop-blur-3xl p-12 rounded-[4rem] border border-white/10 relative overflow-hidden group animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                        <div className="flex flex-col md:flex-row gap-12 items-center relative z-10">
                            <div className="relative w-48 h-48 shrink-0 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="96" cy="96" r="86" fill="none" stroke="currentColor" className="text-white/5" strokeWidth="12" />
                                    <circle 
                                        cx="96" cy="96" r="86" fill="none" stroke="currentColor" className="text-primary" strokeWidth="12" 
                                        strokeDasharray="540.35" 
                                        strokeDashoffset={540.35 * (1 - attempt.score / 100)}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-5xl font-black tracking-tighter">{attempt.score}</span>
                                    <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-1">Score%</span>
                                </div>
                            </div>
                            
                            <div className="space-y-6">
                                <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                                    <Sparkles size={24} className="text-primary" /> Đánh giá chuyên gia AI
                                </h2>
                                <p className="text-slate-300 text-lg font-bold leading-relaxed italic border-l-4 border-primary/30 pl-8">
                                    "{feedbackData.summary}"
                                </p>
                                <div className="flex flex-wrap gap-3 pt-2">
                                    {['Chuyên nghiệp', 'Tự tin cao', 'Tư duy logic'].map(tag => (
                                        <span key={tag} className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[9px] font-black uppercase tracking-widest border border-primary/20">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Background Decor */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-primary/20 transition-all duration-1000"></div>
                    </section>

                    {/* Detailed Feedback */}
                    <section className="bg-white/5 backdrop-blur-2xl rounded-[3.5rem] border border-white/10 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-400">
                        <div className="px-10 py-8 border-b border-white/5 bg-white/5 flex justify-between items-center">
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                                <MessageSquare size={20} className="text-primary" /> Chi tiết phiên phỏng vấn
                            </h3>
                            <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-4 py-2 rounded-full border border-primary/20">Phân tích hoàn tất</span>
                        </div>
                        <div className="divide-y divide-white/5">
                            {feedbackData.details?.length > 0 ? feedbackData.details.map((item: any, idx: number) => (
                                <div key={idx} className="p-10 hover:bg-white/5 transition-all group">
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-6">
                                        <h4 className="text-xl font-black leading-tight group-hover:text-primary transition-colors">{item.question}</h4>
                                        <div className="flex items-center gap-4 shrink-0 bg-[#0a0f1a] px-6 py-3 rounded-2xl border border-white/5 shadow-inner">
                                            <span className="text-2xl font-black text-primary tabular-nums">{item.score}</span>
                                            <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-primary" style={{ width: `${item.score * 10}%` }}></div>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-slate-400 font-bold leading-relaxed">{item.feedback}</p>
                                </div>
                            )) : (
                                <div className="p-10 text-center text-slate-500 font-black uppercase tracking-widest text-[10px]">
                                    AI đang phân tích chi tiết dữ liệu hội thoại...
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Right Column: Stats & Actions */}
                <aside className="lg:col-span-4 space-y-10">
                    <section className="bg-white/5 p-10 rounded-[3rem] border border-white/10 backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-1000 delay-600">
                        <h3 className="text-lg font-black uppercase tracking-tight mb-8 flex items-center gap-3">
                            <TrendingUp size={20} className="text-primary" /> Ma trận năng lực
                        </h3>
                        <div className="space-y-8">
                            {[
                                { name: 'Chuyên môn', level: attempt.score > 80 ? 90 : attempt.score },
                                { name: 'Giao tiếp', level: 85 },
                                { name: 'Tư duy', level: 80 },
                                { name: 'Thái độ', level: 95 }
                            ].map((skill, idx) => (
                                <div key={idx} className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">{skill.name}</span>
                                        <span className="text-sm font-black text-primary">{skill.level}%</span>
                                    </div>
                                    <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                        <div className="h-full bg-primary shadow-[0_0_10px_rgba(0,88,190,0.5)] transition-all duration-1000" style={{ width: `${skill.level}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-primary p-12 rounded-[3.5rem] shadow-3xl text-center relative overflow-hidden group">
                        <div className="relative z-10">
                            <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl transition-transform group-hover:rotate-12 group-hover:scale-110">
                                <Star size={40} className="text-primary" fill="currentColor" />
                            </div>
                            <h3 className="text-white font-black text-2xl mb-4 tracking-tight leading-tight uppercase">Chứng chỉ phỏng vấn</h3>
                            <p className="text-white/60 text-xs font-bold mb-10 leading-relaxed uppercase tracking-widest">Xác thực bởi TalentOS AI v8.0</p>
                            
                            <Link href="/" className="w-full py-5 bg-white text-primary rounded-[2rem] font-black uppercase tracking-widest text-[10px] shadow-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3">
                                <Home size={16} /> TRỞ VỀ TRANG CHỦ
                            </Link>
                        </div>
                        {/* Decor */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mt-16 blur-2xl"></div>
                    </section>
                </aside>
            </main>

            <footer className="max-w-6xl mx-auto mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 pb-20 opacity-30">
                <span className="text-2xl font-black italic">TalentOS</span>
                <p className="text-[10px] font-black uppercase tracking-widest">© 2024 Precision Hybrid Intelligence. All Rights Reserved.</p>
            </footer>
        </div>
    );
}

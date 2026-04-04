'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { testApi } from '@/lib/database';
import { 
    Sparkles, 
    Calendar, 
    Clock, 
    User, 
    ShieldCheck, 
    ArrowRight,
    Loader2,
    AlertCircle,
    Mic,
    Video
} from 'lucide-react';
import { format, isAfter, isBefore, addMinutes } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function AIInterviewEntryPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');
    
    const [attempt, setAttempt] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        if (!token) {
            setError("Thiếu mã xác thực phỏng vấn");
            setIsLoading(false);
            return;
        }
        loadAttempt();
        
        // Cập nhật đồng hồ mỗi giây
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [token]);

    const loadAttempt = async () => {
        try {
            setIsLoading(true);
            const data = await testApi.getByInviteToken(token!);
            if (!data) {
                setError("Mã phỏng vấn không hợp lệ hoặc đã hết hạn");
            } else {
                // Nếu đã hoàn thành, chuyển hướng luôn sang trang kết quả
                if (data.status === 'Completed') {
                    router.push(`/ai-interview/result/${token}`);
                    return;
                }
                setAttempt(data);
            }
        } catch (err) {
            setError("Có lỗi xảy ra khi xác thực thông tin");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center text-white p-6">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-6" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Đang xác thực phiên phỏng vấn...</p>
            </div>
        );
    }

    if (error || !attempt) {
        return (
            <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center text-white p-6">
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-8 border border-red-500/20">
                    <AlertCircle className="text-red-500" size={40} />
                </div>
                <h1 className="text-2xl font-black uppercase mb-4 tracking-tight">CÓ LỖI XẢY RA</h1>
                <p className="text-slate-400 text-center max-w-md font-bold mb-10">{error}</p>
                <button 
                    onClick={() => window.location.reload()}
                    className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                    THỬ LẠI
                </button>
            </div>
        );
    }

    const scheduledDate = new Date(attempt.scheduled_at);
    const fifteenMinsBefore = addMinutes(scheduledDate, -15);
    const fifteenMinsAfter = addMinutes(scheduledDate, 15);
    
    const isTooEarly = isBefore(currentTime, fifteenMinsBefore);
    const isTooLate = isAfter(currentTime, fifteenMinsAfter);
    const canEnter = !isTooEarly && !isTooLate;

    return (
        <div className="min-h-screen bg-[#0a0f1a] text-white font-body selection:bg-primary selection:text-white flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] -ml-64 -mb-64 animate-pulse"></div>

            <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
                {/* Left Side: Info */}
                <div className="space-y-12 animate-in fade-in slide-in-from-left-8 duration-1000">
                    <div>
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-8 backdrop-blur-md">
                            <Sparkles className="text-primary" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">TalentOS AI Interview Center</span>
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black leading-tight tracking-tighter mb-4">
                            CHÀO MỪNG <br />
                            <span className="text-primary uppercase">{attempt.candidate?.name?.split(' ').pop()}</span>
                        </h1>
                        <p className="text-slate-400 font-bold text-lg max-w-md leading-relaxed">
                            Vui lòng chuẩn bị thiết bị và kết nối mạng ổn định trước khi bước vào phòng phỏng vấn ảo.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <div className="flex items-center gap-5 group">
                            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-500">
                                <Calendar className="text-primary" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Ngày phỏng vấn</p>
                                <p className="text-lg font-black">{format(scheduledDate, "dd 'Tháng' M, yyyy", { locale: vi })}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-5 group">
                            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-500">
                                <Clock className="text-primary" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Thời gian bắt đầu</p>
                                <p className="text-lg font-black">{format(scheduledDate, "HH:mm '•' eeee", { locale: vi })}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-5 group">
                            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-500">
                                <ShieldCheck className="text-primary" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Vị trí phỏng vấn</p>
                                <p className="text-lg font-black">{attempt.template?.name || 'Chuyên viên chuyên môn'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Action Card */}
                <div className="bg-white/5 backdrop-blur-3xl p-10 lg:p-12 rounded-[4rem] border border-white/10 shadow-3xl animate-in fade-in slide-in-from-right-8 duration-1000 delay-300 relative group">
                    <div className="absolute inset-0 bg-primary/5 rounded-[4rem] opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                    
                    <div className="relative z-10 text-center space-y-10">
                        <div className="w-24 h-24 bg-[#0a0f1a] rounded-[2.5rem] flex items-center justify-center mx-auto border border-white/10 shadow-2xl relative">
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#0a0f1a] animate-pulse"></div>
                            <User className="text-white/20" size={40} />
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xl font-black uppercase tracking-tight">SẴN SÀNG CHƯA?</h3>
                            <div className="flex gap-4 justify-center">
                                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40">
                                    <Mic size={14} className="text-emerald-500" /> Micro Ready
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40">
                                    <Video size={14} className="text-emerald-500" /> Camera Ready
                                </div>
                            </div>
                        </div>

                        {isTooEarly && (
                            <div className="bg-amber-500/10 p-8 rounded-3xl border border-amber-500/20 animate-in zoom-in duration-300">
                                <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-3">Vui lòng đợi...</p>
                                <p className="text-4xl font-black tabular-nums tracking-tighter text-amber-500">
                                    {format(scheduledDate, "HH:mm")}
                                </p>
                                <p className="text-[11px] font-bold text-slate-400 mt-4 leading-relaxed">
                                    Hệ thống chỉ mở trước giờ hẹn 15 phút. <br/>
                                    Vui lòng quay lại sau ít phút nữa.
                                </p>
                            </div>
                        )}

                        {isTooLate && (
                            <div className="bg-red-500/10 p-8 rounded-3xl border border-red-500/20 animate-in zoom-in duration-300">
                                <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] mb-3">Đã quá giờ tham gia</p>
                                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle className="text-red-500" size={32} />
                                </div>
                                <p className="text-sm font-bold text-white px-4">
                                    Thời gian vào phòng phỏng vấn đã kết thúc (Giới hạn trễ 15 phút).
                                </p>
                                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mt-6 bg-red-500/10 py-3 rounded-xl border border-red-500/10">
                                    Liên hệ bộ phận nhân sự để được hỗ trợ
                                </p>
                            </div>
                        )}

                        {canEnter && (
                            <button 
                                onClick={() => router.push(`/ai-interview/session/${token}`)}
                                className="w-full py-8 bg-primary hover:opacity-90 text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-primary/30 transition-all active:scale-95 flex items-center justify-center gap-4 group"
                            >
                                VÀO PHÒNG NGAY
                                <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </button>
                        )}

                        <p className="text-[9px] font-black text-white/10 uppercase tracking-[0.4em]">Được bảo mật bởi TalentOS AI Security Engine v8</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

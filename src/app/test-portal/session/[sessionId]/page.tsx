'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { testApi, testSessionApi } from '@/lib/database';
import { TestSession, TestAttempt, TestQuestion } from '@/lib/types';
import { 
    Globe, 
    Lock, 
    Users, 
    Calendar, 
    Zap, 
    AlertTriangle, 
    Loader2, 
    CheckCircle2, 
    User, 
    Mail, 
    Phone,
    ArrowRight,
    ShieldAlert
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function SessionPortalPage() {
    const { sessionId } = useParams();
    const router = useRouter();
    const [session, setSession] = useState<(TestSession & { template: any }) | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState<'register' | 'test' | 'completed' | 'error'>('register');
    const [errorMsg, setErrorMsg] = useState('');
    
    // Registration form
    const [regData, setRegData] = useState({
        name: '',
        email: '',
        phone: '',
        accessCode: ''
    });

    // Test execution state
    const [attemptId, setAttemptId] = useState<string | null>(null);
    const [questions, setQuestions] = useState<TestQuestion[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAutoSaving, setIsAutoSaving] = useState(false);
    const [score, setScore] = useState(0);

    // Anti-cheat warnings
    const [cheatWarnings, setCheatWarnings] = useState(0);

    useEffect(() => {
        if (sessionId) loadSession();
    }, [sessionId]);

    async function loadSession() {
        try {
            setIsLoading(true);
            const data = await testSessionApi.getSession(sessionId as string);
            if (!data) {
                setErrorMsg("Đợt thi không tồn tại hoặc đã bị xóa.");
                setView('error');
                return;
            }

            if (!data.is_active) {
                setErrorMsg("Đợt thi này hiện đang đóng.");
                setView('error');
                return;
            }

            // Check time
            const now = new Date();
            if (data.start_at && new Date(data.start_at) > now) {
                setErrorMsg(`Đợt thi chưa bắt đầu. Thời gian bắt đầu: ${new Date(data.start_at).toLocaleString()}`);
                setView('error');
                return;
            }
            if (data.end_at && new Date(data.end_at) < now) {
                setErrorMsg("Đợt thi đã kết thúc.");
                setView('error');
                return;
            }

            setSession(data);
        } catch (error) {
            console.error("Error loading session:", error);
            setErrorMsg("Có lỗi xảy ra khi tải thông tin đợt thi.");
            setView('error');
        } finally {
            setIsLoading(false);
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!regData.name || !regData.email) {
            toast.error("Vui lòng điền họ tên và email");
            return;
        }

        if (session?.access_code && regData.accessCode !== session.access_code) {
            toast.error("Mã truy cập không chính xác");
            return;
        }

        try {
            setIsLoading(true);
            // Create a public attempt
            const attempt: any = {
                template_id: session!.template_id,
                session_id: session!.id,
                candidate_id: 'PUBLIC', // Placeholder for public sessions
                candidate_info: {
                    name: regData.name,
                    email: regData.email,
                    phone: regData.phone
                },
                status: 'In Progress',
                started_at: new Date().toISOString()
            };

            const created = await testApi.createAttempt(attempt);
            // Fetch questions to start test
            const sessionData = await testSessionApi.getSession(session!.id);
            if (sessionData?.template?.questions) {
                setQuestions(sessionData.template.questions);
            }
            
            setAttemptId(created.id);
            setTimeLeft(session!.template.duration_minutes * 60);
            setView('test');
            toast.success("Bắt đầu bài thi. Chúc bạn may mắn!");
            
            // Start anti-cheat
            setupAntiCheat();
        } catch (error) {
            console.error("Register error:", error);
            toast.error("Lỗi khi tham gia đợt thi");
        } finally {
            setIsLoading(false);
        }
    };

    const setupAntiCheat = () => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                setCheatWarnings(prev => {
                    const next = prev + 1;
                    if (next >= 3) {
                        toast.error("CẢNH BÁO: Vi phạm quy chế thi. Bạn đã rời khỏi phòng thi quá 3 lần.");
                    } else {
                        toast.error("LƯU Ý: Không được rời khỏi tab làm bài thi.");
                    }
                    return next;
                });
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    };

    // Timer logic
    useEffect(() => {
        if (view !== 'test' || timeLeft <= 0) {
            if (view === 'test' && timeLeft <= 0) handleSubmitTest();
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [view, timeLeft]);

    // Auto-save logic
    useEffect(() => {
        if (view !== 'test' || !attemptId || Object.keys(answers).length === 0) return;

        const saveTimeout = setTimeout(async () => {
            try {
                setIsAutoSaving(true);
                await testApi.updateAttemptStatus(attemptId, 'In Progress', 0, answers);
            } catch (error) {
                console.error("Auto-save failed:", error);
            } finally {
                setIsAutoSaving(false);
            }
        }, 3000); // 3-second debounce

        return () => clearTimeout(saveTimeout);
    }, [answers, attemptId, view]);

    const handleSubmitTest = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            // Scoring logic
            let correctCount = 0;
            questions.forEach(q => {
                const answer = answers[q.id];
                if (q.type === 'Multiple Choice' || q.type === 'True/False') {
                    if (answer !== undefined && parseInt(answer) === q.options?.correct_index) correctCount++;
                } else if (q.type === 'Fill-in-the-blanks') {
                    if (answer?.toLowerCase().trim() === q.correct_answer?.toLowerCase().trim()) correctCount++;
                }
                // Matching, Case Study, coding need manual or complex scoring
            });

            const finalScore = Math.round((correctCount / questions.length) * 100);
            setScore(finalScore);

            await testApi.updateAttemptStatus(attemptId!, 'Completed', finalScore, answers);
            setView('completed');
            toast.success("Bài thi đã được nộp thành công!");
        } catch (error) {
            console.error("Submit error:", error);
            toast.error("Lỗi khi nộp bài");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading && view === 'register') {
        return (
            <div className="h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
        );
    }

    if (view === 'error') {
        return (
            <div className="h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-rose-50/30">
                <div className="w-full max-w-lg bg-white rounded-[3rem] shadow-2xl border border-rose-100 p-12 text-center space-y-8 animate-in zoom-in-95 duration-500">
                    <div className="w-24 h-24 bg-rose-100 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto">
                        <ShieldAlert size={48} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-2">Thông báo</h1>
                        <p className="text-slate-500 font-bold leading-relaxed">{errorMsg}</p>
                    </div>
                    <button 
                        onClick={() => router.push('/career')}
                        className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
                    >
                        Quay lại trang chủ
                    </button>
                </div>
            </div>
        );
    }

    if (view === 'register' && session) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-emerald-50/40">
                <div className="w-full max-w-4xl bg-white rounded-[4rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col md:flex-row animate-in slide-in-from-bottom-5 duration-700">
                    {/* Info Side */}
                    <div className="md:w-[40%] bg-slate-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        
                        <div className="z-10">
                            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-10 border border-white/10">
                                <Globe className="text-emerald-400" size={32} />
                            </div>
                            <h1 className="text-3xl font-black uppercase tracking-tight mb-4 leading-tight">{session.name}</h1>
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-12">Portal Bài thi công khai • TalentOS</p>
                            
                            <div className="space-y-8">
                                <div className="flex gap-4 items-center">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                                        <Users className="text-emerald-500" size={18} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Thời lượng</div>
                                        <div className="text-sm font-black">{session.template.duration_minutes} Phút</div>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-center">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                                        <Calendar className="text-emerald-500" size={18} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Thời hạn</div>
                                        <div className="text-sm font-black">{session.end_at ? new Date(session.end_at).toLocaleDateString() : 'Không thời hạn'}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="z-10 bg-white/5 backdrop-blur-sm p-6 rounded-3xl border border-white/10">
                            <div className="flex items-center gap-3 text-emerald-400 mb-2">
                                <ShieldAlert size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Lưu ý bảo mật</span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Hệ thống có tính năng giám sát Tab. Việc chuyển tab hoặc thu nhỏ trình duyệt quá 3 lần sẽ bị ghi nhận vào báo cáo gửi nhân sự.</p>
                        </div>
                    </div>

                    {/* Form Side */}
                    <div className="flex-1 p-16">
                        <div className="mb-12">
                            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Xác nhận tham gia</h2>
                            <p className="text-slate-400 text-sm font-bold">Vui lòng cung cấp thông tin để định danh bài thi của bạn.</p>
                        </div>

                        <form onSubmit={handleRegister} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và Tên</label>
                                    <div className="relative">
                                        <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input 
                                            required
                                            type="text"
                                            value={regData.name}
                                            onChange={(e) => setRegData({...regData, name: e.target.value})}
                                            placeholder="Vd: Nguyễn Văn A"
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 pl-14 pr-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                                    <div className="relative">
                                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input 
                                            type="tel"
                                            value={regData.phone}
                                            onChange={(e) => setRegData({...regData, phone: e.target.value})}
                                            placeholder="Vd: 0912..."
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 pl-14 pr-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Địa chỉ Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input 
                                        required
                                        type="email"
                                        value={regData.email}
                                        onChange={(e) => setRegData({...regData, email: e.target.value})}
                                        placeholder="Vd: example@gmail.com"
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 pl-14 pr-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {session.access_code && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mã truy cập (Passcode)</label>
                                    <div className="relative">
                                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input 
                                            required
                                            type="text"
                                            value={regData.accessCode}
                                            onChange={(e) => setRegData({...regData, accessCode: e.target.value})}
                                            placeholder="Nhập mã truy cập để tiếp tục..."
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 pl-14 pr-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all uppercase"
                                        />
                                    </div>
                                </div>
                            )}

                            <button 
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-6 bg-emerald-500 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 active:scale-[0.98]"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />}
                                Bắt đầu bài thi ngay
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    if (view === 'test' && session) {
        const question = questions[currentIdx];
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;

        return (
            <div className="h-screen bg-white flex flex-col font-sans overflow-hidden">
                {/* Header */}
                <header className="px-10 py-6 border-b border-slate-50 flex items-center justify-between shrink-0 bg-white">
                    <div className="flex items-center gap-8">
                        <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/20 rotate-3">
                            <Zap size={24} fill="white" />
                        </div>
                        <div>
                            <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest">{session.name}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sinh viên: {regData.name}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-10">
                        <div className={`flex flex-col items-end ${timeLeft < 300 ? 'text-rose-500' : 'text-slate-900'}`}>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Thời gian còn lại</div>
                            <div className="text-3xl font-black tabular-nums font-mono">
                                {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                            </div>
                        </div>
                        <button 
                            onClick={() => { if(window.confirm("Bạn có chắc chắn muốn nộp bài?")) handleSubmitTest(); }}
                            className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-xl active:scale-[0.95]"
                        >
                            Nộp bài
                        </button>
                    </div>
                </header>

                <div className="flex-1 flex overflow-hidden">
                    {/* Navigation Sidebar */}
                    <div className="w-96 bg-slate-50 p-10 overflow-y-auto border-r border-slate-100 flex flex-col">
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Danh sách câu hỏi</h3>
                                <div className="grid grid-cols-5 gap-3">
                                    {questions.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentIdx(idx)}
                                            className={`aspect-square rounded-xl text-xs font-black transition-all flex items-center justify-center border-2 ${currentIdx === idx ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : answers[questions[idx].id] !== undefined ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-400 border-white hover:border-slate-300'}`}
                                        >
                                            {idx + 1}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiến độ hoàn thành</span>
                                    <span className="text-sm font-black text-slate-900">{Math.round((Object.keys(answers).length / questions.length) * 100)}%</span>
                                </div>
                                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-emerald-500 transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                                        style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {cheatWarnings > 0 && (
                            <div className="mt-8 bg-rose-50 border border-rose-100 p-6 rounded-3xl">
                                <div className="flex items-center gap-3 text-rose-500 mb-2">
                                    <AlertTriangle size={18} />
                                    <span className="text-xs font-black uppercase tracking-widest">Cảnh báo vi phạm</span>
                                </div>
                                <p className="text-[11px] text-rose-600 font-bold">Bạn đã rời khỏi tab {cheatWarnings} lần. Vui lòng tập trung làm bài thi!</p>
                            </div>
                        )}

                        <div className="mt-auto pt-10 border-t border-slate-200">
                            <div className="bg-slate-900 rounded-3xl p-6 text-white text-center">
                                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                                    <ShieldAlert className="text-emerald-400" size={18} />
                                </div>
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Giám sát bởi</div>
                                <div className="text-xs font-black tracking-widest">ANTI-CHEAT ENGINE 2.0</div>
                            </div>
                        </div>
                    </div>

                    {/* Question Content */}
                    <main className="flex-1 bg-white p-20 overflow-y-auto">
                        <div className="max-w-4xl mx-auto space-y-12">
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <span className="px-5 py-2 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                        Câu hỏi {currentIdx + 1} / {questions.length}
                                    </span>
                                    <span className="px-5 py-2 bg-slate-100 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-widest">
                                        {question.type}
                                    </span>
                                </div>
                                <h2 className="text-3xl font-black text-slate-900 leading-tight">
                                    {question.content}
                                </h2>
                            </div>

                            <div className="space-y-6">
                                {(question.type === 'Multiple Choice' || question.type === 'True/False') && (
                                    <div className="grid grid-cols-1 gap-4">
                                        {question.options?.options?.map((option: string, idx: number) => (
                                            <button 
                                                key={idx}
                                                onClick={() => setAnswers({...answers, [question.id]: idx})}
                                                className={`w-full p-10 rounded-[2.5rem] border-2 text-left transition-all flex items-center gap-8 group relative overflow-hidden ${answers[question.id] === idx ? 'bg-white border-emerald-500 shadow-2xl shadow-emerald-200/50 scale-[1.01]' : 'bg-slate-50 border-transparent hover:bg-white hover:border-slate-200'}`}
                                            >
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${answers[question.id] === idx ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 shadow-sm'}`}>
                                                    {String.fromCharCode(65 + idx)}
                                                </div>
                                                <span className={`text-xl font-bold ${answers[question.id] === idx ? 'text-slate-900' : 'text-slate-600'}`}>
                                                    {option}
                                                </span>
                                                {answers[question.id] === idx && (
                                                    <div className="ml-auto w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                                                        <CheckCircle2 size={24} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {question.type === 'Fill-in-the-blanks' && (
                                    <div className="space-y-4">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nhập đáp án của bạn</div>
                                        <input 
                                            type="text"
                                            value={answers[question.id] || ''}
                                            onChange={(e) => setAnswers({...answers, [question.id]: e.target.value})}
                                            placeholder="Gõ câu trả lời tại đây..."
                                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-[2.5rem] p-10 text-2xl font-black text-slate-900 outline-none transition-all shadow-inner"
                                        />
                                    </div>
                                )}

                                {question.type === 'Matching' && (
                                    <div className="grid grid-cols-2 gap-8">
                                        {/* Simplified Matching UI for demo */}
                                        <div className="space-y-4">
                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cột A</div>
                                            {question.options.matching_left.map((item: string, i: number) => (
                                                <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-slate-700">{i+1}. {item}</div>
                                            ))}
                                        </div>
                                        <div className="space-y-4">
                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đáp án khớp (1,2,3...)</div>
                                            {question.options.matching_right.map((_: string, i: number) => (
                                                <input 
                                                    key={i}
                                                    type="text"
                                                    onChange={(e) => {
                                                        const current = answers[question.id] || {};
                                                        setAnswers({...answers, [question.id]: {...current, [i]: e.target.value}});
                                                    }}
                                                    placeholder={`Nối với mục...`}
                                                    className="w-full p-6 bg-white border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:border-emerald-500"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {(question.type === 'Case Study' || question.type === 'Coding') && (
                                    <textarea 
                                        className="w-full h-80 bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-[2.5rem] p-10 text-lg font-bold text-slate-700 outline-none transition-all shadow-inner resize-none"
                                        placeholder="Nhập nội dung bài làm của bạn..."
                                        value={answers[question.id] || ''}
                                        onChange={(e) => setAnswers({...answers, [question.id]: e.target.value})}
                                    />
                                )}
                            </div>

                            <div className="pt-16 flex justify-between">
                                <button 
                                    disabled={currentIdx === 0}
                                    onClick={() => setCurrentIdx(prev => prev - 1)}
                                    className="px-12 py-5 bg-white border-2 border-slate-100 text-slate-400 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 hover:border-slate-200 transition-all disabled:opacity-0 flex items-center gap-3"
                                >
                                    <ArrowRight className="rotate-180" size={18} /> Câu trước
                                </button>
                                
                                {currentIdx < questions.length - 1 ? (
                                    <button 
                                        onClick={() => setCurrentIdx(prev => prev + 1)}
                                        className="px-12 py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-2xl flex items-center gap-3 active:scale-[0.98]"
                                    >
                                        Câu tiếp theo <ArrowRight size={18} />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => { if(window.confirm("Bạn đã hoàn thành câu hỏi cuối cùng. Nộp bài?")) handleSubmitTest(); }}
                                        className="px-14 py-5 bg-emerald-500 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-2xl shadow-emerald-500/20 flex items-center gap-3 active:scale-[0.98]"
                                    >
                                        Nộp bài thi ngay <CheckCircle2 size={18} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    if (view === 'completed' && session) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-emerald-50 to-blue-50/20">
                <div className="w-full max-w-2xl bg-white rounded-[4rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-700">
                    <div className="p-20 text-center space-y-12">
                        <div className="w-32 h-32 bg-emerald-100 text-emerald-500 rounded-[2.5rem] flex items-center justify-center mx-auto rotate-6 shadow-xl shadow-emerald-100/50">
                            <CheckCircle2 size={72} />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tight mb-4">Nộp bài thành công!</h1>
                            <p className="text-slate-400 font-bold leading-relaxed max-w-sm mx-auto">Cảm ơn bạn {regData.name} đã hoàn thành bài đánh giá. Hệ thống đã ghi nhận kết quả và gửi đến bộ phận tuyển dụng.</p>
                        </div>
                        
                        {session.template.settings.show_result_immediately && (
                            <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4">
                                    <Zap size={24} className="text-slate-200" />
                                </div>
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Kết quả sơ bộ</div>
                                <div className="text-7xl font-black text-slate-900 group-hover:scale-110 transition-transform">{score}<span className="text-slate-200 text-2xl ml-2">/100</span></div>
                                {session.template.settings.show_pass_fail && (
                                    <div className={`mt-6 inline-flex px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${score >= 50 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                        {score >= 50 ? 'Đạt tiêu chuẩn / PASSED' : 'Chưa đạt / FAILED'}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="pt-10 space-y-4">
                            <p className="text-slate-300 font-black uppercase tracking-widest text-[10px]">Portal đánh giá năng lực ứng viên TalentOS</p>
                            <button 
                                onClick={() => router.push('/career')}
                                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
                            >
                                Quay lại trang tuyển dụng
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null;
}

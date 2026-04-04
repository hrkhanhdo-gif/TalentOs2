'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { testApi } from '@/lib/database';
import { TestAttempt, TestQuestion } from '@/lib/types';
import { 
    Clock, 
    Send, 
    ChevronRight, 
    ChevronLeft, 
    Zap, 
    CheckCircle2, 
    Loader2, 
    AlertTriangle,
    Flag
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function TestPortalPage() {
    const { id } = useParams();
    const router = useRouter();
    const [attempt, setAttempt] = useState<(TestAttempt & { template: any, questions: TestQuestion[] }) | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState<'welcome' | 'testing' | 'completed' | 'expired'>('welcome');
    
    // Testing state
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isSavingAnswers, setIsSavingAnswers] = useState(false);
    const [cheatWarnings, setCheatWarnings] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [shuffledOptions, setShuffledOptions] = useState<Record<string, { options: string[], mapping: number[] }>>({});

    useEffect(() => {
        if (id) loadAttempt();
    }, [id]);

    async function loadAttempt() {
        try {
            setIsLoading(true);
            const data = await testApi.getAttempt(id as string);
            if (!data) {
                setStatus('expired');
                return;
            }
            setAttempt(data);
            
            // Khởi tạo xáo trộn đáp án nếu cần
            if (data.template.settings.randomize_options) {
                const newShuffled: Record<string, { options: string[], mapping: number[] }> = {};
                data.questions.forEach((q: TestQuestion) => {
                    if (q.type === 'Multiple Choice' && q.options?.options) {
                        const originalOptions = q.options.options;
                        const indices = originalOptions.map((_: any, i: number) => i);
                        const shuffledIndices = [...indices].sort(() => Math.random() - 0.5);
                        newShuffled[q.id] = {
                            options: shuffledIndices.map(i => originalOptions[i]),
                            mapping: shuffledIndices
                        };
                    }
                });
                setShuffledOptions(newShuffled);
            }

            if (data.status === 'Completed') setStatus('completed');
            else if (data.status === 'Expired') setStatus('expired');
            else if (data.status === 'In Progress') {
                // Tính toán thời gian còn lại nế đang làm dở
                const startTime = new Date(data.started_at!).getTime();
                const duration = data.template.duration_minutes * 60 * 1000;
                const now = Date.now();
                const remaining = Math.max(0, Math.floor((startTime + duration - now) / 1000));
                if (remaining <= 0) {
                    await testApi.updateAttemptStatus(id as string, 'Expired');
                    setStatus('expired');
                } else {
                    setTimeLeft(remaining);
                    setAnswers(data.answers || {});
                    setStatus('testing');
                }
            }
        } catch (error) {
            console.error("Error loading test:", error);
            toast.error("Không thể tải thông tin bài thi");
        } finally {
            setIsLoading(false);
        }
    }

    const startTest = async () => {
        try {
            await testApi.updateAttemptStatus(id as string, 'In Progress');
            setTimeLeft(attempt!.template.duration_minutes * 60);
            setStatus('testing');
        } catch (error) {
            toast.error("Không thể bắt đầu bài thi");
        }
    };

    const submitTest = useCallback(async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            // Tính điểm sơ bộ (cho trắc nghiệm)
            let score = 0;
            const questions = attempt!.questions;
            let correctCount = 0;

            questions.forEach(q => {
                const answer = answers[q.id];
                if (q.type === 'Multiple Choice') {
                    // Nếu có xáo trộn, phải tìm lại index gốc
                    let originalAnswerIndex = answer;
                    if (attempt?.template.settings.randomize_options && shuffledOptions[q.id]) {
                        originalAnswerIndex = shuffledOptions[q.id].mapping[answer];
                    }

                    if (answer !== undefined && originalAnswerIndex === q.options.correct_index) {
                        correctCount++;
                    }
                }
            });

            score = Math.round((correctCount / questions.length) * 100);

            await testApi.updateAttemptStatus(id as string, 'Completed', score, answers);
            setStatus('completed');
            toast.success("Bài thi đã được nộp thành công!");
        } catch (error) {
            console.error("Submit error:", error);
            toast.error("Lỗi khi nộp bài");
        } finally {
            setIsSubmitting(false);
        }
    }, [attempt, answers, id, isSubmitting, shuffledOptions]);

    // Anti-cheat logic
    useEffect(() => {
        if (status !== 'testing' || !attempt?.template.settings.anti_cheat) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                setCheatWarnings(prev => {
                    const next = prev + 1;
                    toast.error(`CẢNH BÁO GIAN LẬN (${next}): Bạn vừa rời khỏi trang thi. Hành vi này đã được ghi lại!`, {
                        duration: 5000,
                        icon: '⚠️'
                    });
                    
                    // Log to DB
                    testApi.updateAttemptStatus(id as string, 'In Progress', undefined, answers);
                    return next;
                });
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [status, attempt, id, answers]);

    // Debounced Auto-save
    useEffect(() => {
        if (status !== 'testing' || Object.keys(answers).length === 0) return;

        const timer = setTimeout(async () => {
            try {
                setIsSavingAnswers(true);
                await testApi.updateAttemptStatus(id as string, 'In Progress', undefined, answers);
                setLastSaved(new Date());
            } catch (err) {
                console.error("Auto-save failed");
            } finally {
                setIsSavingAnswers(false);
            }
        }, 3000); // 3 seconds delay

        return () => clearTimeout(timer);
    }, [answers, status, id]);

    // Timer effect
    useEffect(() => {
        if (status !== 'testing' || timeLeft <= 0) {
            if (status === 'testing' && timeLeft <= 0) submitTest();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [status, timeLeft, submitTest]);

    if (isLoading) {
        return (
            <div className="h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
        );
    }

    if (status === 'welcome' && attempt) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-emerald-50/30">
                <div className="w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-500">
                    <div className="p-12 text-center space-y-8">
                        <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 rotate-3">
                            <Zap size={48} fill="white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-2">{attempt.template.name}</h1>
                            <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Phòng thi trực tuyến TalentOS</p>
                        </div>
                        
                        <div className="bg-slate-50 rounded-3xl p-8 text-left space-y-6">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <AlertTriangle size={16} className="text-amber-500" /> Hướng dẫn làm bài
                            </h3>
                            <ul className="space-y-4 text-sm font-bold text-slate-600">
                                {attempt.template.settings.anti_cheat && (
                                    <li className="flex items-center gap-3 text-rose-500 font-black">
                                        <AlertTriangle size={16} />
                                        CHẾ ĐỘ CHỐNG GIAN LẬN: Hệ thống sẽ cảnh báo nếu bạn rời khỏi tab trình duyệt!
                                    </li>
                                )}
                                <li className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                    Bài thi gồm <strong>{attempt.questions.length} câu hỏi</strong>.
                                </li>
                                <li className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                    Thời gian làm bài: <strong>{attempt.template.duration_minutes} phút</strong>.
                                </li>
                                <li className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                    Hệ thống tự động lưu bài mỗi 3 giây & nộp bài khi hết giờ.
                                </li>
                                <li className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                    Đảm bảo kết nối mạng ổn định trong suốt quá trình làm bài.
                                </li>
                            </ul>
                        </div>

                        <button 
                            onClick={startTest}
                            className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] hover:bg-blue-600 transition-all shadow-xl active:scale-[0.98]"
                        >
                            Bắt đầu làm bài ngay
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'testing' && attempt) {
        const question = attempt.questions[currentQuestionIndex];
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;

        return (
            <div className="h-screen bg-slate-50 flex flex-col font-sans">
                {/* Header Portan */}
                <header className="bg-white border-b border-slate-100 px-10 py-5 flex items-center justify-between shadow-sm shrink-0 z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center font-black">T</div>
                        <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest">{attempt.template.name}</h1>
                    </div>
                    
                    <div className="flex items-center gap-8">
                        <div className="hidden md:flex flex-col items-end">
                            {isSavingAnswers ? (
                                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1 italic">
                                    <Loader2 size={10} className="animate-spin" /> Đang lưu...
                                </span>
                            ) : lastSaved && (
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    Đã lưu lúc: {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                            )}
                            {cheatWarnings > 0 && (
                                <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">
                                    Cảnh báo vi phạm: {cheatWarnings}
                                </span>
                            )}
                        </div>

                        <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all ${timeLeft < 300 ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-slate-50 border-slate-100 text-slate-700'}`}>
                            <Clock size={20} className={timeLeft < 300 ? 'animate-pulse' : ''} />
                            <span className="text-xl font-black tabular-nums">
                                {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                            </span>
                        </div>
                        <button 
                            onClick={() => {
                                if (window.confirm("Bạn có chắc chắn muốn nộp bài sớm không?")) submitTest();
                            }}
                            className="px-8 py-3 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-[0.95]"
                        >
                            Nộp bài
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-hidden flex">
                    {/* Navigation Sidebar */}
                    <aside className="w-80 bg-white border-r border-slate-100 p-8 overflow-y-auto shrink-0 flex flex-col">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Câu hỏi bài thi</h3>
                        <div className="grid grid-cols-4 gap-3 mb-8">
                            {attempt.questions.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentQuestionIndex(idx)}
                                    className={`aspect-square rounded-xl text-xs font-black transition-all flex items-center justify-center border-2 ${currentQuestionIndex === idx ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/20' : answers[attempt.questions[idx].id] !== undefined ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'}`}
                                >
                                    {idx + 1}
                                </button>
                            ))}
                        </div>
                        
                        <div className="mt-auto space-y-4 pt-8 border-t border-slate-50">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                <span className="text-slate-400">Tiến độ:</span>
                                <span className="text-emerald-500">{Object.keys(answers).length} / {attempt.questions.length}</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-emerald-500 transition-all duration-500" 
                                    style={{ width: `${(Object.keys(answers).length / attempt.questions.length) * 100}%` }}
                                />
                            </div>
                        </div>
                    </aside>

                    {/* Question Content */}
                    <main className="flex-1 bg-slate-50/30 p-12 overflow-y-auto">
                        <div className="max-w-3xl mx-auto space-y-10">
                            <div className="space-y-4">
                                <span className="px-4 py-1.5 bg-white border border-slate-100 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest shadow-sm">
                                    Câu hỏi {currentQuestionIndex + 1} • {question.type}
                                </span>
                                <h2 className="text-2xl font-black text-slate-900 leading-tight">
                                    {question.content}
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {question.type === 'Multiple Choice' ? (
                                    (shuffledOptions[question.id]?.options || question.options.options).map((option: string, idx: number) => (
                                        <button 
                                            key={idx}
                                            onClick={() => setAnswers({...answers, [question.id]: idx})}
                                            className={`w-full p-8 rounded-[2rem] border-2 text-left transition-all flex items-center gap-6 group ${answers[question.id] === idx ? 'bg-white border-emerald-500 shadow-2xl shadow-emerald-500/10' : 'bg-white/50 border-white hover:bg-white hover:border-slate-200'}`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-all ${answers[question.id] === idx ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className={`text-base font-bold ${answers[question.id] === idx ? 'text-slate-900' : 'text-slate-600'}`}>
                                                {option}
                                            </span>
                                            {answers[question.id] === idx && (
                                                <CheckCircle2 className="ml-auto text-emerald-500" size={24} />
                                            )}
                                        </button>
                                    ))
                                ) : (
                                    <textarea 
                                        className="w-full h-64 bg-white border-2 border-white rounded-[2rem] p-8 text-base font-bold text-slate-700 outline-none focus:border-emerald-500 shadow-sm transition-all"
                                        placeholder="Nhập câu trả lời của bạn tại đây..."
                                        value={answers[question.id] || ''}
                                        onChange={(e) => setAnswers({...answers, [question.id]: e.target.value})}
                                    />
                                )}
                            </div>

                            <div className="pt-10 flex justify-between">
                                <button 
                                    disabled={currentQuestionIndex === 0}
                                    onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                                    className="px-10 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all disabled:opacity-0 flex items-center gap-2"
                                >
                                    <ChevronLeft size={16} /> Câu trước
                                </button>
                                
                                {currentQuestionIndex < attempt.questions.length - 1 ? (
                                    <button 
                                        onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                                        className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl flex items-center gap-2"
                                    >
                                        Câu tiếp theo <ChevronRight size={16} />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={submitTest}
                                        className="px-12 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl flex items-center gap-2"
                                    >
                                        Nộp bài thi <Send size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    if (status === 'completed') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-emerald-50 to-blue-50/30">
                <div className="w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-500">
                    <div className="p-16 text-center space-y-10">
                        <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 size={64} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-2">Hoàn thành bài thi!</h1>
                            <p className="text-slate-400 font-bold leading-relaxed max-w-sm mx-auto">Cảm ơn bạn đã tham gia bài kiểm tra năng lực. Kết quả của bạn đã được ghi nhận vào hồ sơ tuyển chọn.</p>
                        </div>
                        
                        {attempt?.template.settings.show_result_immediately && (
                            <div className="bg-slate-50 rounded-3xl p-8 space-y-2">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Điểm số của bạn</div>
                                <div className="text-6xl font-black text-slate-900">{attempt.score}<span className="text-slate-200 text-2xl">/100</span></div>
                            </div>
                        )}

                        <div className="bg-blue-50 rounded-3xl p-8 flex items-start gap-4 text-left border border-blue-100">
                            <Flag size={20} className="text-blue-500 mt-1 shrink-0" />
                            <p className="text-[13px] text-blue-700 font-bold leading-relaxed">Bộ phận nhân sự sẽ liên hệ với bạn trong thời gian sớm nhất để thông báo về các bước tiếp theo trong quy trình tuyển dụng.</p>
                        </div>

                        <p className="text-slate-300 font-black uppercase tracking-widest text-[10px]">Bạn có thể đóng cửa sổ trình duyệt này.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-slate-50 flex items-center justify-center">
            <div className="text-center space-y-6">
                <AlertTriangle size={64} className="mx-auto text-rose-500" />
                <h1 className="text-2xl font-black text-slate-900 uppercase">Liên kết không hợp lệ</h1>
                <p className="text-slate-400 font-bold">Bài thi đã hết hạn hoặc không tồn tại.</p>
            </div>
        </div>
    );
}

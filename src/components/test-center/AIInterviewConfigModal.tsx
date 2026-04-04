'use client';

import React, { useState, useEffect } from 'react';
import { candidateApi, testApi, ticketApi } from '@/lib/database';
import { Candidate, TestTemplate, Ticket } from '@/lib/types';
import { 
    X, 
    Calendar, 
    User, 
    FileText, 
    Sparkles, 
    Clock, 
    CheckCircle2,
    Search,
    BrainCircuit,
    Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { sendInterviewLink } from '@/app/actions/ai-interview';

interface AIInterviewConfigModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function AIInterviewConfigModal({ onClose, onSuccess }: AIInterviewConfigModalProps) {
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [templates, setTemplates] = useState<TestTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Form states
    const [selectedCandidate, setSelectedCandidate] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');
    const [syncQuestions, setSyncQuestions] = useState(true);
    const [trackingEnabled, setTrackingEnabled] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [tickets, setTickets] = useState<Ticket[]>([]); // Danh sách JD
    const [selectedTicket, setSelectedTicket] = useState('');
    const [selectedCv, setSelectedCv] = useState('Default Candidate CV');
    const [interviewMode, setInterviewMode] = useState<'Strict' | 'Flexible'>('Flexible');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [cData, tData, jData] = await Promise.all([
                candidateApi.getAll(),
                testApi.getTemplates(),
                ticketApi.getAll()
            ]);
            setCandidates(cData);
            setTemplates(tData);
            setTickets(jData);
        } catch (error) {
            console.error("Error loading config data:", error);
            toast.error("Không thể tải dữ liệu cấu hình");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCandidate) return toast.error("Vui lòng chọn ứng viên");
        if (!scheduledAt) return toast.error("Vui lòng chọn thời gian phỏng vấn");

        try {
            setIsSubmitting(true);
            
            // Tạo invite token định danh cho buổi phỏng vấn
            const inviteToken = crypto.randomUUID();
            
            const newAttempt = {
                candidate_id: selectedCandidate,
                template_id: selectedTemplate || undefined,
                type: 'AI_Interview' as const,
                status: 'Scheduled' as const,
                scheduled_at: new Date(scheduledAt).toISOString(),
                invite_token: inviteToken,
                score: 0,
                answers: {
                    sync_questions: syncQuestions,
                    config: {
                        position: tickets.find(t => t.id === selectedTicket)?.position || templates.find(t => t.id === selectedTemplate)?.name || 'General Role',
                        level: 'Intermediate',
                        tracking_enabled: trackingEnabled,
                        jd_text: tickets.find(t => t.id === selectedTicket)?.requirements || '',
                        cv_text: candidates.find(c => c.id === selectedCandidate)?.resume_text || '',
                        interview_mode: interviewMode
                    }
                },
                tracking_enabled: trackingEnabled
            };

            await testApi.createAttempt(newAttempt as any);
            
            // 2. Gửi email mời phỏng vấn cho ứng viên
            try {
                const mailRes = await sendInterviewLink({
                    candidateId: selectedCandidate,
                    inviteToken: inviteToken,
                    position: newAttempt.answers.config.position,
                    scheduledAt: scheduledAt,
                    baseUrl: window.location.origin
                });

                if (mailRes.success) {
                    toast.success("Đã gửi email mời phỏng vấn cho ứng viên!");
                } else {
                    toast.error(`Lỗi gửi mail: ${mailRes.error || "Kiểm tra cấu hình SMTP"}`);
                }
            } catch (mailErr) {
                console.error("Mail sending failed:", mailErr);
                toast.error("Lỗi khi gửi email thông báo.");
            }

            toast.success("Đã hẹn lịch phỏng vấn AI thành công!");
            onSuccess();
        } catch (error) {
            console.error("Error creating AI interview:", error);
            toast.error("Có lỗi xảy ra khi tạo lịch hẹn");
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredCandidates = candidates.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col md:flex-row max-h-[90vh]">
                {/* Left Side: Illustration / Branding */}
                <div className="hidden md:flex md:w-1/3 bg-slate-900 p-10 flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
                            <Sparkles className="text-white" size={24} />
                        </div>
                        <h2 className="text-2xl font-black text-white leading-tight uppercase tracking-tight">Cấu hình Phỏng vấn AI</h2>
                        <p className="text-slate-400 text-xs font-bold mt-4 leading-relaxed uppercase tracking-widest">Thiết lập môi trường phỏng vấn thông minh cho ứng viên</p>
                    </div>
                    
                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-3 text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Hẹn lịch tự động</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Đồng bộ bộ đề</span>
                        </div>
                    </div>

                    {/* Decor */}
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
                </div>

                {/* Right Side: Form */}
                <div className="flex-1 p-8 md:p-12 overflow-y-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-1 block">AI INTERVIVER ENGINE</span>
                            <h3 className="text-xl font-black text-slate-900">Thông tin lịch hẹn</h3>
                        </div>
                        <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Selector: Candidate */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <User size={12} className="text-primary"/> Ứng viên phỏng vấn
                            </label>
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={16} />
                                <select 
                                    value={selectedCandidate}
                                    onChange={(e) => setSelectedCandidate(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                                >
                                    <option value="">Chọn ứng viên...</option>
                                    {candidates.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.email || 'No email'})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Date Time Picker */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <Calendar size={12} className="text-primary"/> Thời gian bắt đầu
                            </label>
                            <input 
                                type="datetime-local" 
                                value={scheduledAt}
                                onChange={(e) => setScheduledAt(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>

                        {/* Selector: JD (Job Description) */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <FileText size={12} className="text-primary"/> Đính kèm JD công việc
                            </label>
                            <select 
                                value={selectedTicket}
                                onChange={(e) => setSelectedTicket(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                            >
                                <option value="">Chọn mô tả công việc (JD)...</option>
                                {tickets.map(t => (
                                    <option key={t.id} value={t.id}>{t.position} - {t.department}</option>
                                ))}
                            </select>
                        </div>

                        {/* Selector: CV (Candidate CV) */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <User size={12} className="text-primary"/> Đính kèm hồ sơ CV
                            </label>
                            <select 
                                value={selectedCv}
                                onChange={(e) => setSelectedCv(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer bg-slate-100 opacity-80"
                            >
                                <option value="Default Candidate CV">CV mặc định của ứng viên</option>
                            </select>
                            {selectedCandidate && candidates.find(c => c.id === selectedCandidate)?.resume_text ? (
                                <p className="text-[9px] text-emerald-500 font-bold mt-1 ml-1 flex items-center gap-1 uppercase">
                                    <CheckCircle2 size={10}/> Đã nhận diện được nội dung CV
                                </p>
                            ) : (
                                <p className="text-[9px] text-amber-500 font-bold mt-1 ml-1 flex items-center gap-1 uppercase">
                                    <Info size={10}/> CV chưa có nội dung text (AI sẽ dùng thông tin cơ bản)
                                </p>
                            )}
                        </div>

                        {/* Selector: Test Template Sync */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <BrainCircuit size={12} className="text-primary"/> Đồng bộ với bộ đề (Tùy chọn)
                            </label>
                            <select 
                                value={selectedTemplate}
                                onChange={(e) => setSelectedTemplate(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                            >
                                <option value="">Chọn bộ đề mẫu...</option>
                                {templates.map(t => (
                                    <option key={t.id} value={t.id}>{t.name} ({t.questions?.length || 0} câu hỏi)</option>
                                ))}
                            </select>
                            <p className="text-[10px] text-slate-400 font-bold mt-2 ml-1 flex items-center gap-2">
                                <Info size={12}/> AI sẽ dựa trên các câu hỏi trong bộ đề này để phỏng vấn.
                            </p>
                        </div>

                        {/* Selector: Interview Mode (Strict/Flexible) */}
                        <div className="space-y-4 p-5 bg-slate-50 rounded-3xl border border-slate-100">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <BrainCircuit size={12} className="text-primary"/> Chế độ phỏng vấn AI
                            </label>
                            <div className="flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setInterviewMode('Strict')}
                                    className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${interviewMode === 'Strict' ? 'bg-primary border-primary text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-primary/30'}`}
                                >
                                    Chỉ hỏi bộ đề
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setInterviewMode('Flexible')}
                                    className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${interviewMode === 'Flexible' ? 'bg-primary border-primary text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-primary/30'}`}
                                >
                                    Hỏi mở rộng
                                </button>
                            </div>
                            <p className="text-[9px] text-slate-400 font-bold ml-1 uppercase leading-relaxed">
                                {interviewMode === 'Strict' 
                                    ? 'AI sẽ chỉ hỏi đúng các câu trong bộ đề, không hỏi thêm bên ngoài.' 
                                    : 'AI sẽ ưu tiên hành trình bộ đề nhưng có thể hỏi thêm các ý liên quan để đào sâu.'}
                            </p>
                        </div>

                        {/* Tracking Toggle */}
                        <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                    <BrainCircuit size={18} className="text-primary" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-black text-slate-900 uppercase">Yêu cầu ghi âm & hình ảnh</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Tracking để đối soát kết quả</p>
                                </div>
                            </div>
                            <button 
                                type="button"
                                onClick={() => setTrackingEnabled(!trackingEnabled)}
                                className={`w-12 h-6 rounded-full transition-all relative ${trackingEnabled ? 'bg-primary' : 'bg-slate-200'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${trackingEnabled ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-6">
                            <button 
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-5 bg-primary text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        ĐANG XÁC NHẬN...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={18} /> HOÀN TẤT & GỬI LỊCH HẸN
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

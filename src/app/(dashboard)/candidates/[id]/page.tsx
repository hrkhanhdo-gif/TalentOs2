'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
    User, Mail, Phone, Briefcase, Calendar, FileText, 
    Star, MessageSquare, ChevronLeft, Loader2, Save, 
    CheckCircle, BarChart3, AlertCircle, Send, Sparkles,
    ShieldCheck, XCircle, History
} from 'lucide-react';
import { candidateApi, scorecardApi, evaluationApi, emailApi } from '@/lib/database';
import { Candidate, ScorecardTemplate, ScorecardCriterion, EmailLog } from '@/lib/types';
import { processCandidateRanking, sendCandidateEmail } from '@/app/actions/email';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function CandidateDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [candidate, setCandidate] = useState<Candidate | null>(null);
    const [templates, setTemplates] = useState<ScorecardTemplate[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<ScorecardTemplate | null>(null);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState<'info' | 'scorecard' | 'history'>('info');

    // AI Ranking State
    const [rankingLoading, setRankingLoading] = useState(false);
    
    // Email State
    const [emailModalOpen, setEmailModalOpen] = useState(false);
    const [emailType, setEmailType] = useState<'interview' | 'reject' | 'offer'>('interview');
    const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);

    const fetchData = async () => {
        try {
            const [cData, tFiles, eLogs] = await Promise.all([
                candidateApi.getById(id as string),
                scorecardApi.getAll(),
                emailApi.getLogsByCandidate(id as string)
            ]);
            
            if (cData) setCandidate(cData as Candidate);
            setTemplates(tFiles);
            setEmailLogs(eLogs);
            
            if (tFiles.length > 0) {
                setSelectedTemplate(tFiles[0]);
            }
        } catch (error) {
            console.error("Error fetching candidate data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchData();
    }, [id]);

    const handleRunRanking = async () => {
        if (!candidate) return;
        setRankingLoading(true);
        try {
            const result = await processCandidateRanking(candidate.id);
            if (result.success) {
                alert("AI đã hoàn tất việc phân tích và xếp hạng ứng viên!");
                fetchData(); // Tải lại dữ liệu để cập nhật điểm mới
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Lỗi khi gọi AI Ranking.");
        } finally {
            setRankingLoading(false);
        }
    };

    const handleSendEmail = async () => {
        if (!candidate) return;
        setSubmitting(true);
        try {
            const subject = emailType === 'interview' ? `Thư mời phỏng vấn - ${candidate.name}` : `Thư cảm ơn - ${candidate.name}`;
            const content = emailType === 'interview' 
                ? `Chào ${candidate.name}, chúng tôi trân trọng mời bạn tham gia buổi phỏng vấn...` 
                : `Chào ${candidate.name}, cảm ơn bạn đã quan tâm đến vị trí tuyển dụng...`;
            
            const result = await sendCandidateEmail({
                candidate_id: candidate.id,
                subject,
                content
            });

            if (result.success) {
                alert("Đã gửi email thành công!");
                setEmailModalOpen(false);
                fetchData(); // Cập nhật log
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Lỗi khi gửi email.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleScoreChange = (criterionId: string, score: number) => {
        setScores(prev => ({ ...prev, [criterionId]: score }));
    };

    const calculateOverallScore = () => {
        if (!selectedTemplate || Object.keys(scores).length === 0) return 0;
        let total = 0;
        let weightSum = 0;
        selectedTemplate.criteria.forEach(c => {
            if (scores[c.id]) {
                total += scores[c.id] * (c.weight || 1);
                weightSum += (c.weight || 1);
            }
        });
        return weightSum > 0 ? (total / weightSum).toFixed(1) : 0;
    };

    const handleSubmitEvaluation = async () => {
        if (!selectedTemplate || !candidate) return;
        setSubmitting(true);
        try {
            await evaluationApi.create({
                candidate_id: candidate.id,
                template_id: selectedTemplate.id,
                scores: scores,
                overall_comment: comment,
                overall_score: parseFloat(calculateOverallScore() as string)
            });
            alert("Đã lưu đánh giá thành công!");
            setActiveTab('info');
        } catch (error) {
            alert("Lỗi khi lưu đánh giá. Anh kiểm tra lại nhé!");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
        );
    }

    if (!candidate) return <div className="p-8 text-center">Không tìm thấy ứng viên.</div>;

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Navigation */}
            <div className="flex items-center justify-between">
                <button 
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-colors"
                >
                    <ChevronLeft className="w-5 h-5" />
                    Quay lại danh sách
                </button>
            </div>

            {/* Candidate Identity Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6">
                    <span className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full font-black text-xs uppercase tracking-widest border border-emerald-100">
                        {candidate.status}
                    </span>
                </div>

                <div className="w-32 h-32 bg-slate-100 rounded-3xl flex items-center justify-center shrink-0 border-4 border-white shadow-inner">
                    <User className="w-16 h-16 text-slate-400" />
                </div>
                
                <div className="space-y-4 flex-1">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{candidate.name}</h1>
                        <p className="text-xl text-slate-500 font-semibold mt-1">Ứng tuyển: <span className="text-slate-900">{candidate.position}</span></p>
                    </div>
                    
                    <div className="flex flex-wrap gap-6">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Mail className="w-4 h-4" /> {candidate.email}
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Phone className="w-4 h-4" /> {candidate.phone || "N/A"}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-2 p-1 bg-slate-100 w-fit rounded-2xl border border-slate-200">
                {(['info', 'scorecard', 'history'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            "px-6 py-2.5 rounded-xl font-bold text-sm transition-all",
                            activeTab === tab 
                                ? "bg-white text-slate-900 shadow-sm" 
                                : "text-slate-500 hover:text-slate-700"
                        )}
                    >
                        {tab === 'info' ? 'Tổng quan' : tab === 'scorecard' ? 'Chấm điểm Scorecard' : 'Lịch sử & Liên lạc'}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {activeTab === 'info' && (
                    <>
                        <div className="lg:col-span-2 space-y-8">
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <FileText className="w-6 h-6 text-emerald-500" />
                                    <h3 className="text-xl font-black text-slate-900">Giới thiệu bản thân</h3>
                                </div>
                                <p className="text-slate-600 leading-relaxed font-medium">
                                    {candidate.resume_text || "Chưa có nội dung giới thiệu chi tiết."}
                                </p>
                            </div>
                        </div>

                        {/* Right Sidebar Widget: AI Matching */}
                        <div className="space-y-8">
                            <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl shadow-slate-200 overflow-hidden relative group">
                                <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-700" />
                                
                                <h3 className="text-lg font-black mb-6 flex items-center gap-2 relative z-10">
                                    <Sparkles className="w-5 h-5 text-emerald-400" />
                                    AI Matching Score
                                </h3>

                                <div className="text-center py-6 relative z-10">
                                    {candidate.ai_ranking_score ? (
                                        <>
                                            <div className="text-7xl font-black text-emerald-400 mb-2">{candidate.ai_ranking_score}%</div>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Mức độ phù hợp với JD</p>
                                            <div className="text-sm text-slate-300 italic line-clamp-3 mb-6 leading-relaxed bg-white/5 p-4 rounded-2xl">
                                                "{candidate.ai_summary}"
                                            </div>
                                        </>
                                    ) : (
                                        <div className="mb-6">
                                            <XCircle className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                                            <p className="text-slate-500 font-bold">Chưa phân tích dữ liệu AI</p>
                                        </div>
                                    )}

                                    <button 
                                        onClick={handleRunRanking}
                                        disabled={rankingLoading}
                                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                                    >
                                        {rankingLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                                        {candidate.ai_ranking_score ? "Phân tích lại" : "Chạy AI Ranking ngay"}
                                    </button>
                                </div>
                            </div>

                            {/* Communication Widget */}
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                                <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                                    <Send className="w-5 h-5 text-emerald-500" />
                                    Liên lạc nhanh
                                </h3>
                                <div className="space-y-3">
                                    <button 
                                        onClick={() => { setEmailType('interview'); setEmailModalOpen(true); }}
                                        className="w-full p-4 bg-emerald-50 text-emerald-600 rounded-2xl font-bold text-sm hover:bg-emerald-100 transition-all flex items-center gap-3"
                                    >
                                        <Calendar className="w-4 h-4" /> Mời phỏng vấn
                                    </button>
                                    <button 
                                        onClick={() => { setEmailType('reject'); setEmailModalOpen(true); }}
                                        className="w-full p-4 bg-rose-50 text-rose-600 rounded-2xl font-bold text-sm hover:bg-rose-100 transition-all flex items-center gap-3"
                                    >
                                        <XCircle className="w-4 h-4" /> Gửi thư từ chối
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'scorecard' && (
                    <div className="lg:col-span-3 bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100 space-y-8">
                        {/* Scorecard UI (Same as before but refined) */}
                        <div className="flex justify-between items-center bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Bắt đầu đánh giá Scorecard</h3>
                                <p className="text-sm text-slate-500 font-bold mt-1">Chọn bộ tiêu chí phù hợp</p>
                            </div>
                            <select 
                                onChange={(e) => setSelectedTemplate(templates.find(t => t.id === e.target.value) || null)}
                                className="bg-white border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-700 shadow-sm outline-none min-w-[250px]"
                            >
                                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>

                        {selectedTemplate ? (
                            <div className="space-y-10">
                                <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
                                    {selectedTemplate.criteria.map((criterion: ScorecardCriterion) => (
                                        <div key={criterion.id} className="space-y-3">
                                            <div className="flex justify-between items-end">
                                                <label className="text-base font-black text-slate-900">{criterion.label}</label>
                                                <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">Trọng số: {criterion.weight}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                {[1,2,3,4,5].map(score => (
                                                    <button
                                                        key={score}
                                                        onClick={() => handleScoreChange(criterion.id, score)}
                                                        className={cn(
                                                            "flex-1 py-3 rounded-xl font-black text-sm transition-all border-2",
                                                            scores[criterion.id] === score
                                                                ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200"
                                                                : "bg-white border-slate-100 text-slate-400 hover:border-emerald-200"
                                                        )}
                                                    >
                                                        {score}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between p-8 bg-slate-900 rounded-[2.5rem] text-white">
                                    <div>
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Điểm tổng kết</p>
                                        <span className="text-5xl font-black text-emerald-400">{calculateOverallScore()}</span>
                                    </div>
                                    <button 
                                        onClick={handleSubmitEvaluation}
                                        disabled={submitting}
                                        className="px-10 py-5 bg-emerald-500 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-emerald-400 transition-all"
                                    >
                                        Lưu kết quả
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-slate-50 rounded-[2.5rem]">Vui lòng chọn bộ tiêu chí.</div>
                        )}
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="lg:col-span-3 space-y-8">
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                            <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                                <History className="w-6 h-6 text-emerald-500" />
                                Lịch sử liên lạc với ứng viên
                            </h3>
                            {emailLogs.length === 0 ? (
                                <div className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest">Chưa có lịch sử liên lạc.</div>
                            ) : (
                                <div className="space-y-6">
                                    {emailLogs.map((log) => (
                                        <div key={log.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-start">
                                            <div>
                                                <h4 className="font-black text-slate-900 mb-1">{log.subject}</h4>
                                                <p className="text-xs text-slate-500 font-bold">{new Date(log.created_at).toLocaleString('vi-VN')}</p>
                                                <div className="mt-3 text-sm text-slate-600 line-clamp-2 max-w-2xl">{log.content}</div>
                                            </div>
                                            <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black uppercase">{log.status}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Email Confirmation Modal */}
            {emailModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
                        <div className="text-center space-y-2">
                            <h2 className="text-3xl font-black text-slate-900">Xác nhận gửi Email</h2>
                            <p className="text-slate-500 font-medium">Anh vui lòng kiểm tra lại nội dung trước khi gửi cho <span className="text-slate-900 font-bold">{candidate.name}</span> nhé!</p>
                        </div>
                        
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Xem trước nội dung:</p>
                            <div className="space-y-1">
                                <p className="text-sm font-black text-slate-900">Tiêu đề: {emailType === 'interview' ? 'Thư mời phỏng vấn' : 'Thư cảm ơn'}</p>
                                <p className="text-sm text-slate-600 leading-relaxed italic">
                                    "Chào {candidate.name}, ..." (Hệ thống sẽ tự động điền đầy đủ thông tin mẫu anh đã thiết lập)
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button 
                                onClick={() => setEmailModalOpen(false)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                onClick={handleSendEmail}
                                disabled={submitting}
                                className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                Gửi Email ngay
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

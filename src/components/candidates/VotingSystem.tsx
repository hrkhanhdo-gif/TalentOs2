'use client';

import React, { useState, useEffect } from 'react';
import { 
    ThumbsUp, ThumbsDown, User, 
    MessageSquare, CheckCircle2, 
    AlertCircle, Loader2, Award
} from 'lucide-react';
import { votingApi } from '@/lib/database';
import { castCandidateVoteAction } from '@/app/actions/candidate';
import toast from 'react-hot-toast';

interface VotingSystemProps {
    candidateId: string;
    currentUser: any;
}

export default function VotingSystem({ candidateId, currentUser }: VotingSystemProps) {
    const [votes, setVotes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [comment, setComment] = useState('');
    const [showCommentInput, setShowCommentInput] = useState(false);

    useEffect(() => {
        loadVotes();
    }, [candidateId]);

    const loadVotes = async () => {
        setIsLoading(true);
        try {
            const data = await votingApi.getVotesByCandidate(candidateId);
            setVotes(data);
        } catch (error) {
            console.error("Failed to load votes:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVote = async (verdict: 'Strong Hire' | 'Hire' | 'Leaning No' | 'No Hire') => {
        setIsSubmitting(true);
        const loadingToast = toast.loading("Đang ghi nhận biểu quyết...");
        try {
            const res = await castCandidateVoteAction(candidateId, verdict, comment);
            if (res.success) {
                toast.success(`Đã biểu quyết: ${verdict}`, { id: loadingToast });
                setComment('');
                setShowCommentInput(false);
                await loadVotes();
            } else {
                toast.error(res.message, { id: loadingToast });
            }
        } catch (error) {
            toast.error("Lỗi khi biểu quyết", { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    const getDistribution = () => {
        if (votes.length === 0) return { hire: 0, noHire: 0 };
        const positive = votes.filter(v => v.verdict === 'Strong Hire' || v.verdict === 'Hire').length;
        const total = votes.length;
        return {
            hire: (positive / total) * 100,
            noHire: ((total - positive) / total) * 100
        };
    };

    const dist = getDistribution();
    const myVote = votes.find(v => v.voter_id === currentUser?.id);

    return (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Award size={14} className="text-blue-500" /> Biểu quyết của hội đồng
                </h3>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{votes.length} lượt đánh giá</span>
            </div>

            {/* Distribution Bar */}
            <div className="space-y-2">
                <div className="h-4 w-full bg-slate-50 rounded-full overflow-hidden flex shadow-inner border border-slate-100">
                    <div 
                        style={{ width: `${dist.hire}%` }} 
                        className="bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-1000 ease-out flex items-center justify-center"
                    >
                        {dist.hire > 10 && <span className="text-[8px] font-black text-white">{Math.round(dist.hire)}%</span>}
                    </div>
                    <div 
                        style={{ width: `${dist.noHire}%` }} 
                        className="bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-1000 ease-out flex items-center justify-center"
                    >
                        {dist.noHire > 10 && <span className="text-[8px] font-black text-white">{Math.round(dist.noHire)}%</span>}
                    </div>
                </div>
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-400 px-1">
                    <span className="text-emerald-500">Đồng ý tuyển</span>
                    <span className="text-rose-500">Từ chối</span>
                </div>
            </div>

            {/* Verdict Buttons */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                    { id: 'Strong Hire', label: 'Strong Hire', color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-500', icon: <ThumbsUp size={14} /> },
                    { id: 'Hire', label: 'Hire', color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-500', icon: <CheckCircle2 size={14} /> },
                    { id: 'Leaning No', label: 'Leaning No', color: 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-500', icon: <AlertCircle size={14} /> },
                    { id: 'No Hire', label: 'No Hire', color: 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-500', icon: <ThumbsDown size={14} /> }
                ].map((item) => (
                    <button
                        key={item.id}
                        disabled={isSubmitting}
                        onClick={() => {
                            if (!showCommentInput && !comment) setShowCommentInput(true);
                            else handleVote(item.id as any);
                        }}
                        className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 group ${
                            myVote?.verdict === item.id 
                            ? item.color.replace('bg-50', 'bg-500').replace('text-600', 'text-white') + ' shadow-lg scale-[1.02]' 
                            : item.color + ' hover:text-white'
                        }`}
                    >
                        <div className={`p-2 rounded-xl bg-white/50 group-hover:bg-white/20 transition-colors ${myVote?.verdict === item.id ? 'bg-white/20' : ''}`}>
                            {item.icon}
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
                    </button>
                ))}
            </div>

            {showCommentInput && (
                <div className="space-y-3 p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100 animate-in slide-in-from-top-2">
                    <textarea 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Thêm lý do quyết định (tùy chọn)..."
                        className="w-full bg-white border border-slate-200 rounded-xl p-4 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/20 outline-none"
                        rows={2}
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setShowCommentInput(false)} className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">Hủy</button>
                    </div>
                </div>
            )}

            {/* Recent Votes List */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Lịch sử đánh giá</h4>
                {votes.length === 0 ? (
                    <p className="text-[10px] font-bold text-slate-300 italic px-1">Chưa có ai biểu quyết cho hồ sơ này.</p>
                ) : (
                    <div className="space-y-3">
                        {votes.map((v, idx) => (
                            <div key={idx} className="flex gap-4 p-4 bg-slate-50/50 rounded-2xl border border-slate-50 hover:bg-white hover:shadow-sm transition-all group">
                                <div className="w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                                    <User size={14} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[10px] font-black text-slate-700 truncate">{v.voter?.full_name || v.voter?.username || 'Unknown'}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${
                                            v.verdict === 'Strong Hire' || v.verdict === 'Hire' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                                        }`}>{v.verdict}</span>
                                    </div>
                                    {v.comment && (
                                        <div className="flex gap-2 items-start mt-2">
                                            <MessageSquare size={10} className="text-slate-300 mt-1 shrink-0" />
                                            <p className="text-[11px] font-medium text-slate-500 italic leading-relaxed">"{v.comment}"</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

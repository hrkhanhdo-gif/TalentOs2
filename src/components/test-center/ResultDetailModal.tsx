'use client';

import React, { useMemo } from 'react';
import { X, Award, CheckCircle2, XCircle, Clock, BrainCircuit, Download, Share2 } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { TestAttempt, TestQuestion } from '@/lib/types';

interface ResultDetailModalProps {
    attempt: any; // TestAttempt & { template: { questions: TestQuestion[] } }
    onClose: () => void;
}

export default function ResultDetailModal({ attempt, onClose }: ResultDetailModalProps) {
    const questions = attempt?.template?.questions || [];
    const answers = attempt?.answers || {};

    const stats = useMemo(() => {
        if (!questions.length) return [];

        const categories: Record<string, { total: number; correct: number }> = {};
        
        questions.forEach((q: any) => {
            if (!categories[q.category]) {
                categories[q.category] = { total: 0, correct: 0 };
            }
            categories[q.category].total += 1;
            
            const userAnswer = answers[q.id];
            let isCorrect = false;
            
            if (q.type === 'Single Choice' || q.type === 'True/False') {
                isCorrect = userAnswer === q.correct_answer;
            } else if (q.type === 'Multiple Choice') {
                const correct = Array.isArray(q.correct_answer) ? q.correct_answer : [];
                const userArr = Array.isArray(userAnswer) ? userAnswer : [];
                isCorrect = correct.length === userArr.length && correct.every((a: string) => userArr.includes(a));
            }
            
            if (isCorrect) categories[q.category].correct += 1;
        });

        return Object.entries(categories).map(([name, data]) => ({
            subject: name,
            A: Math.round((data.correct / data.total) * 100),
            fullMark: 100
        }));
    }, [questions, answers]);

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 bg-slate-900 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center text-primary">
                            <Award size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Kết quả chi tiết</h2>
                            <p className="text-xs font-bold text-white/40 uppercase tracking-widest mt-1">Ứng viên: {attempt.candidate_info?.name || 'Anonymous'}</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white transition-all">
                            <Download size={20} />
                        </button>
                        <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors">
                            <X size={20} className="text-white/40" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* Summary & Analytics */}
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
                                    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                        <Award size={24} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm số</div>
                                        <div className="text-2xl font-black text-slate-900">{attempt.score} / 100</div>
                                    </div>
                                </div>
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
                                    <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                                        <Clock size={24} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</div>
                                        <div className="text-2xl font-black text-slate-900">12p 45s</div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-950 p-8 rounded-[3rem] shadow-xl border border-white/5 overflow-hidden relative group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-lg font-black text-white flex items-center gap-2">
                                                <BrainCircuit size={20} className="text-primary" /> PHÂN TÍCH NĂNG LỰC
                                            </h3>
                                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">Biểu đồ Radar đa chiều</p>
                                        </div>
                                    </div>

                                    <div className="flex-1 min-h-[300px] w-full mt-4">
                                        <ResponsiveContainer width="100%" height={300}>
                                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats}>
                                                <PolarGrid stroke="#ffffff20" />
                                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff60', fontSize: 10, fontWeight: 800 }} />
                                                <Radar
                                                    name="Capacity"
                                                    dataKey="A"
                                                    stroke="#10b981"
                                                    fill="#10b981"
                                                    fillOpacity={0.5}
                                                />
                                                <Tooltip />
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Question Feedback */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 px-2">
                                <CheckCircle2 size={24} className="text-emerald-500" /> PHẢN HỒI CHI TIẾT
                            </h3>
                            
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                {questions.map((q: any, idx: number) => {
                                    const userAnswer = answers[q.id];
                                    let isCorrect = false;
                                    if (q.type === 'Single Choice' || q.type === 'True/False') {
                                        isCorrect = userAnswer === q.correct_answer;
                                    } else if (q.type === 'Multiple Choice') {
                                        const correct = Array.isArray(q.correct_answer) ? q.correct_answer : [];
                                        const userArr = Array.isArray(userAnswer) ? userAnswer : [];
                                        isCorrect = correct.length === userArr.length && correct.every((a: any) => userArr.includes(a));
                                    } else if (q.type === 'Essay') {
                                        isCorrect = (attempt.ai_review?.[q.id]?.score || 0) >= 70;
                                    }

                                    return (
                                        <div key={q.id} className={`p-6 rounded-3xl border transition-all ${isCorrect ? 'bg-emerald-50/30 border-emerald-100' : 'bg-rose-50/30 border-rose-100'}`}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-black italic">#{idx + 1}</span>
                                                    <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[8px] font-black uppercase tracking-widest text-slate-400">{q.category}</span>
                                                </div>
                                                {isCorrect ? <CheckCircle2 size={20} className="text-emerald-500" /> : <XCircle size={20} className="text-rose-500" />}
                                            </div>
                                            <p className="text-sm font-bold text-slate-700 leading-relaxed mb-4">{q.content}</p>
                                            
                                            <div className="bg-white/50 p-4 rounded-2xl border border-slate-100">
                                                <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Câu trả lời:</div>
                                                <div className={`text-xs font-black ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                    {Array.isArray(userAnswer) ? userAnswer.join(', ') : userAnswer || '(Bỏ trống)'}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-slate-50 flex justify-end">
                    <button onClick={onClose} className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200/50">
                        ĐÓNG CỬA SỔ
                    </button>
                </div>
            </div>
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import { X, Sparkles, Loader2, Save, Send, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { testApi } from '@/lib/database';
import { generateAIQuestions } from '@/lib/gemini';
import { toast } from 'react-hot-toast';

interface AIQuestionModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function AIQuestionModal({ onClose, onSuccess }: AIQuestionModalProps) {
    const [prompt, setPrompt] = useState('');
    const [numQuestions, setNumQuestions] = useState(5);
    const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    async function handleGenerate() {
        if (!prompt) {
            toast.error("Vui lòng nhập mô tả công việc (JD) hoặc chủ đề");
            return;
        }

        try {
            setIsGenerating(true);
            setGeneratedQuestions([]);
            const questions = await generateAIQuestions(prompt, numQuestions, difficulty);
            setGeneratedQuestions(questions);
            toast.success(`Đã tạo ${questions.length} câu hỏi gợi ý`);
        } catch (error) {
            console.error("AI Generate Error:", error);
            toast.error("Lỗi khi tạo câu hỏi bằng AI");
        } finally {
            setIsGenerating(false);
        }
    }

    async function handleSaveAll() {
        if (generatedQuestions.length === 0) return;

        try {
            setIsSaving(true);
            // Save questions sequentially to avoid rate limits or issues
            for (const q of generatedQuestions) {
                await testApi.createQuestion({
                    content: q.content,
                    type: q.type || 'Multiple Choice',
                    category: q.category || 'AI Generated',
                    difficulty: q.difficulty || (difficulty as any),
                    options: q.options || { options: ['', '', '', ''], correct_index: 0 }
                });
            }
            toast.success(`Đã lưu ${generatedQuestions.length} câu hỏi vào ngân hàng`);
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Save AI questions error:", error);
            toast.error("Lỗi khi lưu câu hỏi");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 bg-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center text-primary group">
                            <Sparkles size={24} className="group-hover:animate-pulse" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white uppercase tracking-tight">
                                AI Soạn Đề Thông Minh
                            </h2>
                            <p className="text-xs font-bold text-white/40 uppercase tracking-widest mt-1">Sức mạnh từ Gemini AI</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} className="text-white/40" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-hidden flex">
                    {/* Left: Input */}
                    <div className="w-1/2 p-10 border-r border-slate-50 overflow-y-auto custom-scrollbar space-y-8">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nhập mô tả (JD) hoặc Kỹ năng cần test</label>
                            <textarea 
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Dán nội dung JD vào đây để AI phân tích và tạo câu hỏi sát thực tế..."
                                className="w-full h-64 bg-slate-50 border border-slate-100 rounded-3xl p-6 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số lượng câu</label>
                                <input 
                                    type="number"
                                    min={1}
                                    max={20}
                                    value={numQuestions}
                                    onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức độ</label>
                                <select 
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value as any)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="Easy">Dễ</option>
                                    <option value="Medium">Trung bình</option>
                                    <option value="Hard">Khó</option>
                                </select>
                            </div>
                        </div>

                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating || !prompt}
                            className="w-full py-5 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
                            {isGenerating ? 'Đang phân tích...' : 'Bắt đầu tạo câu hỏi'}
                        </button>
                    </div>

                    {/* Right: Results */}
                    <div className="w-1/2 p-10 bg-slate-50/50 flex flex-col overflow-hidden">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                            Kết quả gợi ý {generatedQuestions.length > 0 && <span className="text-primary font-black">({generatedQuestions.length})</span>}
                        </h3>

                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                            {isGenerating ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
                                    <BrainCircuit size={48} className="text-primary/20 mb-4" />
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI đang suy nghĩ...</p>
                                </div>
                            ) : generatedQuestions.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
                                    <Send size={48} className="text-slate-200 mb-4" />
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhấn nút bên trái để bắt đầu</p>
                                </div>
                            ) : (
                                generatedQuestions.map((q, idx) => (
                                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md animate-in slide-in-from-right-4 duration-300" style={{ animationDelay: `${idx * 100}ms` }}>
                                        <p className="text-sm font-black text-slate-700 mb-4 leading-relaxed">{q.content}</p>
                                        <div className="space-y-2">
                                            {q.options?.options.map((opt: string, optIdx: number) => (
                                                <div key={optIdx} className={`text-xs p-3 rounded-xl border ${q.options.correct_index === optIdx ? 'bg-emerald-50 border-emerald-100 text-emerald-700 font-bold' : 'bg-slate-50 border-slate-50 text-slate-500'}`}>
                                                    {String.fromCharCode(65 + optIdx)}. {opt}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 bg-white border-t border-slate-50 flex justify-end gap-4 shrink-0">
                    <button 
                        onClick={onClose}
                        className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                    >
                        Hủy bỏ
                    </button>
                    <button 
                        onClick={handleSaveAll}
                        disabled={isSaving || generatedQuestions.length === 0}
                        className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-3 active:scale-[0.98] disabled:opacity-50"
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {isSaving ? 'Đang lưu...' : `Lưu ${generatedQuestions.length} câu hỏi`}
                    </button>
                </div>
            </div>
        </div>
    );
}

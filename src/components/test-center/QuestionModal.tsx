'use client';

import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, Save, Loader2, HelpCircle, Sparkles, BrainCircuit, ShieldAlert } from 'lucide-react';
import { testApi } from '@/lib/database';
import { reviewAIQuestion } from '@/lib/gemini';
import { TestQuestion } from '@/lib/types';
import { toast } from 'react-hot-toast';

interface QuestionModalProps {
    onClose: () => void;
    onSuccess: () => void;
    question?: TestQuestion;
}

export default function QuestionModal({ onClose, onSuccess, question }: QuestionModalProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [isReviewing, setIsReviewing] = useState(false);
    const [aiFeedback, setAiFeedback] = useState<string | null>(null);

    const [formData, setFormData] = useState<Partial<TestQuestion>>(
        question || {
            type: 'Multiple Choice',
            category: 'Technical',
            content: '',
            difficulty: 'Medium',
            options: {
                options: ['', '', '', ''],
                correct_index: 0
            }
        }
    );

    async function handleAIReview() {
        if (!formData.content) return;
        try {
            setIsReviewing(true);
            const review = await reviewAIQuestion(formData.content, formData.options);
            setAiFeedback(review.feedback);
            if (review.is_valid && review.suggested_fix) {
                if (confirm(`AI Gợi ý tối ưu câu hỏi:\n\n${review.feedback}\n\nBạn có muốn áp dụng bản sửa lỗi không?`)) {
                    setFormData({
                        ...formData,
                        content: review.suggested_fix.content,
                        options: review.suggested_fix.options
                    });
                }
            } else {
                toast.success(review.feedback);
            }
        } catch (error) {
            console.error("AI Review error:", error);
            toast.error("AI Review thất bại");
        } finally {
            setIsReviewing(false);
        }
    }

    async function handleSave() {
        if (!formData.content) {
            toast.error("Vui lòng nhập nội dung câu hỏi");
            return;
        }

        try {
            setIsSaving(true);
            if (question?.id) {
                await testApi.updateQuestion(question.id, formData);
            } else {
                await testApi.createQuestion(formData);
            }
            toast.success(question ? "Cập nhật câu hỏi thành công" : "Thêm câu hỏi mới thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Save question error:", error);
            toast.error("Lỗi khi lưu câu hỏi");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (!question?.id || !confirm("Bạn có chắc chắn muốn xóa câu hỏi này không?")) return;
        
        try {
            setIsSaving(true);
            await testApi.deleteQuestion(question.id);
            toast.success("Xóa câu hỏi thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Delete question error:", error);
            toast.error("Lỗi khi xóa câu hỏi");
        } finally {
            setIsSaving(false);
        }
    }

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...(formData.options?.options || ['', '', '', ''])];
        newOptions[index] = value;
        setFormData({
            ...formData,
            options: {
                ...(formData.options || {}),
                options: newOptions
            }
        });
    };

    const handleMatchingChange = (side: 'left' | 'right', index: number, value: string) => {
        const field = side === 'left' ? 'matching_left' : 'matching_right';
        const newList = [...(formData.options?.[field] || ['', '', ''])];
        newList[index] = value;
        setFormData({
            ...formData,
            options: {
                ...(formData.options || {}),
                [field]: newList
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                            <HelpCircle size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                                {question ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
                            </h2>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Hệ thống Ngân hàng câu hỏi ATS</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-full transition-colors">
                        <X size={20} className="text-slate-400" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-10 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
                    {/* Type & Difficulty */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại câu hỏi</label>
                            <select 
                                value={formData.type}
                                onChange={(e) => {
                                    const type = e.target.value as any;
                                    let options = {};
                                    if (type === 'Multiple Choice') options = { options: ['', '', '', ''], correct_index: 0 };
                                    if (type === 'True/False') options = { options: ['True', 'False'], correct_index: 0 };
                                    if (type === 'Matching') options = { matching_left: ['', '', ''], matching_right: ['', '', ''], correct_pairs: {0:0, 1:1, 2:2} };
                                    setFormData({...formData, type, options});
                                }}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-sans"
                            >
                                <option value="Multiple Choice">Trắc nghiệm</option>
                                <option value="True/False">Đúng / Sai</option>
                                <option value="Matching">Nối đáp án (Matching)</option>
                                <option value="Fill-in-the-blanks">Điền vào chỗ trống</option>
                                <option value="Coding">Coding</option>
                                <option value="Case Study">Tự luận / Case Study</option>
                                <option value="File Upload">Upload File</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức độ</label>
                            <select 
                                value={formData.difficulty}
                                onChange={(e) => setFormData({...formData, difficulty: e.target.value as any})}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-sans"
                            >
                                <option value="Easy">Dễ</option>
                                <option value="Medium">Trung bình</option>
                                <option value="Hard">Khó</option>
                            </select>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nội dung câu hỏi</label>
                        <textarea 
                            value={formData.content}
                            onChange={(e) => setFormData({...formData, content: e.target.value})}
                            placeholder="Nhập nội dung câu hỏi tại đây..."
                            className="w-full h-32 bg-slate-50 border border-slate-100 rounded-3xl p-6 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
                        />
                    </div>

                    {/* Dynamic Fields based on Type */}
                    {(formData.type === 'Multiple Choice' || formData.type === 'True/False') && (
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Các lựa chọn & Đáp án đúng</label>
                            <div className="space-y-3">
                                {formData.options?.options?.map((option: string, idx: number) => (
                                    <div key={idx} className="flex gap-4 items-center group">
                                        <button 
                                            onClick={() => setFormData({
                                                ...formData,
                                                options: { ...formData.options, correct_index: idx }
                                            })}
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 ${formData.options.correct_index === idx ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                        >
                                            {formData.options.correct_index === idx ? <CheckCircle2 size={18} /> : <span>{String.fromCharCode(65 + idx)}</span>}
                                        </button>
                                        <input 
                                            type="text"
                                            value={option}
                                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            placeholder={`Lựa chọn ${String.fromCharCode(65 + idx)}...`}
                                            disabled={formData.type === 'True/False'}
                                            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {formData.type === 'Matching' && (
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thiết lập cặp nối (Vế trái - Vế phải)</label>
                            <div className="space-y-3">
                                {[0, 1, 2].map(idx => (
                                    <div key={idx} className="flex gap-3 items-center">
                                        <span className="text-[10px] font-black text-slate-300 w-4">{idx + 1}.</span>
                                        <input 
                                            type="text"
                                            value={formData.options?.matching_left?.[idx] || ''}
                                            onChange={(e) => handleMatchingChange('left', idx, e.target.value)}
                                            placeholder="Vế trái..."
                                            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 outline-none focus:ring-2"
                                        />
                                        <div className="w-8 h-[2px] bg-slate-100"></div>
                                        <input 
                                            type="text"
                                            value={formData.options?.matching_right?.[idx] || ''}
                                            onChange={(e) => handleMatchingChange('right', idx, e.target.value)}
                                            placeholder="Vế phải (đáp án)..."
                                            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 outline-none focus:ring-2"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {formData.type === 'Fill-in-the-blanks' && (
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đáp án đúng</label>
                            <input 
                                type="text"
                                value={formData.correct_answer || ''}
                                onChange={(e) => setFormData({...formData, correct_answer: e.target.value})}
                                placeholder="Nhập đáp án chính xác..."
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                            />
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2 ml-1">* Hệ thống sẽ so khớp chính xác văn bản này để chấm điểm.</p>
                        </div>
                    )}

                    {formData.type === 'Coding' && (
                        <div className="p-6 bg-slate-900 rounded-3xl border border-white/5 space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Compiler Mode: Node.js / Python</label>
                                <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-[8px] font-black">PREMIUM</span>
                            </div>
                            <div className="font-mono text-xs text-emerald-400/60 p-4 bg-black/20 rounded-xl border border-white/5">
                                // Editor placeholder<br/>
                                function test() &#123;<br/>
                                &nbsp;&nbsp;return true;<br/>
                                &#125;
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 pt-4 border-t border-slate-50">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Danh mục (Category)</label>
                        <input 
                            type="text"
                            value={formData.category}
                            onChange={(e) => setFormData({...formData, category: e.target.value})}
                            placeholder="Vd: React, Logic, Tiếng Anh..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
                    </div>
                </div>

                {/* AI Review Tool */}
                <div className="mx-10 my-4 p-6 bg-slate-900 rounded-[2.5rem] border border-white/5 space-y-4">
                    <div className="flex items-center gap-3 text-emerald-400">
                        <Sparkles size={18} />
                        <span className="text-[10px] font-black uppercase tracking-widest">AI Suite - Thẩm định thông minh</span>
                    </div>
                    <p className="text-[11px] text-white/40 font-bold leading-relaxed">Sử dụng AI để kiểm tra độ chính xác, logic và tối ưu hóa câu từ cho câu hỏi này.</p>
                    <button 
                        type="button"
                        onClick={handleAIReview}
                        disabled={isReviewing || !formData.content}
                        className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {isReviewing ? <Loader2 className="animate-spin" size={14} /> : <BrainCircuit size={14} />}
                        {isReviewing ? 'Đang thẩm định...' : 'AI Thẩm định câu hỏi'}
                    </button>
                    {aiFeedback && (
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-start gap-3">
                            <ShieldAlert size={14} className="text-amber-400 mt-0.5" />
                            <p className="text-[10px] text-white/60 font-bold leading-tight">{aiFeedback}</p>
                        </div>
                    )}
                </div>

                <div className="p-8 bg-white border-t border-slate-50 flex justify-between items-center shrink-0">
                    <div>
                        {question && (
                            <button 
                                onClick={handleDelete}
                                disabled={isSaving}
                                className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-100 transition-all flex items-center gap-2"
                            >
                                <Trash2 size={16} /> Xóa câu hỏi
                            </button>
                        )}
                    </div>
                    <div className="flex gap-4">
                        <button 
                            onClick={onClose}
                            className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                        >
                            Hủy bỏ
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-3 active:scale-[0.98]"
                        >
                            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {isSaving ? 'Đang lưu...' : 'Lưu câu hỏi'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

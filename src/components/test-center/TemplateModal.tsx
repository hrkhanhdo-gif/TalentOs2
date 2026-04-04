'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Loader2, FileText, Clock, Target, Plus, Search, CheckCircle2, Trash2, Sparkles } from 'lucide-react';
import { testApi } from '@/lib/database';
import { TestTemplate, TestQuestion } from '@/lib/types';
import { toast } from 'react-hot-toast';

interface TemplateModalProps {
    onClose: () => void;
    onSuccess: () => void;
    template?: TestTemplate;
}

export default function TemplateModal({ onClose, onSuccess, template }: TemplateModalProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [allQuestions, setAllQuestions] = useState<TestQuestion[]>([]);
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState<Partial<TestTemplate>>(
        template || {
            name: '',
            description: '',
            duration_minutes: 30,
            passing_score: 50,
            questions: [],
            settings: {
                randomize: false,
                randomize_options: false,
                anti_cheat: false,
                show_result_immediately: false,
                show_points: true,
                show_pass_fail: true
            }
        }
    );

    useEffect(() => {
        loadQuestions();
    }, []);

    async function loadQuestions() {
        try {
            setIsLoadingQuestions(true);
            const data = await testApi.getQuestions();
            setAllQuestions(data);
        } catch (error) {
            console.error("Error loading questions:", error);
        } finally {
            setIsLoadingQuestions(false);
        }
    }

    async function handleSave() {
        if (!formData.name) {
            toast.error("Vui lòng nhập tên đề thi");
            return;
        }
        if (!formData.questions?.length) {
            toast.error("Vui lòng chọn ít nhất một câu hỏi");
            return;
        }

        try {
            setIsSaving(true);
            if (template?.id) {
                await testApi.updateTemplate(template.id, formData);
            } else {
                await testApi.createTemplate(formData);
            }
            toast.success(template ? "Cập nhật đề thi thành công" : "Tạo đề thi mới thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Save template error:", error);
            toast.error("Lỗi khi lưu đề thi");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (!template?.id || !confirm("Bạn có chắc chắn muốn xóa mẫu đề thi này không?")) return;
        
        try {
            setIsSaving(true);
            await testApi.deleteTemplate(template.id);
            toast.success("Xóa đề thi thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Delete template error:", error);
            toast.error("Lỗi khi xóa đề thi");
        } finally {
            setIsSaving(false);
        }
    }

    const [smartPick, setSmartPick] = useState({
        category: '',
        difficulty: 'Medium',
        count: 5
    });

    const toggleQuestion = (id: string) => {
        const currentQuestions = formData.questions || [];
        if (currentQuestions.includes(id)) {
            setFormData({ ...formData, questions: currentQuestions.filter(qId => qId !== id) });
        } else {
            setFormData({ ...formData, questions: [...currentQuestions, id] });
        }
    };

    const autoPickQuestions = () => {
        const available = allQuestions.filter(q => 
            (!smartPick.category || q.category === smartPick.category) &&
            (q.difficulty === smartPick.difficulty) &&
            !(formData.questions || []).includes(q.id)
        );

        if (available.length === 0) {
            toast.error("Không tìm thấy câu hỏi phù hợp tiêu chí");
            return;
        }

        const countToPick = Math.min(smartPick.count, available.length);
        const shuffled = [...available].sort(() => 0.5 - Math.random());
        const pickedIds = shuffled.slice(0, countToPick).map(q => q.id);

        setFormData({
            ...formData,
            questions: [...(formData.questions || []), ...pickedIds]
        });
        toast.success(`Đã tự động chọn ${pickedIds.length} câu hỏi`);
    };

    const filteredQuestions = allQuestions.filter(q => 
        q.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                                {template ? 'Chỉnh sửa đề thi' : 'Thiết kế đề thi mới'}
                            </h2>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Cấu hình đề thi & Chọn câu hỏi</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-full transition-colors">
                        <X size={20} className="text-slate-400" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-hidden flex">
                    {/* Left Panel: Settings */}
                    <div className="w-1/3 p-10 border-r border-slate-50 overflow-y-auto custom-scrollbar space-y-8">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên đề thi</label>
                                <input 
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="Vd: Test React Senior, Logic Level 2..."
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả đề thi</label>
                                <textarea 
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Mô tả nội dung hoặc mục tiêu bài thi..."
                                    className="w-full h-24 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thời gian (Phút)</label>
                                <div className="relative">
                                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input 
                                        type="number"
                                        value={formData.duration_minutes}
                                        onChange={(e) => setFormData({...formData, duration_minutes: parseInt(e.target.value)})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Điểm đạt (%)</label>
                                <div className="relative">
                                    <Target className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input 
                                        type="number"
                                        value={formData.passing_score}
                                        onChange={(e) => setFormData({...formData, passing_score: parseInt(e.target.value)})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cài đặt nâng cao</label>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-600">Xáo trộn câu hỏi</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.randomize}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, randomize: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-600">Xáo trộn đáp án</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.randomize_options}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, randomize_options: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-rose-50 rounded-2xl border border-rose-100">
                                    <span className="text-xs font-bold text-rose-600">Chống gian lận (Khóa Tab)</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.anti_cheat}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, anti_cheat: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-rose-300 text-rose-600 focus:ring-rose-500"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-600">Hiển thị kết quả ngay</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.show_result_immediately}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, show_result_immediately: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-600">Hiển thị số điểm</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.show_points}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, show_points: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-600">Hiển thị Đạt/Trượt</span>
                                    <input 
                                        type="checkbox" 
                                        checked={formData.settings?.show_pass_fail}
                                        onChange={(e) => setFormData({...formData, settings: {...formData.settings!, show_pass_fail: e.target.checked}})}
                                        className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Question Selection */}
                    <div className="flex-1 p-10 flex flex-col overflow-hidden">
                        <div className="flex flex-col gap-6 mb-8 shrink-0">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                Chọn câu hỏi từ thư viện <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-md text-[10px]">{formData.questions?.length} đã chọn</span>
                            </h3>
                            
                            {/* Smart Pick Tool */}
                            <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/5 space-y-4">
                                <div className="flex items-center gap-3 text-emerald-400">
                                    <Sparkles size={16} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Thiết kế thông minh</span>
                                </div>
                                <div className="grid grid-cols-3 gap-3">
                                    <select 
                                        value={smartPick.category}
                                        onChange={(e) => setSmartPick({...smartPick, category: e.target.value})}
                                        className="bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold text-white outline-none focus:ring-1 focus:ring-emerald-500"
                                    >
                                        <option value="" className="text-slate-900">Mọi danh mục</option>
                                        {Array.from(new Set(allQuestions.map(q => q.category))).map(cat => (
                                            <option key={cat} value={cat} className="text-slate-900">{cat}</option>
                                        ))}
                                    </select>
                                    <select 
                                        value={smartPick.difficulty}
                                        onChange={(e) => setSmartPick({...smartPick, difficulty: e.target.value as any})}
                                        className="bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold text-white outline-none focus:ring-1 focus:ring-emerald-500"
                                    >
                                        <option value="Easy" className="text-slate-900">Dễ</option>
                                        <option value="Medium" className="text-slate-900">Trung bình</option>
                                        <option value="Hard" className="text-slate-900">Khó</option>
                                    </select>
                                    <div className="flex gap-2">
                                        <input 
                                            type="number" 
                                            value={smartPick.count}
                                            onChange={(e) => setSmartPick({...smartPick, count: parseInt(e.target.value)})}
                                            className="w-16 bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold text-white outline-none"
                                        />
                                        <button 
                                            onClick={autoPickQuestions}
                                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase transition-all shadow-lg shadow-emerald-500/20"
                                        >
                                            Auto-pick
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                                <input 
                                    type="text" 
                                    placeholder="Tìm kiếm câu hỏi..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-sm"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                            {isLoadingQuestions ? (
                                <div className="flex items-center justify-center h-40">
                                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                                </div>
                            ) : filteredQuestions.length === 0 ? (
                                <div className="text-center py-20 text-slate-300">
                                    <Search size={40} className="mx-auto mb-4 opacity-20" />
                                    <p className="text-xs font-black uppercase tracking-widest">Không tìm thấy câu hỏi nào</p>
                                </div>
                            ) : (
                                filteredQuestions.map(question => (
                                    <div 
                                        key={question.id}
                                        onClick={() => toggleQuestion(question.id)}
                                        className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex items-start gap-4 ${formData.questions?.includes(question.id) ? 'bg-emerald-50 border-emerald-200 shadow-lg shadow-emerald-500/5' : 'bg-white border-slate-50 hover:border-slate-200'}`}
                                    >
                                        <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center transition-all ${formData.questions?.includes(question.id) ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                            {formData.questions?.includes(question.id) ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-700 mb-2 leading-relaxed">{question.content}</p>
                                            <div className="flex gap-3">
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{question.type}</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">•</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{question.category}</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">•</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{question.difficulty}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-8 bg-white border-t border-slate-50 flex justify-between items-center shrink-0">
                    <div>
                        {template && (
                            <button 
                                onClick={handleDelete}
                                disabled={isSaving}
                                className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-100 transition-all flex items-center gap-2"
                            >
                                <Trash2 size={16} /> Xóa đề thi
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
                            {isSaving ? 'Đang lưu...' : 'Lưu mẫu đề thi'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

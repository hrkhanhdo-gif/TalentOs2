'use client';

import React, { useState, useEffect } from 'react';
import { 
    X, Send, Clipboard, 
    FileText, Clock, Award, 
    ChevronRight, CheckCircle2,
    Loader2
} from 'lucide-react';
import { scorecardApi, testApi } from '@/lib/database';
import { createTestAttemptAction } from '@/app/actions/test';
import toast from 'react-hot-toast';

interface SendTestModalProps {
    candidate: any;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function SendTestModal({ candidate, onClose, onSuccess }: SendTestModalProps) {
    const [templates, setTemplates] = useState<any[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [invitationLink, setInvitationLink] = useState('');

    useEffect(() => {
        loadTemplates();
    }, []);

    const loadTemplates = async () => {
        setIsLoading(true);
        try {
            const { data } = await scorecardApi.getAll() as any; // Using scorecard as placeholder if tests empty
            // For now, let's fetch real test templates
            const testTemplates = await (testApi as any).getAllTemplates(); // I'll add this to database.ts
            setTemplates(testTemplates || []);
        } catch (error) {
            console.error("Failed to load templates", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendInvitation = async () => {
        if (!selectedTemplate) return;
        setIsSubmitting(true);
        try {
            const res = await createTestAttemptAction(candidate.id, selectedTemplate);
            if (res.success) {
                toast.success("Đã tạo lời mời làm bài test!");
                setInvitationLink(`${window.location.origin}/test-center?id=${res.data.id}`);
                if (onSuccess) onSuccess();
            } else {
                toast.error(res.message);
            }
        } catch (error) {
            toast.error("Lỗi khi tạo lời mời");
        } finally {
            setIsSubmitting(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(invitationLink);
        toast.success("Đã sao chép liên kết!");
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white relative">
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                            <Send size={28} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black tracking-tight">MỜI LÀM BÀI TEST</h2>
                            <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mt-1">Đánh giá năng lực: {candidate.name}</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 flex-1 overflow-y-auto space-y-8 custom-scrollbar">
                    {invitationLink ? (
                        <div className="space-y-6 animate-in slide-in-from-bottom-4">
                            <div className="p-8 bg-emerald-50 rounded-[2rem] border-2 border-dashed border-emerald-200 text-center space-y-4">
                                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                                    <CheckCircle2 size={32} />
                                </div>
                                <h3 className="text-lg font-black text-emerald-800">Tạo lời mời thành công!</h3>
                                <p className="text-xs font-bold text-emerald-600/70 max-w-sm mx-auto">Gửi liên kết sau cho ứng viên để họ bắt đầu làm bài đánh giá trực tuyến.</p>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đường dẫn khảo thí</label>
                                <div className="flex gap-2">
                                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-600 truncate">
                                        {invitationLink}
                                    </div>
                                    <button 
                                        onClick={copyToClipboard}
                                        className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95 shrink-0"
                                    >
                                        <Clipboard size={18} />
                                    </button>
                                </div>
                            </div>

                            <button onClick={onClose} className="w-full py-4 text-xs font-black uppercase text-slate-500 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-all">Đóng cửa sổ</button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chọn đề thi mẫu</h3>
                                {isLoading ? (
                                    <div className="flex justify-center p-12">
                                        <Loader2 className="animate-spin text-blue-500" />
                                    </div>
                                ) : (
                                    <div className="grid gap-3">
                                        {templates.length === 0 ? (
                                            <p className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50 rounded-2xl">Không tìm thấy mẫu đề thi nào trong hệ thống.</p>
                                        ) : (
                                            templates.map((tpl) => (
                                                <button
                                                    key={tpl.id}
                                                    onClick={() => setSelectedTemplate(tpl.id)}
                                                    className={`p-5 rounded-[1.5rem] border text-left transition-all group flex items-center justify-between ${
                                                        selectedTemplate === tpl.id 
                                                        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/10' 
                                                        : 'bg-white border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className="flex gap-4 items-center">
                                                        <div className={`p-3 rounded-xl transition-colors ${selectedTemplate === tpl.id ? 'bg-blue-500 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-500'}`}>
                                                            <FileText size={20} />
                                                        </div>
                                                        <div>
                                                            <p className={`text-sm font-black transition-colors ${selectedTemplate === tpl.id ? 'text-blue-900' : 'text-slate-700'}`}>{tpl.name}</p>
                                                            <div className="flex gap-3 mt-1 items-center">
                                                                <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                                                    <Clock size={10} /> {tpl.duration_minutes} phút
                                                                </span>
                                                                <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                                                <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                                                    <Award size={10} /> Đạt: {tpl.passing_score}%
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={18} className={`transition-all ${selectedTemplate === tpl.id ? 'text-blue-500 translate-x-1' : 'text-slate-200 opacity-0 group-hover:opacity-100'}`} />
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <button
                                    disabled={!selectedTemplate || isSubmitting}
                                    onClick={handleSendInvitation}
                                    className={`w-full py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-200 ${
                                        selectedTemplate && !isSubmitting 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95' 
                                        : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="animate-spin" size={16} />
                                    ) : (
                                        <><Send size={16} /> Gửi lời mời làm bài</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

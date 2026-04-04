'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, Loader2, FileText, Sparkles, User, Mail as MailIcon, Layers } from 'lucide-react';
import { systemSettingsApi } from '@/lib/database';
import { sendGmail } from '@/app/actions/talentmail';
import { toast } from 'react-hot-toast';

interface EmailComposeModalProps {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: {
        to?: string;
        subject?: string;
        content?: string;
        threadId?: string;
        candidateId?: string;
    };
}

export default function EmailComposeModal({ onClose, onSuccess, initialData }: EmailComposeModalProps) {
    const [isSending, setIsSending] = useState(false);
    const [templates, setTemplates] = useState<any[]>([]);
    const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
    const [formData, setFormData] = useState({
        to: initialData?.to || '',
        subject: initialData?.subject || '',
        content: initialData?.content || '',
        threadId: initialData?.threadId || '',
        candidateId: initialData?.candidateId || ''
    });
    const [signature, setSignature] = useState('');

    useEffect(() => {
        loadTemplates();
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const response = await fetch('/api/talentmail/settings');
            const data = await response.json();
            if (data.signature) {
                setSignature(data.signature);
                // Nếu là thư mới (không có initial content dài), chèn signature
                if (!initialData?.content) {
                    setFormData(prev => ({
                        ...prev,
                        content: prev.content + "\n\n" + data.signature.replace(/<[^>]*>/g, '') // Tạm thời strip HTML cho textarea
                    }));
                }
            }
        } catch (err) {
            console.error("Error loading settings:", err);
        }
    };

    const loadTemplates = async () => {
        try {
            const data = await systemSettingsApi.getByType('EMAIL_TEMPLATE');
            setTemplates(data || []);
        } catch (error) {
            console.error("Error loading templates:", error);
        } finally {
            setIsLoadingTemplates(false);
        }
    };

    const handleApplyTemplate = (tpl: any) => {
        setFormData(prev => ({
            ...prev,
            subject: tpl.value.subject || prev.subject,
            content: tpl.value.body || prev.content
        }));
        toast.success(`Đã áp dụng mẫu: ${tpl.key}`);
    };

    const handleSend = async () => {
        if (!formData.to || !formData.subject || !formData.content) {
            toast.error("Vui lòng điền đầy đủ thông tin");
            return;
        }

        setIsSending(true);
        try {
            const result = await sendGmail({
                to: formData.to,
                subject: formData.subject,
                content: formData.content,
                threadId: formData.threadId,
                candidate_id: formData.candidateId
            });

            if (result.success) {
                toast.success("Đã gửi email thành công!");
                onSuccess();
                onClose();
            } else {
                toast.error(result.message || "Lỗi khi gửi email");
            }
        } catch (error: any) {
            toast.error("Lỗi hệ thống: " + error.message);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 bg-primary flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4 text-white">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                            <Send size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black uppercase tracking-tight">Soạn thư mới</h2>
                            <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest">Gửi qua Gmail / Talentmail</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-hidden flex">
                    {/* Main Content */}
                    <div className="flex-1 p-8 overflow-y-auto space-y-6">
                        <div className="space-y-4">
                            <div className="relative group">
                                <label className="absolute left-4 top-3 text-[10px] font-black text-slate-400 uppercase tracking-widest transition-all group-focus-within:text-primary">Đến</label>
                                <div className="absolute left-4 top-8 text-slate-300"><User size={16} /></div>
                                <input 
                                    type="text"
                                    value={formData.to}
                                    onChange={e => setFormData({...formData, to: e.target.value})}
                                    placeholder="email@example.com"
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 pt-7 pb-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all shadow-sm"
                                />
                            </div>

                            <div className="relative group">
                                <label className="absolute left-4 top-3 text-[10px] font-black text-slate-400 uppercase tracking-widest transition-all group-focus-within:text-primary">Tiêu đề</label>
                                <div className="absolute left-4 top-8 text-slate-300"><MailIcon size={16} /></div>
                                <input 
                                    type="text"
                                    value={formData.subject}
                                    onChange={e => setFormData({...formData, subject: e.target.value})}
                                    placeholder="Nhập tiêu đề email..."
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 pt-7 pb-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all shadow-sm"
                                />
                            </div>

                            <div className="relative group">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Nội dung thư</label>
                                <textarea 
                                    value={formData.content}
                                    onChange={e => setFormData({...formData, content: e.target.value})}
                                    rows={12}
                                    placeholder="Viết nội dung thư tại đây..."
                                    className="w-full bg-slate-50 border border-slate-100 rounded-3xl p-6 text-sm font-medium text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all shadow-sm leading-relaxed"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                             <Sparkles className="text-primary w-4 h-4" />
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Mẹo: Sử dụng dấu {"{{ }}"} để chèn dữ liệu tự động</span>
                        </div>
                    </div>

                    {/* Sidebar: Templates */}
                    <div className="w-72 bg-slate-50 border-l border-slate-100 flex flex-col p-6 space-y-6">
                        <div className="flex items-center gap-2 text-slate-400">
                             <Layers size={16} />
                             <h3 className="text-[10px] font-black uppercase tracking-widest">Thư viện mẫu</h3>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                            {isLoadingTemplates ? (
                                [1,2,3].map(i => <div key={i} className="h-16 bg-slate-200/50 rounded-2xl animate-pulse" />)
                            ) : templates.length > 0 ? (
                                templates.map(tpl => (
                                    <button
                                        key={tpl.id}
                                        onClick={() => handleApplyTemplate(tpl)}
                                        className="w-full p-4 bg-white border border-slate-100 rounded-2xl text-left hover:border-primary hover:shadow-lg transition-all group"
                                    >
                                        <p className="text-xs font-black text-slate-700 mb-1 group-hover:text-primary transition-colors">{tpl.key}</p>
                                        <p className="text-[10px] text-slate-400 line-clamp-1">{tpl.value.subject}</p>
                                    </button>
                                ))
                            ) : (
                                <div className="text-center py-10">
                                    <FileText className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Chưa có mẫu nào</p>
                                </div>
                            )}
                        </div>

                        <div className="pt-6 border-t border-slate-200">
                            <button 
                                onClick={handleSend}
                                disabled={isSending}
                                className="w-full py-4 bg-primary text-white font-black rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                            >
                                {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                {isSending ? 'ĐANG GỬI...' : 'GỬI NGAY'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

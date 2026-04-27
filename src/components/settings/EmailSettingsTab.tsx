'use client';

import React, { useState, useEffect } from 'react';
import { Mail, Save, Server, KeyRound, Loader2, Send, CheckCircle2, Calendar, Lock, Plus, PenSquare, Trash2, ShieldCheck, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { systemSettingsApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';

export function EmailSettingsTab() {
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    const [emailConfig, setEmailConfig] = useState({
        provider: 'gmail',
        senderName: 'DTK RECRUIT',
        senderEmail: '',
        appPassword: '',
        googleClientEmail: '',
        googlePrivateKey: '',
    });

    const [templates, setTemplates] = useState<any[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<any | null>(null);
    const [formData, setFormData] = useState({ name: '', subject: '', content: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const [settings, tplData] = await Promise.all([
                systemSettingsApi.getByType('SYSTEM'),
                systemSettingsApi.getByType('EMAIL_TEMPLATE')
            ]);
            
            const newConfig = { ...emailConfig };
            settings.forEach(s => {
                if (s.key === 'SMTP_USER') newConfig.senderEmail = s.value;
                if (s.key === 'SMTP_PASS') newConfig.appPassword = s.value;
                if (s.key === 'COMPANY_NAME') newConfig.senderName = s.value;
                if (s.key === 'GOOGLE_CLIENT_EMAIL') newConfig.googleClientEmail = s.value;
                if (s.key === 'GOOGLE_PRIVATE_KEY') newConfig.googlePrivateKey = s.value;
            });
            
            setEmailConfig(newConfig);
            setTemplates(tplData || []);
        } catch (error) {
            console.error("Lỗi load dữ liệu:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (field: keyof typeof emailConfig, value: string) => {
        setEmailConfig(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveConfig = async () => {
        setIsSaving(true);
        try {
            const updates = [
                { type: 'SYSTEM', key: 'SMTP_USER', value: emailConfig.senderEmail },
                { type: 'SYSTEM', key: 'SMTP_PASS', value: emailConfig.appPassword },
                { type: 'SYSTEM', key: 'COMPANY_NAME', value: emailConfig.senderName },
                { type: 'SYSTEM', key: 'GOOGLE_CLIENT_EMAIL', value: emailConfig.googleClientEmail },
                { type: 'SYSTEM', key: 'GOOGLE_PRIVATE_KEY', value: emailConfig.googlePrivateKey },
            ];

            await Promise.all(updates.map(u => systemSettingsApi.upsert(u.type, u.key, u.value)));
            toast.success("Đã cập nhật cấu hình hệ thống!");
        } catch (error) {
             toast.error("Lỗi cập nhật cấu hình.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddTemplate = async () => {
        if (!formData.name.trim()) return;
        try {
            const newTpl = await systemSettingsApi.create({
                type: 'EMAIL_TEMPLATE',
                key: formData.name,
                value: { subject: formData.subject, body: formData.content },
                is_active: true
            });
            if (newTpl) {
                setTemplates([...templates, newTpl]);
                setFormData({ name: '', subject: '', content: '' });
                setIsAdding(false);
                toast.success("Đã thêm mẫu mới!");
            }
        } catch (error) {
            toast.error("Lỗi khi thêm mẫu.");
        }
    };

    const handleUpdateTemplate = async () => {
        if (!editingTemplate) return;
        try {
            const updated = await systemSettingsApi.update(editingTemplate.id, { 
                key: formData.name,
                value: { subject: formData.subject, body: formData.content } 
            });
            if (updated) {
                setTemplates(templates.map(t => t.id === editingTemplate.id ? updated : t));
                setEditingTemplate(null);
                setFormData({ name: '', subject: '', content: '' });
                toast.success("Đã cập nhật mẫu thư!");
            }
        } catch (error) {
            toast.error("Lỗi khi cập nhật.");
        }
    };

    const startEdit = (tpl: any) => {
        setEditingTemplate(tpl);
        setFormData({
            name: tpl.key,
            subject: tpl.value.subject || '',
            content: tpl.value.body || ''
        });
    };

    const handleDeleteTemplate = async (id: string) => {
        if (!confirm("Xóa mẫu thư này?")) return;
        try {
            await systemSettingsApi.delete(id);
            setTemplates(templates.filter(t => t.id !== id));
            toast.success("Đã xóa mẫu thư.");
        } catch (error) {
            toast.error("Lỗi khi xóa.");
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-6">
                <div>
                   <h2 className="text-2xl font-black text-slate-800 tracking-tight">Cấu hình Email & Mẫu tin nhắn</h2>
                   <p className="text-sm font-medium text-slate-500 mt-1">Quản lý tự động hóa quy trình liên lạc với ứng viên.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-12">
                {/* 1. KHU VỰC TRUNG TÂM: MẪU EMAIL */}
                <div className="bg-white border border-slate-200 rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden flex flex-col min-h-[600px]">
                    <div className="bg-sky-500 p-8 flex justify-between items-center text-white">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                <Mail size={24} />
                            </div>
                            <div>
                                <h3 className="font-black text-xl uppercase tracking-tighter">Thư viện Mẫu Email (Templates)</h3>
                                <p className="text-xs font-bold text-sky-100 opacity-80 uppercase tracking-widest mt-0.5">Edit/Create professional emails</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => { setIsAdding(true); setEditingTemplate(null); setFormData({name:'', subject:'', content:''}); }}
                            className="bg-white text-sky-600 px-6 py-3 rounded-2xl font-black text-sm hover:bg-sky-50 transition-all shadow-xl flex items-center gap-2 active:scale-95"
                        >
                            <Plus size={18} /> TẠO MẪU MỚI
                        </button>
                    </div>

                    <div className="p-10">
                        {/* Inline Form for Add/Edit */}
                        {(isAdding || editingTemplate) && (
                            <div className="bg-sky-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-sky-200 mb-10 animate-in slide-in-from-top-6 duration-500 shadow-inner">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                     <div>
                                        <label className="text-[10px] font-black text-sky-700 uppercase mb-2 block tracking-widest">Tên định danh (Dùng để tìm kiếm)</label>
                                        <input 
                                            value={formData.name}
                                            onChange={e => setFormData({...formData, name: e.target.value})}
                                            placeholder="Ví dụ: Thư mời phỏng vấn (Vòng 1)"
                                            className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold focus:ring-4 focus:ring-sky-500/10 focus:border-sky-400 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-sky-700 uppercase mb-2 block tracking-widest">Tiêu đề Email hiển thị với ứng viên</label>
                                        <input 
                                            value={formData.subject}
                                            onChange={e => setFormData({...formData, subject: e.target.value})}
                                            placeholder="Tiêu đề: [CÔNG TY] Thư mời phỏng vấn - {{candidate_name}}"
                                            className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold focus:ring-4 focus:ring-sky-500/10 focus:border-sky-400 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="mb-8">
                                    <label className="text-[10px] font-black text-sky-700 uppercase mb-2 block tracking-widest">Nội dung chi tiết (Rich Text)</label>
                                    <textarea 
                                        value={formData.content}
                                        onChange={e => setFormData({...formData, content: e.target.value})}
                                        rows={8}
                                        placeholder="Kính chào {{candidate_name}}, chúng tôi trân trọng mời bạn tham gia..."
                                        className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium focus:ring-4 focus:ring-sky-500/10 focus:border-sky-400 outline-none transition-all leading-relaxed"
                                    />
                                    <div className="flex gap-2 mt-3">
                                        {['{{candidate_name}}', '{{job_position}}', '{{interview_time}}', '{{company_name}}'].map(tag => (
                                            <span key={tag} className="bg-sky-100 text-sky-600 px-2 py-1 rounded text-[10px] font-bold cursor-copy hover:bg-sky-200">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-3 justify-end">
                                     <button 
                                        onClick={() => { setIsAdding(false); setEditingTemplate(null); setFormData({name:'', subject:'', content:''}); }}
                                        className="px-8 py-3 rounded-2xl text-sm font-black text-slate-500 hover:bg-slate-200 transition-all"
                                    >
                                        HỦY BỎ
                                    </button>
                                    <button 
                                        onClick={editingTemplate ? handleUpdateTemplate : handleAddTemplate}
                                        className="bg-sky-500 text-white px-10 py-3 rounded-2xl text-sm font-black hover:bg-sky-600 transition-all shadow-xl shadow-sky-500/20 active:scale-95"
                                    >
                                        {editingTemplate ? 'LƯU THAY ĐỔI' : 'TẠO MẪU NGAY'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Templates Library Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {templates.map((tpl) => (
                                <div key={tpl.id} className="bg-slate-50 border border-slate-100 rounded-[2rem] p-6 shadow-sm hover:border-sky-300 hover:bg-white hover:shadow-xl transition-all relative group overflow-hidden border-b-4 border-b-transparent hover:border-b-sky-500">
                                     <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-bl-full -z-0"></div>
                                     <div className="relative z-10">
                                         <div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center text-sky-500 mb-4 group-hover:scale-110 transition-transform">
                                             <Mail size={18} />
                                         </div>
                                         <h4 className="font-black text-slate-800 text-lg mb-1 leading-tight">{tpl.key}</h4>
                                         <p className="text-xs font-bold text-slate-400 mb-6 truncate italic">{tpl.value?.subject || 'Không có tiêu đề'}</p>
                                         
                                         <div className="flex gap-2 pt-4 border-t border-slate-100">
                                              <button 
                                                onClick={() => startEdit(tpl)}
                                                className="flex-1 bg-white border border-slate-200 text-sky-600 py-2.5 rounded-xl text-[10px] font-black hover:bg-sky-500 hover:text-white hover:border-sky-500 transition-all shadow-sm"
                                              >
                                                CHỈNH SỬA
                                              </button>
                                              <button 
                                                onClick={() => handleDeleteTemplate(tpl.id)}
                                                className="bg-rose-50 text-rose-500 p-2.5 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                              >
                                                <Trash2 size={16} />
                                              </button>
                                         </div>
                                     </div>
                                </div>
                            ))}
                            
                            {templates.length === 0 && !isAdding && (
                                <div className="col-span-full py-20 flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem]">
                                    <div className="w-16 h-16 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mb-4">
                                        <Mail size={32} />
                                    </div>
                                    <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Thư viện mẫu đang trống</p>
                                    <button 
                                        onClick={() => setIsAdding(true)}
                                        className="mt-4 text-sky-500 font-bold text-sm hover:underline"
                                    >
                                        Bắt đầu tạo mẫu đầu tiên của bạn
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. CẤU HÌNH KỸ THUẬT (MÁY CHỦ) - HÀNG CUỐI */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* SMTP Config */}
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-sky-500/20 text-sky-400 rounded-xl flex items-center justify-center">
                                    <Server size={20} />
                                </div>
                                <h3 className="font-black text-slate-200 uppercase tracking-tighter text-sm">Cấu hình SMTP Máy chủ Gửi</h3>
                            </div>
                            <button 
                                onClick={handleSaveConfig}
                                disabled={isSaving}
                                className="bg-sky-500 text-white p-2.5 rounded-xl hover:bg-sky-600 transition-all"
                            >
                                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Tên người gửi mặc định</label>
                                    <input 
                                        type="text" 
                                        value={emailConfig.senderName}
                                        onChange={e => handleChange('senderName', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm font-bold text-white focus:ring-4 focus:ring-sky-500/20 outline-none transition-all placeholder:text-slate-600" 
                                        placeholder="Ví dụ: DTK RECRUIT"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Email tài khoản (Username)</label>
                                    <input 
                                        type="text" 
                                        value={emailConfig.senderEmail}
                                        onChange={e => handleChange('senderEmail', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm font-bold text-white focus:ring-4 focus:ring-sky-500/20 outline-none transition-all placeholder:text-slate-600" 
                                        placeholder="hr@example.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Mật khẩu ứng dụng (App Password)</label>
                                    <div className="relative">
                                        <input 
                                            type="password" 
                                            value={emailConfig.appPassword}
                                            onChange={e => handleChange('appPassword', e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-5 py-3.5 text-sm font-bold text-white focus:ring-4 focus:ring-sky-500/20 outline-none transition-all" 
                                            placeholder="••••••••••••••••"
                                        />
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"><Lock size={16} /></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Google Services */}
                    <div className="bg-emerald-50 border border-emerald-100 rounded-[3rem] p-10 relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-bl-[100px] -z-0"></div>
                        <div className="relative z-10">
                            <div className="w-16 h-16 bg-emerald-500 text-white rounded-[1.5rem] flex items-center justify-center mb-8 shadow-xl shadow-emerald-500/20 group-hover:rotate-6 transition-transform">
                                <ShieldCheck size={32} />
                            </div>
                            <h3 className="font-black text-slate-800 uppercase tracking-tighter text-2xl mb-4 leading-tight">Tính năng AI Lịch hẹn & Google Meet</h3>
                            <p className="text-sm font-medium text-slate-600 leading-relaxed max-w-sm">
                                Để AI có thể tự động kiểm tra lịch trống và tạo link Google Meet cho ứng viên, bạn cần tích hợp Google Service Account.
                            </p>
                            
                            <div className="mt-8 space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-2 block">Service Account Email</label>
                                    <input 
                                        type="text" 
                                        value={emailConfig.googleClientEmail}
                                        onChange={e => handleChange('googleClientEmail', e.target.value)}
                                        className="w-full bg-white border border-emerald-200 rounded-2xl px-5 py-3.5 text-xs font-bold text-emerald-900 outline-none focus:ring-4 focus:ring-emerald-500/10" 
                                        placeholder="xxx@xxx.iam.gserviceaccount.com"
                                    />
                                </div>
                                <button className="bg-white border-2 border-emerald-200 text-emerald-600 px-6 py-3 rounded-2xl font-black text-xs hover:bg-emerald-100 transition-all flex items-center gap-2 active:scale-95">
                                    <Lock size={14} /> CẬP NHẬT PRIVATE KEY (JSON)
                                </button>
                            </div>
                        </div>
                        
                        <div className="mt-10 pt-8 border-t border-emerald-200/50 flex items-center gap-4">
                            <div className="flex -space-x-3">
                                {[1,2,3].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-emerald-50 bg-sky-100 flex items-center justify-center text-[8px] font-black overflow-hidden ring-2 ring-emerald-100">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+10}`} alt="avatar" />
                                    </div>
                                ))}
                            </div>
                            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Đã bảo mật mã hóa đầu cuối</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

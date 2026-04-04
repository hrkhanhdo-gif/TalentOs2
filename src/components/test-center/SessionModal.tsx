'use client';

import React, { useState } from 'react';
import { X, Save, Loader2, Calendar, Users, Globe, Lock, QrCode, Copy, ExternalLink, Trash2, Award } from 'lucide-react';
import { testSessionApi, supabase } from '@/lib/database';
import { TestSession, TestTemplate, TestAttempt } from '@/lib/types';
import ResultDetailModal from './ResultDetailModal';
import { toast } from 'react-hot-toast';

interface SessionModalProps {
    onClose: () => void;
    onSuccess: () => void;
    session?: TestSession;
    templates: TestTemplate[];
}

export default function SessionModal({ onClose, onSuccess, session, templates }: SessionModalProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'settings' | 'attempts'>(session ? 'attempts' : 'settings');
    const [attempts, setAttempts] = useState<any[]>([]);
    const [isLoadingAttempts, setIsLoadingAttempts] = useState(false);
    
    const [formData, setFormData] = useState<Partial<TestSession>>(
        session || {
            name: '',
            template_id: templates[0]?.id || '',
            description: '',
            access_code: '',
            start_at: '',
            end_at: '',
            is_active: true,
            max_participants: 1000
        }
    );
    const [selectedAttempt, setSelectedAttempt] = useState<any>(null);

    React.useEffect(() => {
        if (session?.id && activeTab === 'attempts') {
            loadAttempts();
        }
    }, [session?.id, activeTab]);

    async function loadAttempts() {
        try {
            setIsLoadingAttempts(true);
            const { data, error } = await supabase
                .from('test_attempts')
                .select('*, template:test_templates(questions:test_questions(*))')
                .eq('session_id', session!.id)
                .order('created_at', { ascending: false });
            if (error) throw error;
            setAttempts(data || []);
        } catch (error) {
            console.error("Error loading attempts:", error);
            toast.error("Không thể tải danh sách bài thi");
        } finally {
            setIsLoadingAttempts(false);
        }
    }

    async function handleSave() {
        if (!formData.name || !formData.template_id) {
            toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
            return;
        }

        try {
            setIsSaving(true);
            if (session?.id) {
                await testSessionApi.update(session.id, formData);
            } else {
                await testSessionApi.create(formData);
            }
            toast.success(session ? "Cập nhật đợt thi thành công" : "Tạo đợt thi mới thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Save session error:", error);
            toast.error("Lỗi khi lưu đợt thi");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (!session?.id || !confirm("Bạn có chắc chắn muốn xóa đợt thi này không?")) return;
        
        try {
            setIsSaving(true);
            await testSessionApi.delete(session.id);
            toast.success("Xóa đợt thi thành công");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Delete session error:", error);
            toast.error("Lỗi khi xóa đợt thi");
        } finally {
            setIsSaving(false);
        }
    }

    const publicUrl = session?.id ? `${window.location.origin}/test-portal/session/${session.id}` : '';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 bg-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center text-primary group">
                            <Globe size={24} className="group-hover:animate-spin" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white uppercase tracking-tight">
                                {session ? 'Cấu hình Đợt thi' : 'Thiết lập Đợt thi mới'}
                            </h2>
                            <p className="text-xs font-bold text-white/40 uppercase tracking-widest mt-1">Tổ chức thi quy mô lớn với mã QR & Link công khai</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} className="text-white/40" />
                    </button>
                </div>

                {/* Tabs */}
                {session && (
                    <div className="flex bg-slate-100/50 p-2 shrink-0 border-b border-slate-100">
                        <button 
                            onClick={() => setActiveTab('attempts')}
                            className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'attempts' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            Danh sách bài làm ({attempts.length})
                        </button>
                        <button 
                            onClick={() => setActiveTab('settings')}
                            className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            Cấu hình & Bảo mật
                        </button>
                    </div>
                )}

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                    {activeTab === 'settings' ? (
                        <div className="space-y-10">
                            <div className="grid grid-cols-2 gap-10">
                        {/* Left Column: Basic Info */}
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên đợt thi *</label>
                                <input 
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="Vd: Kỳ thi tuyển dụng Senior PHP - Tháng 03/2026"
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chọn Đề thi mẫu *</label>
                                <select 
                                    value={formData.template_id}
                                    onChange={(e) => setFormData({...formData, template_id: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
                                >
                                    <option value="">-- Chọn đề thi --</option>
                                    {templates.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giới thiệu về đợt thi</label>
                                <textarea 
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Thông tin này sẽ hiển thị ở trang bắt đầu thi của ứng viên..."
                                    className="w-full h-32 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                                />
                            </div>

                            <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <Globe size={18} className="text-emerald-500" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-0.5">Trạng thái công khai</p>
                                    <p className="text-[10px] font-bold text-emerald-500/70">Cho phép ứng viên truy cập qua link</p>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                                    className="w-5 h-5 rounded-md border-emerald-200 text-emerald-500 focus:ring-emerald-500"
                                />
                            </div>
                        </div>

                        {/* Right Column: Security & Settings */}
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày bắt đầu</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                        <input 
                                            type="datetime-local"
                                            value={formData.start_at}
                                            onChange={(e) => setFormData({...formData, start_at: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày kết thúc</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                        <input 
                                            type="datetime-local"
                                            value={formData.end_at}
                                            onChange={(e) => setFormData({...formData, end_at: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mật mã truy cập (Tùy chọn)</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input 
                                        type="text"
                                        value={formData.access_code}
                                        onChange={(e) => setFormData({...formData, access_code: e.target.value})}
                                        placeholder="Để trống nếu không muốn đặt pass..."
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giới hạn số người thi</label>
                                <div className="relative">
                                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input 
                                        type="number"
                                        value={formData.max_participants}
                                        onChange={(e) => setFormData({...formData, max_participants: parseInt(e.target.value)})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            </div>

                            {session && (
                                <div className="p-6 bg-slate-900 rounded-3xl border border-white/5 space-y-4">
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Chia sẻ đợt thi</p>
                                    <div className="flex gap-4 items-center">
                                        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center p-2 shadow-sm border border-white/5 overflow-hidden">
                                            <img 
                                                src={`https://chart.googleapis.com/chart?cht=qr&chl=${encodeURIComponent(publicUrl)}&chs=160x160&chld=L|0`} 
                                                alt="QR Code"
                                                className="w-full h-full object-contain"
                                            />
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl text-[10px] font-bold text-white/60 truncate">
                                                {publicUrl}
                                            </div>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(publicUrl);
                                                        toast.success("Đã copy link thi");
                                                    }}
                                                    className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black text-white uppercase transition-all flex items-center justify-center gap-2"
                                                >
                                                    <Copy size={12} /> Sao chép Link
                                                </button>
                                                <a 
                                                    href={publicUrl} 
                                                    target="_blank"
                                                    className="p-2 bg-primary hover:bg-primary/90 rounded-xl text-white transition-all flex items-center justify-center"
                                                >
                                                    <ExternalLink size={14} />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            </div>
                        </div>
                    </div>
                ) : (
                        <div className="space-y-6">
                            {isLoadingAttempts ? (
                                <div className="py-20 flex justify-center">
                                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                </div>
                            ) : attempts.length === 0 ? (
                                <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border border-slate-100">
                                    <Users className="mx-auto text-slate-200 mb-4" size={48} />
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Chưa có ứng viên nào tham gia đợt thi này</p>
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-3xl border border-slate-100">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-900 text-white">
                                            <tr>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Ứng viên</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Email / SĐT</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Điểm số</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Trạng thái</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 bg-white">
                                            {attempts.map(attempt => (
                                                <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-8 py-5">
                                                        <p className="text-sm font-black text-slate-700">{attempt.candidate_info?.name || 'Anonymous'}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold">{new Date(attempt.created_at).toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <p className="text-xs font-bold text-slate-600">{attempt.candidate_info?.email || 'N/A'}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold">{attempt.candidate_info?.phone || ''}</p>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="text-lg font-black text-primary">{attempt.score || 0}</div>
                                                            <div className="text-[10px] font-black text-slate-300 uppercase">Points</div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                            attempt.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 
                                                            attempt.status === 'In Progress' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            {attempt.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-5 text-right">
                                                        <button 
                                                            onClick={() => setSelectedAttempt(attempt)}
                                                            className="px-6 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
                                                        >
                                                            XEM BÁO CÁO
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 bg-white border-t border-slate-50 flex justify-between items-center shrink-0">
                    <div>
                        {session && (
                            <button 
                                onClick={handleDelete}
                                disabled={isSaving}
                                className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-100 transition-all flex items-center gap-2"
                            >
                                <Trash2 size={16} /> Xóa đợt thi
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
                            className="px-10 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20 flex items-center gap-3 active:scale-[0.98]"
                        >
                            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {isSaving ? 'Đang lưu...' : 'Kích hoạt đợt thi'}
                        </button>
                    </div>
                </div>
            </div>

            {selectedAttempt && (
                <ResultDetailModal 
                    attempt={selectedAttempt} 
                    onClose={() => setSelectedAttempt(null)} 
                />
            )}
        </div>
    );
}

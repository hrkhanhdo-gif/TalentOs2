'use client';

import React, { useState, useEffect } from 'react';
import { 
    Plus, Trash2, UserX, Building2, Loader2, PenSquare, 
    Save, X, Info, ShieldAlert
} from 'lucide-react';
import { systemSettingsApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { SystemSetting } from '@/lib/types';
import toast from 'react-hot-toast';

export function RejectionTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [companyReasons, setCompanyReasons] = useState<SystemSetting[]>([]);
    const [candidateReasons, setCandidateReasons] = useState<SystemSetting[]>([]);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const [newCompanyReason, setNewCompanyReason] = useState('');
    const [newCandidateReason, setNewCandidateReason] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const [companyData, candidateData] = await Promise.all([
                systemSettingsApi.getByType('REJECTION_COMPANY'),
                systemSettingsApi.getByType('REJECTION_CANDIDATE')
            ]);
            setCompanyReasons(companyData || []);
            setCandidateReasons(candidateData || []);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu:", error);
            toast.error("Không thể tải danh sách Lý do từ chối.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddReason = async (type: 'REJECTION_COMPANY' | 'REJECTION_CANDIDATE', value: string) => {
        if (!value.trim()) return;
        
        setIsSaving(true);
        try {
            const newSetting = await systemSettingsApi.create({
                type,
                key: value.trim(),
                is_active: true
            });
            
            if (type === 'REJECTION_COMPANY') {
                setCompanyReasons([...companyReasons, newSetting]);
                setNewCompanyReason('');
            } else {
                setCandidateReasons([...candidateReasons, newSetting]);
                setNewCandidateReason('');
            }
            toast.success("Đã thêm lý do mới!");
        } catch (error: any) {
             console.error(error);
             if (error?.code === '23505') { // Postgres Unique Violation
                 toast.error("Lý do này đã tồn tại trong danh sách!");
             } else {
                 toast.error("Đã xảy ra lỗi khi lưu.");
             }
        } finally {
            setIsSaving(false);
        }
    };

    const handleEditReason = async (id: string, type: 'REJECTION_COMPANY' | 'REJECTION_CANDIDATE') => {
        if (!editValue.trim()) return;
        setIsSaving(true);
        try {
            const updated = await systemSettingsApi.update(id, { key: editValue.trim() });
            if (updated) {
                if (type === 'REJECTION_COMPANY') {
                    setCompanyReasons(companyReasons.map(r => r.id === id ? updated : r));
                } else {
                    setCandidateReasons(candidateReasons.map(r => r.id === id ? updated : r));
                }
                setEditingId(null);
                setEditValue('');
                toast.success("Đã cập nhật!");
            }
        } catch (error) {
            toast.error("Lỗi khi cập nhật.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteReason = async (type: 'REJECTION_COMPANY' | 'REJECTION_CANDIDATE', id: string) => {
        if (!confirm("Bạn có chắc chắn muốn xóa lý do này?")) return;
        
        try {
            await systemSettingsApi.delete(id);
            if (type === 'REJECTION_COMPANY') {
                setCompanyReasons(companyReasons.filter(r => r.id !== id));
            } else {
                setCandidateReasons(candidateReasons.filter(r => r.id !== id));
            }
            toast.success("Đã xóa lý do thành công.");
        } catch (error) {
            console.error(error);
            toast.error("Không thể xóa lý do này.");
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
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <div>
                   <h2 className="text-lg font-black text-slate-800">Cấu hình Lý do Từ chối (Rejection Reasons)</h2>
                   <p className="text-sm font-medium text-slate-500 mt-1">Danh sách các lý do rớt hiển thị khi HR kéo thẻ Kanban ứng viên sang cột "Từ chối".</p>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-10">
                
                {/* Cột 1: Công ty từ chối */}
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-bl-full -z-0"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                                <ShieldAlert size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 tracking-tight">Công ty từ chối</h3>
                                <p className="text-xs font-semibold text-slate-500">Lý do chuyên môn, kỹ năng, văn hóa</p>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            {companyReasons.map((reason) => (
                                <div key={reason.id} className="flex bg-white px-4 py-3 rounded-xl shadow-sm items-center justify-between border border-slate-100 hover:border-rose-200 transition-colors group">
                                    {editingId === reason.id ? (
                                        <input 
                                            autoFocus
                                            value={editValue}
                                            onChange={e => setEditValue(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleEditReason(reason.id, 'REJECTION_COMPANY')}
                                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-sm font-bold outline-none"
                                        />
                                    ) : (
                                        <span className="text-sm font-bold text-slate-700">{reason.key}</span>
                                    )}
                                    <div className="flex gap-1">
                                        {editingId === reason.id ? (
                                            <>
                                                <button onClick={() => handleEditReason(reason.id, 'REJECTION_COMPANY')} className="text-rose-500 p-1.5"><Save size={16}/></button>
                                                <button onClick={() => setEditingId(null)} className="text-slate-400 p-1.5"><X size={16}/></button>
                                            </>
                                        ) : (
                                            <>
                                                <button 
                                                    onClick={() => { setEditingId(reason.id); setEditValue(reason.key); }}
                                                    className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <PenSquare size={16}/>
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteReason('REJECTION_COMPANY', reason.id)}
                                                    className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 size={16}/>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                            
                            {companyReasons.length === 0 && (
                                <div className="text-center py-6 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-200 rounded-xl">
                                    Chưa cấu hình lý do nào.
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={newCompanyReason}
                                onChange={(e) => setNewCompanyReason(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddReason('REJECTION_COMPANY', newCompanyReason)}
                                placeholder="Nhập lý do mới..."
                                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-rose-500/20 focus:border-rose-300 outline-none transition-all"
                            />
                            <button 
                                onClick={() => handleAddReason('REJECTION_COMPANY', newCompanyReason)}
                                disabled={isSaving || !newCompanyReason.trim()}
                                className="bg-slate-800 text-white px-4 rounded-xl hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={18} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Cột 2: Ứng viên từ chối */}
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full -z-0"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                                <UserX size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 tracking-tight">Ứng viên từ chối</h3>
                                <p className="text-xs font-semibold text-slate-500">Lý do lương bổng, môi trường, từ chối nhận Offer</p>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            {candidateReasons.map((reason) => (
                                <div key={reason.id} className="flex bg-white px-4 py-3 rounded-xl shadow-sm items-center justify-between border border-slate-100 hover:border-amber-200 transition-colors group">
                                    {editingId === reason.id ? (
                                        <input 
                                            autoFocus
                                            value={editValue}
                                            onChange={e => setEditValue(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleEditReason(reason.id, 'REJECTION_CANDIDATE')}
                                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-sm font-bold outline-none"
                                        />
                                    ) : (
                                        <span className="text-sm font-bold text-slate-700">{reason.key}</span>
                                    )}
                                    <div className="flex gap-1">
                                        {editingId === reason.id ? (
                                            <>
                                                <button onClick={() => handleEditReason(reason.id, 'REJECTION_CANDIDATE')} className="text-amber-500 p-1.5"><Save size={16}/></button>
                                                <button onClick={() => setEditingId(null)} className="text-slate-400 p-1.5"><X size={16}/></button>
                                            </>
                                        ) : (
                                            <>
                                                <button 
                                                    onClick={() => { setEditingId(reason.id); setEditValue(reason.key); }}
                                                    className="text-slate-400 hover:text-amber-500 hover:bg-amber-50 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <PenSquare size={16}/>
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteReason('REJECTION_CANDIDATE', reason.id)}
                                                    className="text-slate-400 hover:text-amber-500 hover:bg-amber-50 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 size={16}/>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {candidateReasons.length === 0 && (
                                <div className="text-center py-6 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-200 rounded-xl">
                                    Chưa cấu hình lý do nào.
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={newCandidateReason}
                                onChange={(e) => setNewCandidateReason(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddReason('REJECTION_CANDIDATE', newCandidateReason)}
                                placeholder="Nhập lý do mới..."
                                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-300 outline-none transition-all"
                            />
                            <button 
                                onClick={() => handleAddReason('REJECTION_CANDIDATE', newCandidateReason)}
                                disabled={isSaving || !newCandidateReason.trim()}
                                className="bg-slate-800 text-white px-4 rounded-xl hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={18} />}
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}


'use client';

import React, { useState, useEffect } from 'react';
import { 
    X, DollarSign, Calendar, Percent, 
    Briefcase, Building2, Save, Send, 
    Loader2, Info, UserCheck
} from 'lucide-react';
import { Candidate, SystemSetting, Profile } from '@/lib/types';
import { offerApi, systemSettingsApi, profileApi } from '@/lib/database';
import { submitOfferForApprovalAction } from '@/app/actions/offer';
import toast from 'react-hot-toast';

interface OfferModalProps {
    candidate: Candidate;
    onClose: () => void;
    onSuccess?: () => void;
}

export function OfferModal({ candidate, onClose, onSuccess }: OfferModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        basic_salary: '',
        allowance: '0',
        probation_salary_percent: '85',
        probation_months: '2',
        onboarding_date: '',
        department: candidate.department || '',
        position: candidate.position || '',
        signer_id: '',
        notes: ''
    });

    const [departments, setDepartments] = useState<SystemSetting[]>([]);
    const [positions, setPositions] = useState<SystemSetting[]>([]);
    const [managers, setManagers] = useState<Profile[]>([]);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const [deptData, posData, userData] = await Promise.all([
                systemSettingsApi.getByType('DEPARTMENT'),
                systemSettingsApi.getByType('POSITION'),
                profileApi.getAll()
            ]);
            setDepartments(deptData || []);
            setPositions(posData || []);
            // Lọc danh sách Manager từ Profile
            setManagers(userData.filter(u => u.role === 'Manager' || u.role === 'Admin') || []);
        } catch (error) {
            console.error("Failed to load offer settings:", error);
        }
    };

    const handleSubmit = async (status: 'Draft' | 'Sent' | 'Pending Approval') => {
        if (!formData.basic_salary || !formData.onboarding_date) {
            toast.error("Vui lòng điền Lương cơ bản и Ngày nhận việc");
            return;
        }

        if (status === 'Pending Approval' && !formData.signer_id) {
            toast.error("Vui lòng chọn Manager ký duyệt");
            return;
        }

        setLoading(true);
        try {
            const offerData = {
                candidate_id: candidate.id,
                basic_salary: parseFloat(formData.basic_salary),
                allowance: parseFloat(formData.allowance),
                probation_salary_percent: parseFloat(formData.probation_salary_percent),
                probation_months: parseFloat(formData.probation_months),
                onboarding_date: formData.onboarding_date,
                department: formData.department,
                position: formData.position,
                signer_id: formData.signer_id || null,
                status: status === 'Pending Approval' ? 'Draft' : status, // Save as Draft first if submitting
                created_at: new Date().toISOString()
            };

            const createdOffer = await offerApi.create(offerData);
            
            if (status === 'Pending Approval' && createdOffer) {
                const result = await submitOfferForApprovalAction(
                    createdOffer.id, 
                    formData.signer_id, 
                    candidate.name
                );
                if (result.success) {
                    toast.success("Đã gửi Offer chờ Manager phê duyệt!");
                } else {
                    toast.error("Lỗi gửi phê duyệt: " + result.message);
                }
            } else {
                toast.success(status === 'Draft' ? "Đã lưu bản nháp Offer!" : "Đã tạo và sẵn sàng gửi Offer!");
            }

            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            console.error("Error submitting offer:", error);
            toast.error("Lỗi khi xử lý Offer. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-slate-100 h-auto max-h-[90vh]">
                {/* Header */}
                <div className="bg-amber-500 p-6 flex justify-between items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black tracking-tight uppercase">Tạo Offer mới</h2>
                            <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest mt-0.5">Ứng viên: {candidate.name}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="space-y-8">
                        {/* Section 1: Công việc */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Building2 size={14} /> Thông tin công việc
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phòng ban</label>
                                    <select 
                                        value={formData.department}
                                        onChange={(e) => setFormData({...formData, department: e.target.value, position: ''})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                    >
                                        <option value="">-- Chọn phòng ban --</option>
                                        {departments.map(d => (
                                            <option key={d.id} value={d.key}>{d.key}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vị trí</label>
                                    <select 
                                        value={formData.position}
                                        onChange={(e) => setFormData({...formData, position: e.target.value})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                    >
                                        <option value="">-- Chọn vị trí --</option>
                                        {positions
                                            .filter(p => !formData.department || (p.value?.deptId && departments.find(d => d.key === formData.department)?.id === p.value.deptId))
                                            .map(p => {
                                                const cleanName = p.key.includes(':') ? p.key.split(':').pop() : p.key;
                                                return (
                                                    <option key={p.key} value={p.key}>
                                                        {cleanName}
                                                    </option>
                                                );
                                            })
                                        }
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Section: Người ký */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <UserCheck size={14} /> Thông tin phê duyệt
                            </h3>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Người ký Offer (Manager)</label>
                                <select 
                                    value={formData.signer_id}
                                    onChange={(e) => setFormData({...formData, signer_id: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                >
                                    <option value="">-- Chọn Manager ký duyệt --</option>
                                    {managers.map(m => (
                                        <option key={m.id} value={m.id}>{m.full_name || m.username} ({m.role})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Section 2: Đãi ngộ */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <DollarSign size={14} /> Chế độ đãi ngộ (Lương thưởng)
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lương cơ bản (Gross)</label>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={formData.basic_salary}
                                            onChange={(e) => setFormData({...formData, basic_salary: e.target.value})}
                                            placeholder="VNĐ"
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-4 pr-10 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                        />
                                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                            <span className="text-[10px] font-black text-slate-300">đ</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phụ cấp khác</label>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={formData.allowance}
                                            onChange={(e) => setFormData({...formData, allowance: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-4 pr-10 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                        />
                                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                            <span className="text-[10px] font-black text-slate-300">đ</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Thử việc */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Percent size={14} /> Chính sách thử việc
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức lương thử việc (%)</label>
                                    <select 
                                        value={formData.probation_salary_percent}
                                        onChange={(e) => setFormData({...formData, probation_salary_percent: e.target.value})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                    >
                                        <option value="85">85% lương thực nhận</option>
                                        <option value="90">90% lương thực nhận</option>
                                        <option value="100">100% lương thực nhận</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thời gian thử việc (Tháng)</label>
                                    <input 
                                        type="number" 
                                        value={formData.probation_months}
                                        onChange={(e) => setFormData({...formData, probation_months: e.target.value})}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 4: Ngày bắt đầu */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Calendar size={14} /> Thời gian dự kiến
                            </h3>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày nhận việc (Onboarding)</label>
                                <input 
                                    type="date" 
                                    value={formData.onboarding_date}
                                    onChange={(e) => setFormData({...formData, onboarding_date: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 transition-all uppercase"
                                />
                            </div>
                        </div>

                        {/* Tip */}
                        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3">
                            <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-amber-700 font-bold leading-relaxed">
                                Sau khi "Lưu nháp", Offer này sẽ hiển thị trong hồ sơ của ứng viên. Bạn có thể chỉnh sửa lại trước khi gửi Email chính thức cho ứng viên và cấp trên duyệt.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 p-8 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-8 py-3 bg-white border border-slate-200 text-slate-500 rounded-xl font-black transition-all text-[10px] uppercase tracking-widest hover:bg-slate-100"
                    >
                        Hủy bỏ
                    </button>
                    <button 
                        disabled={loading}
                        onClick={() => handleSubmit('Draft')}
                        className="px-8 py-3 bg-white border-2 border-amber-500 text-amber-600 rounded-xl font-black transition-all text-[10px] uppercase tracking-widest hover:bg-amber-50 flex items-center gap-2"
                    >
                        <Save size={14} /> Lưu bản nháp
                    </button>
                    <button 
                        disabled={loading}
                        onClick={() => handleSubmit('Pending Approval')}
                        className="px-10 py-3 bg-amber-500 text-white rounded-xl font-black transition-all text-[10px] uppercase tracking-widest hover:bg-amber-600 shadow-lg shadow-amber-500/20 flex items-center gap-2 active:scale-95"
                    >
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Gửi phê duyệt
                    </button>
                </div>
            </div>
        </div>
    );
}

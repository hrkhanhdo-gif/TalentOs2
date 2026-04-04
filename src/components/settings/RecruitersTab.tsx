'use client';

import React, { useState, useEffect } from 'react';
import { 
    Users, Plus, Mail, Phone, Trash2, Loader2, BriefcaseBusiness, 
    PenSquare, Save, X, ToggleLeft, ToggleRight, CheckCircle2, ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterApi, systemSettingsApi } from '@/lib/database';

export function RecruitersTab() {
     const [isLoading, setIsLoading] = useState(true);
     const [isSaving, setIsSaving] = useState(false);
     const [recruiters, setRecruiters] = useState<any[]>([]);
     
     const [isAdding, setIsAdding] = useState(false);
     const [editingId, setEditingId] = useState<string | null>(null);
     const [formData, setFormData] = useState({ name: '', email: '', type: 'Recruiter', role: '', phone: '' });
     const [positions, setPositions] = useState<any[]>([]);

     useEffect(() => {
         loadInitialData();
     }, []);

     const loadInitialData = async () => {
         setIsLoading(true);
         try {
             const [recruitersData, posData] = await Promise.all([
                 recruiterApi.getAll(),
                 systemSettingsApi.getByType('POSITION')
             ]);
             setRecruiters(recruitersData || []);
             setPositions(posData || []);
         } catch (error) {
             toast.error("Lỗi khi tải dữ liệu.");
         } finally {
             setIsLoading(false);
         }
     };

     const toggleStatus = async (id: string, currentStatus: string) => {
          const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
          try {
              await recruiterApi.updateStatus(id, newStatus);
              setRecruiters(recruiters.map(r => r.id === id ? { ...r, status: newStatus } : r));
              toast.success(`Đã chuyển trạng thái Recruiter thành ${newStatus === 'Active' ? 'Hoạt động' : 'Tạm dừng'}.`);
          } catch (e) {
              toast.error("Lỗi cập nhật trạng thái.");
          }
     }

     const handleAdd = async () => {
        if (!formData.name || !formData.email) {
            toast.error("Vui lòng nhập đầy đủ Tên và Email.");
            return;
        }
        
        setIsSaving(true);
        try {
            // We store role in the name field suffix or value if DB supports JSONB value
            // But since Recruiters table doesn't have Role, we'll use 'type' to store Classification
            // and we'll have to use name or other field for position for now if we can't run SQL
            const newItem = await recruiterApi.create({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                role: formData.role,
                type: formData.type, // Phân loại: Recruiter/Headhunt/Nội bộ
                status: 'Active'
            });
            if (newItem) {
                setRecruiters([newItem, ...recruiters]);
                setFormData({ name: '', email: '', type: 'Recruiter', role: '', phone: '' });
                setIsAdding(false);
                toast.success("Đã thêm Recruiter mới!");
            }
        } catch (error: any) {
            console.error("Lỗi thêm Recruiter:", error);
            toast.error(`Lỗi khi thêm: ${error.message || "Không xác định"}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleEditRecruiter = async (id: string) => {
        setIsSaving(true);
        try {
            const updated = await recruiterApi.update(id, { 
                name: formData.name,
                email: formData.email,
                type: formData.type,
                role: formData.role,
                phone: formData.phone
            });
            if (updated) {
                setRecruiters(recruiters.map(r => r.id === id ? updated : r));
                setEditingId(null);
                setFormData({ name: '', email: '', type: 'Recruiter', role: '', phone: '' });
                toast.success("Đã cập nhật!");
            }
        } catch (error: any) {
            console.error("Lỗi cập nhật Recruiter:", error);
            toast.error(`Lỗi khi cập nhật: ${error.message || "Không xác định"}`);
        } finally {
            setIsSaving(false);
        }
    };

    const startEdit = (recruiter: any) => {
        setEditingId(recruiter.id);
        setFormData({
            name: recruiter.name,
            email: recruiter.email,
            type: recruiter.type || 'Recruiter',
            role: recruiter.role || '',
            phone: recruiter.phone || ''
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Xóa đối tác này khỏi danh sách?")) return;
        try {
            await recruiterApi.delete(id);
            setRecruiters(recruiters.filter(r => r.id !== id));
            toast.success("Đã xóa.");
        } catch (error) {
            toast.error("Lỗi khi xóa.");
        }
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
    );

     return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <div>
                   <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Đội ngũ Tuyển dụng Nội bộ</h2>
                   <p className="text-sm font-medium text-slate-500 mt-1">Quản lý danh sách các Recruiter trong công ty để theo dõi hiệu suất nguồn ứng viên.</p>
                </div>
                {!isAdding ? (
                    <button 
                        onClick={() => { setIsAdding(true); setEditingId(null); setFormData({name:'', email:'', type:'Recruiter', role:'', phone:''}); }}
                        className="bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-indigo-600 transition-all shadow-md flex items-center gap-2"
                    >
                        <Plus size={16} /> Thêm Mới
                    </button>
                ) : (
                    <div className="flex gap-2 animate-in slide-in-from-right-4 duration-300">
                        <input 
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            placeholder="Tên nhân sự..."
                            className="w-40 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                        <input 
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            placeholder="Email..."
                            className="w-40 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                        <select 
                            value={formData.type}
                            onChange={e => setFormData({...formData, type: e.target.value})}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                        >
                            <option value="Recruiter">Recruiter</option>
                            <option value="Headhunt">Headhunt</option>
                            <option value="Referral">Nội bộ</option>
                        </select>
                         <select
                            value={formData.role}
                            onChange={e => setFormData({...formData, role: e.target.value})}
                            className="w-40 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                        >
                             {positions.map(p => {
                                 const cleanName = p.key.includes(':') ? p.key.split(':').pop() : p.key;
                                 return <option key={p.id} value={p.key}>{cleanName}</option>;
                              })}
                        </select>
                        <input
                            value={formData.phone}
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                            placeholder="Số điện thoại..."
                            className="w-32 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                        <button 
                            onClick={handleAdd}
                            disabled={isSaving}
                            className="bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg"
                        >
                            Lưu
                        </button>
                        <button onClick={() => setIsAdding(false)} className="bg-slate-100 text-slate-400 px-4 py-2 rounded-xl text-xs font-black">Hủy</button>
                    </div>
                )}
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4">Tên Nhân viên/Đối tác</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Phân loại</th>
                                <th className="px-6 py-4">Chức vụ</th>
                                <th className="px-6 py-4 text-center">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recruiters.map(recruiter => (
                                <tr key={recruiter.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        {editingId === recruiter.id ? (
                                            <input 
                                                value={formData.name}
                                                onChange={e => setFormData({...formData, name: e.target.value})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                            />
                                        ) : (
                                            <div className="flex items-center gap-3 font-bold text-slate-800 text-sm">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 border border-indigo-100">
                                                    <Users size={16} />
                                                </div>
                                                {recruiter.name}
                                            </div>
                                        )}
                                    </td>
                                     <td className="px-6 py-4">
                                        {editingId === recruiter.id ? (
                                            <div className="flex flex-col gap-2">
                                                <input 
                                                    value={formData.email}
                                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                                    placeholder="Email..."
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                                />
                                                <input 
                                                    value={formData.phone}
                                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                                    placeholder="Số điện thoại..."
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 italic">
                                                    <Mail size={14} className="text-slate-400" />
                                                    {recruiter.email || 'Chưa cập nhật'}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 ml-1">
                                                    <Phone size={12} className="text-slate-300" />
                                                    {recruiter.phone || 'Chưa có SĐT'}
                                                </div>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {editingId === recruiter.id ? (
                                            <select 
                                                value={formData.type}
                                                onChange={e => setFormData({...formData, type: e.target.value})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold outline-none"
                                            >
                                                <option value="Recruiter">Recruiter</option>
                                                <option value="Headhunt">Headhunt</option>
                                                <option value="Referral">Nội bộ</option>
                                            </select>
                                        ) : (
                                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${recruiter.type === 'Referral' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {recruiter.type || 'Recruiter'}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {editingId === recruiter.id ? (
                                             <select 
                                                value={formData.role}
                                                onChange={e => setFormData({...formData, role: e.target.value})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                            >
                                                <option value="">Chức vụ...</option>
                                                {positions.map(p => {
                                const cleanName = p.key.includes(':') ? p.key.split(':').pop() : p.key;
                                return <option key={p.id} value={p.key}>{cleanName}</option>;
                             })}
                                            </select>
                                        ) : (
                                            <span className="text-sm font-medium text-slate-700">{recruiter.role?.includes(':') ? recruiter.role.split(':').pop() : (recruiter.role || '-')}</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                         <button 
                                            onClick={() => toggleStatus(recruiter.id, recruiter.status)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${recruiter.status === 'Active' ? 'bg-indigo-500' : 'bg-slate-300'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${recruiter.status === 'Active' ? 'translate-x-6' : 'translate-x-1'}`} />
                                         </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                         <div className="flex items-center justify-end gap-2">
                                             {editingId === recruiter.id ? (
                                                 <>
                                                     <button onClick={() => handleEditRecruiter(recruiter.id)} className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg"><Save size={16}/></button>
                                                     <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><X size={16}/></button>
                                                 </>
                                             ) : (
                                                 <>
                                                     <button 
                                                        onClick={() => startEdit(recruiter)}
                                                        className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:border-indigo-200 transition-colors shadow-sm opacity-0 group-hover:opacity-100"
                                                    >
                                                         <PenSquare size={14} />
                                                     </button>
                                                     <button 
                                                        onClick={() => handleDelete(recruiter.id)}
                                                        className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-200 transition-colors shadow-sm opacity-0 group-hover:opacity-100"
                                                    >
                                                         <Trash2 size={14} />
                                                     </button>
                                                 </>
                                             )}
                                         </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-4 p-4 bg-orange-50 rounded-2xl border border-dashed border-orange-200 flex gap-4">
                 <div className="mt-1">
                     <CheckCircle2 className="text-orange-400" size={20} />
                 </div>
                 <div className="text-sm font-medium text-orange-800 leading-relaxed">
                     Sử dụng tính năng <strong>Recruiters Tracking Link</strong> để gửi link form cho các đối tác Agency hoặc nhân viên nội bộ giới thiệu nhân tài (Referral Program). Khi ứng viên nộp CV qua link này, hệ thống sẽ tự động gán nhãn Tracker vào hồ sơ để tính KPI và thưởng sau khi ứng tuyển thành công.
                 </div>
            </div>
        </div>
     );
}

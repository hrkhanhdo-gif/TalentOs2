'use client';

import React, { useState, useEffect } from 'react';
import { 
    Users, Mail, Save, X, Plus, Trash2, PenSquare, Loader2, 
    BriefcaseBusiness, ShieldCheck, UserCog, UserCheck, Eye, Trash 
} from 'lucide-react';
import { profileApi, systemSettingsApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { Profile } from '@/lib/types';
import toast from 'react-hot-toast';

export function UsersTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ username: '', full_name: '', department: '', position: '' });
    
    const [departments, setDepartments] = useState<any[]>([]);
    const [positions, setPositions] = useState<any[]>([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const orgId = await waitForAuth();
            if (!orgId) return;

            const [usersData, deptsData, posData] = await Promise.all([
                profileApi.getAll(),
                systemSettingsApi.getByType('DEPARTMENT'),
                systemSettingsApi.getByType('POSITION')
            ]);
            setProfiles(usersData || []);
            setDepartments(deptsData || []);
            setPositions(posData || []);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải danh sách tài khoản.");
        } finally {
            setIsLoading(false);
        }
    };



    const handleDeleteUser = async (id: string, name: string) => {
        if (!confirm(`Xóa quyền truy cập của ${name}?`)) return;
        try {
            await profileApi.delete(id);
            setProfiles(profiles.filter(p => p.id !== id));
            toast.success("Đã xóa tài khoản.");
        } catch (error) {
            toast.error("Lỗi khi xóa.");
        }
    };

    const handleUpdateUser = async (id: string) => {
        setIsSaving(true);
        try {
            const updated = await profileApi.update(id, {
                full_name: formData.full_name,
                username: formData.username,
                department: formData.department,
                position: formData.position
            });
            if (updated) {
                setProfiles(profiles.map(p => p.id === id ? updated : p));
                setEditingId(null);
                setFormData({ username: '', full_name: '', department: '', position: '' });
                toast.success("Đã cập nhật thông tin người dùng!");
            }
        } catch (error: any) {
            console.error("Lỗi cập nhật Profile:", error);
            toast.error(`Lỗi khi cập nhật: ${error.message || "Không xác định"}`);
        } finally {
            setIsSaving(false);
        }
    };

    const startEdit = (user: Profile) => {
        setEditingId(user.id);
        setFormData({
            username: user.username || '',
            full_name: user.full_name || '',
            department: user.department || '',
            position: user.position || ''
        });
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
    );

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm mb-6">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center shadow-inner">
                        <Users className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight leading-none">Quản lý Tài Khoản & Tuyển Dụng</h2>
                        <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest italic opacity-70">
                            Danh sách nhân sự, phòng ban và phân quyền hệ thống. (Chỉ Admin CRM mới được cấp tài khoản)
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/40 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead className="bg-slate-50/50 border-b border-slate-100 text-xs uppercase tracking-wider font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4">Nhân sự</th>
                                <th className="px-6 py-4">Username (Đăng nhập)</th>
                                <th className="px-6 py-4">Phòng Ban</th>
                                <th className="px-6 py-4 w-48">Quyền (Role)</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 ">
                            {profiles.map((profile) => (
                                <tr key={profile.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        {editingId === profile.id ? (
                                            <input 
                                                value={formData.full_name}
                                                onChange={e => setFormData({...formData, full_name: e.target.value})}
                                                placeholder="Họ và tên..."
                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                            />
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 uppercase font-black text-xs">
                                                     {profile.username?.substring(0, 2) || 'US'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800 text-sm">
                                                        {profile.full_name || 'Chưa cập nhật tên'}
                                                    </div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                                        <Mail size={12}/> {profile.email}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {editingId === profile.id ? (
                                            <input 
                                                value={formData.username}
                                                onChange={e => setFormData({...formData, username: e.target.value})}
                                                placeholder="Username..."
                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                            />
                                        ) : (
                                            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-mono font-bold">
                                                @{profile.username || 'unknown'}
                                            </span>
                                        )}
                                    </td>
                                     <td className="px-6 py-4">
                                        {editingId === profile.id ? (
                                            <div className="flex flex-col gap-2">
                                                 <select 
                                                    value={formData.department}
                                                    onChange={e => setFormData({...formData, department: e.target.value, position: ''})}
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                                >
                                                    <option value="">Phòng ban...</option>
                                                    {departments.map(d => <option key={d.id} value={d.key}>{d.key}</option>)}
                                                </select>
                                                <select 
                                                    value={formData.position}
                                                    onChange={e => setFormData({...formData, position: e.target.value})}
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-bold outline-none"
                                                >
                                                    <option value="">Chức vụ...</option>
                                                    {positions
                                                        .filter(p => !formData.department || (p.value?.deptId && departments.find(d => d.key === formData.department)?.id === p.value.deptId))
                                                        .map(p => {
                                                            const cleanName = p.key.includes(':') ? p.key.split(':').pop() : p.key;
                                                            return <option key={p.id} value={p.key}>{cleanName}</option>;
                                                        })
                                                     }
                                                </select>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-700">
                                                    {profile.department || '-'}
                                                </span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    {profile.position?.includes(':') ? profile.position.split(':').pop() : (profile.position || 'Chưa có chức vụ')}
                                                </span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="relative">
                                            <span className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest flex w-fit ${
                                                profile.role === 'Admin' ? 'bg-indigo-100 text-indigo-600' :
                                                profile.role === 'Manager' ? 'bg-emerald-100 text-emerald-600' :
                                                profile.role === 'Recruiter' ? 'bg-blue-100 text-blue-600' :
                                                'bg-slate-100 text-slate-500'
                                            }`}>
                                                {profile.role || 'Viewer'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {editingId === profile.id ? (
                                                <>
                                                    <button onClick={() => handleUpdateUser(profile.id)} className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-all"><Save size={16} /></button>
                                                    <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-all"><X size={16} /></button>
                                                </>
                                            ) : (
                                                <>
                                                    <button 
                                                        onClick={() => startEdit(profile)}
                                                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-indigo-500 transition-all"
                                                    >
                                                        <PenSquare size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteUser(profile.id, profile.full_name || profile.username)}
                                                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-rose-500 transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {profiles.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        Chưa có tài khoản nào trong hệ thống.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6 p-4 bg-indigo-50 rounded-2xl border border-dashed border-indigo-200 flex gap-4">
                 <div className="mt-1">
                     <ShieldCheck className="text-indigo-400" size={20} />
                 </div>
                 <div className="text-sm font-medium text-indigo-800 leading-relaxed">
                     Hệ thống sử dụng cơ chế <strong>Phân quyền theo Vai trò (RBAC)</strong>. Vui lòng đảm bảo các tài khoản được tạo đã có sẵn trong danh mục Auth của Supabase để có thể đăng nhập. Admin có toàn quyền cấu hình, Recruiter chỉ xem được ứng viên thuộc dự án của mình.
                 </div>
            </div>
        </div>
    );
};

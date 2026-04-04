'use client';

import React, { useState, useEffect } from 'react';
import { 
    Users, Mail, Save, X, Plus, Trash2, PenSquare, Loader2, 
    BriefcaseBusiness, ShieldCheck, UserCog, UserCheck, Eye, Trash 
} from 'lucide-react';
import { profileApi, systemSettingsApi } from '@/lib/database';
import { Profile } from '@/lib/types';
import toast from 'react-hot-toast';

export function UsersTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isUpdating, setIsUpdating] = useState<string | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ username: '', full_name: '', email: '', role: 'Recruiter', department: '', position: '' });
    
    const [departments, setDepartments] = useState<any[]>([]);
    const [positions, setPositions] = useState<any[]>([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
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

    const handleRoleChange = async (userId: string, newRole: string) => {
        setIsUpdating(userId);
        try {
            await profileApi.updateRole(userId, newRole);
            setProfiles(profiles.map(p => p.id === userId ? { ...p, role: newRole as any } : p));
            toast.success("Đã cập nhật quyền thành công!");
        } catch (error) {
            console.error(error);
            toast.error("Lỗi khi cập nhật quyền tài khoản.");
        } finally {
            setIsUpdating(null);
        }
    };

    const handleAddUser = async () => {
        if (!formData.username || !formData.email) {
            toast.error("Vui lòng nhập đầy đủ Username và Email.");
            return;
        }

        setIsSaving(true);
        try {
            const newProfileData = {
                id: crypto.randomUUID(),
                email: formData.email,
                full_name: formData.full_name,
                username: formData.username,
                department: formData.department,
                position: formData.position,
                role: formData.role as any
            };

            const newProfile = await profileApi.create(newProfileData);
            if (newProfile) {
                setProfiles([newProfile, ...profiles]);
                setFormData({ username: '', full_name: '', email: '', role: 'Recruiter', department: '', position: '' });
                setIsAdding(false);
                toast.success("Đã tạo hồ sơ người dùng!");
            }
        } catch (error: any) {
            console.error(error);
            if (error?.message?.includes('foreign key')) {
                toast.error("Lỗi: Tài khoản email này chưa tồn tại trong hệ thống Supabase Auth.");
            } else {
                toast.error("Lỗi: Không thể tạo người dùng. Có thể Username hoặc Email đã tồn tại.");
            }
        } finally {
            setIsSaving(false);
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
                position: formData.position,
                role: formData.role as any
            });
            if (updated) {
                setProfiles(profiles.map(p => p.id === id ? updated : p));
                setEditingId(null);
                setFormData({ username: '', full_name: '', email: '', role: 'Recruiter', department: '', position: '' });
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
            email: user.email || '',
            role: user.role || 'Recruiter',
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
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                         <UserCog size={24} />
                    </div>
                    <div>
                       <h2 className="text-lg font-black text-slate-800 ">Quản lý Tài Khoản (Phân Quyền)</h2>
                       <p className="text-sm font-medium text-slate-500  mt-1">Danh sách nhân sự & Chuyên viên có quyền đăng nhập vào ATS.</p>
                    </div>
                </div>
                {!isAdding ? (
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-indigo-600 transition-all shadow-md flex items-center gap-2"
                    >
                        <Plus size={16} /> Thêm Người Dùng
                    </button>
                ) : (
                    <div className="flex gap-2 animate-in slide-in-from-right-4 duration-300">
                         <input 
                            value={formData.username}
                            onChange={e => setFormData({...formData, username: e.target.value})}
                            placeholder="Username..."
                            className="w-32 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                         <input 
                            value={formData.full_name}
                            onChange={e => setFormData({...formData, full_name: e.target.value})}
                            placeholder="Họ và tên..."
                            className="w-40 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                         <input 
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            placeholder="Email..."
                            className="w-48 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        />
                         <select 
                            value={formData.department}
                            onChange={e => setFormData({...formData, department: e.target.value, position: ''})}
                            className="w-40 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                        >
                            <option value="">Phòng ban...</option>
                            {departments.map(d => <option key={d.id} value={d.key}>{d.key}</option>)}
                        </select>
                         <select 
                            value={formData.position}
                            onChange={e => setFormData({...formData, position: e.target.value})}
                            className="w-40 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                        >
                            <option value="">Chức vụ...</option>
                            {positions.map(p => <option key={p.id} value={p.key}>{p.key}</option>)}
                        </select>
                        <select 
                            value={formData.role}
                            onChange={e => setFormData({...formData, role: e.target.value})}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                        >
                            <option value="Admin">Admin</option>
                            <option value="Manager">Manager</option>
                            <option value="Recruiter">Recruiter</option>
                            <option value="Viewer">Viewer</option>
                        </select>
                        <button 
                            onClick={handleAddUser}
                            disabled={isSaving}
                            className="bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-indigo-500/20"
                        >
                            Lưu
                        </button>
                        <button onClick={() => setIsAdding(false)} className="bg-slate-100 text-slate-400 px-4 py-2 rounded-xl text-xs font-black">Hủy</button>
                    </div>
                )}
            </div>
            
            <div className="bg-white  border border-slate-200  rounded-3xl overflow-hidden shadow-sm transition-colors">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50  border-b border-slate-200  text-xs uppercase tracking-wider font-bold text-slate-500 ">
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
                                            <select 
                                                className={`w-full bg-white border ${profile.role === 'Admin' ? 'border-indigo-200 text-indigo-700 font-bold' : 'border-slate-200 text-slate-700'} rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all appearance-none cursor-pointer`}
                                                value={editingId === profile.id ? formData.role : profile.role}
                                                disabled={isUpdating === profile.id || (editingId !== null && editingId !== profile.id)}
                                                onChange={(e) => editingId === profile.id ? setFormData({...formData, role: e.target.value}) : handleRoleChange(profile.id, e.target.value)}
                                            >
                                                <option value="Admin">Admin (Toàn quyền)</option>
                                                <option value="Manager">Manager (Quản lý)</option>
                                                <option value="Recruiter">Recruiter (Tuyển dụng)</option>
                                                <option value="Viewer">Viewer (Chỉ xem)</option>
                                            </select>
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

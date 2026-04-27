'use client';

import React, { useState, useEffect } from 'react';
import { 
    Users, Plus, Trash2, Building2, 
    ShieldCheck, Mail, Loader2, RefreshCw,
    UserPlus, Crown, Shield, User
} from 'lucide-react';
import { orgApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { useAppContext } from '@/context/AppContext';
import toast from 'react-hot-toast';

export function SaaSOrganizationTab() {
    const { t } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [myOrgs, setMyOrgs] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [isInviting, setIsInviting] = useState(false);
    const [newOrgName, setNewOrgName] = useState('');
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('member');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            // Lấy danh sách tổ chức của tôi
            const response = await fetch('/api/org/my-orgs');
            const data = await response.json();
            if (data.success) {
                setMyOrgs(data.orgs);
            }

            // Lấy danh sách thành viên của tổ chức hiện tại
            const membersRes = await fetch('/api/org/members');
            const membersData = await membersRes.json();
            if (membersData.success) {
                setMembers(membersData.members);
            }
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu tổ chức:", error);
            toast.error("Không thể tải thông tin tổ chức.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateOrg = async () => {
        if (!newOrgName.trim()) return;
        setIsCreating(true);
        try {
            const res = await fetch('/api/org/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newOrgName, ownerEmail: 'current-user-email' }) // Backend handles current email if omitted or special
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Tạo tổ chức thành công!");
                setNewOrgName('');
                loadData();
            } else {
                toast.error(data.error || "Lỗi khi tạo tổ chức.");
            }
        } catch (error) {
            toast.error("Lỗi hệ thống.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleInvite = async () => {
        if (!inviteEmail.trim()) return;
        setIsInviting(true);
        try {
            const res = await fetch('/api/org/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: inviteEmail, role: inviteRole })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Đã gửi lời mời!");
                setInviteEmail('');
                loadData();
            } else {
                toast.error(data.error || "Lỗi khi mời thành viên.");
            }
        } catch (error) {
            toast.error("Lỗi hệ thống.");
        } finally {
            setIsInviting(false);
        }
    };

    const handleRevoke = async (id: string) => {
        if (!confirm("Bạn có chắc chắn muốn xóa thành viên này?")) return;
        try {
            const res = await fetch('/api/org/revoke', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Đã xóa thành viên.");
                loadData();
            }
        } catch (error) {
            toast.error("Lỗi khi xóa thành viên.");
        }
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic mb-2">Quản lý Tổ chức</h2>
                <p className="text-sm font-bold text-slate-400 italic">Thiết lập cấu trúc doanh nghiệp và quản lý phân quyền thành viên.</p>
            </div>

            {/* Organizations List */}
            <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-3 rounded-2xl">
                            <Building2 className="text-primary" size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-800">Tổ chức của bạn</h3>
                            <p className="text-xs font-bold text-slate-400">Danh sách các tổ chức bạn đang tham gia</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Tên tổ chức mới..."
                            value={newOrgName}
                            onChange={e => setNewOrgName(e.target.value)}
                            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20 w-48"
                        />
                        <button 
                            onClick={handleCreateOrg}
                            disabled={isCreating}
                            className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2"
                        >
                            {isCreating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                            Tạo mới
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myOrgs.map((item) => (
                        <div key={item.id} className="group bg-slate-50 border border-slate-100 p-4 rounded-3xl hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer relative overflow-hidden">
                            <div className="flex items-center gap-4 relative z-10">
                                <div className="bg-white p-3 rounded-2xl border border-slate-100 group-hover:border-primary/20 transition-all">
                                    <Crown className="text-amber-400" size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-slate-700">{item.organization?.name}</h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.role}</p>
                                </div>
                            </div>
                            {/* Decorative background circle */}
                            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all"></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Members Section */}
            <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-50 p-3 rounded-2xl">
                            <Users className="text-indigo-500" size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-800">Thành viên tổ chức</h3>
                            <p className="text-xs font-bold text-slate-400">Quản lý những người có quyền truy cập vào dữ liệu</p>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setIsInviting(true)}
                        className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-black/20 hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <UserPlus size={14} />
                        Mời thành viên
                    </button>
                </div>

                {isInviting && (
                    <div className="mb-8 p-6 bg-slate-50 rounded-[24px] border border-slate-100 animate-in slide-in-from-top-4 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email ứng viên</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input 
                                        type="email" 
                                        value={inviteEmail}
                                        onChange={e => setInviteEmail(e.target.value)}
                                        placeholder="user@domain.com"
                                        className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vai trò</label>
                                <select 
                                    value={inviteRole}
                                    onChange={e => setInviteRole(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                >
                                    <option value="member">Thành viên (Member)</option>
                                    <option value="admin">Quản trị viên (Admin)</option>
                                    <option value="viewer">Người xem (Viewer)</option>
                                </select>
                            </div>
                            <div className="flex items-end gap-2">
                                <button 
                                    onClick={handleInvite}
                                    disabled={isInviting}
                                    className="flex-1 bg-primary text-white py-2.5 rounded-xl text-xs font-black shadow-lg shadow-primary/20"
                                >
                                    Gửi lời mời
                                </button>
                                <button 
                                    onClick={() => setIsInviting(false)}
                                    className="px-4 py-2.5 bg-white border border-slate-200 text-slate-400 rounded-xl text-xs font-black shadow-sm"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="overflow-hidden border border-slate-100 rounded-2xl bg-slate-50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-100/50">
                                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Thành viên</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Vai trò</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {members.map((member) => (
                                <tr key={member.id} className="hover:bg-white transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                                <User size={16} />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700">{member.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${
                                            member.role === 'owner' ? 'bg-amber-50 text-amber-500 border border-amber-100' :
                                            member.role === 'admin' ? 'bg-indigo-50 text-indigo-500 border border-indigo-100' :
                                            'bg-slate-100 text-slate-500 border border-slate-200'
                                        }`}>
                                            {member.role === 'owner' ? <Crown size={10} /> : member.role === 'admin' ? <Shield size={10} /> : <User size={10} />}
                                            {member.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {member.role !== 'owner' && (
                                            <button 
                                                onClick={() => handleRevoke(member.id)}
                                                className="text-rose-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

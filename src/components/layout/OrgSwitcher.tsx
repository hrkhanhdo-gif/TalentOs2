'use client';

import React, { useState, useEffect } from 'react';
import { Building2, ChevronDown, Check, Plus, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function OrgSwitcher() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [orgs, setOrgs] = useState<any[]>([]);
    const [currentOrgId, setCurrentOrgId] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClientComponentClient();

    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                const res = await fetch('/api/org/my-orgs');
                const data = await res.json();
                if (data.success && data.orgs.length > 0) {
                    setOrgs(data.orgs);
                    // Lấy org_id từ dữ liệu
                    setCurrentOrgId(data.orgs[0].org_id);
                } else {
                    // Fallback nếu không có
                    const { data: { user } } = await supabase.auth.getUser();
                    setCurrentOrgId(user?.user_metadata?.org_id || null);
                     setOrgs([{ org_id: user?.user_metadata?.org_id, organization: { name: 'Công ty của bạn' }, role: user?.user_metadata?.role || 'Admin' }]);
                }
            } catch (error) {
                console.error("Lỗi khi tải danh sách tổ chức:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchOrgs();
    }, [supabase]);

    const currentOrg = orgs.find(o => o.org_id === currentOrgId)?.organization || orgs[0]?.organization;

    const handleSwitch = async (orgId: string) => {
        if (orgId === currentOrgId) return;
        toast.loading("Đang chuyển đổi tổ chức...");
        // Logic chuyển đổi tổ chức: Thường là gọi API để cập nhật session/JWT
        // Hoặc đơn giản là redirect tới 1 route xử lý chuyển đổi
        try {
            const res = await fetch('/api/org/switch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orgId })
            });
            const data = await res.json();
            if (data.success) {
                window.location.reload(); // Reload để nhận JWT mới
            } else {
                toast.error("Lỗi khi chuyển đổi tổ chức.");
            }
        } catch (error) {
            toast.error("Lỗi hệ thống.");
        }
    };

    if (isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-300" />;

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100"
            >
                <div className="w-6 h-6 bg-indigo-50 text-indigo-500 rounded-lg flex items-center justify-center">
                    <Building2 size={14} />
                </div>
                <div className="text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-0.5">Tổ chức</p>
                    <p className="text-xs font-bold text-slate-700 leading-none flex items-center gap-1">
                        {currentOrg?.name || 'Chọn tổ chức'}
                        <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </p>
                </div>
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-100 shadow-2xl shadow-indigo-500/10 rounded-2xl p-2 z-30 animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-3 py-2 mb-2 border-b border-slate-50">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Danh sách tổ chức</p>
                        </div>
                        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                            {orgs.map((item) => (
                                <button
                                    key={item.org_id}
                                    onClick={() => handleSwitch(item.org_id)}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${
                                        item.org_id === currentOrgId 
                                        ? 'bg-indigo-50 text-indigo-600' 
                                        : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${
                                            item.org_id === currentOrgId ? 'bg-white shadow-sm' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                            {item.organization?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold truncate">{item.organization?.name}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter italic">{item.role}</p>
                                        </div>
                                    </div>
                                    {item.org_id === currentOrgId && <Check size={14} />}
                                </button>
                            ))}
                        </div>
                        
                        <div className="mt-2 pt-2 border-t border-slate-50">
                            <button 
                                onClick={() => router.push('/dashboard/settings?tab=organization')}
                                className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                            >
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 text-slate-400 group-hover:bg-primary/10 transition-all">
                                    <Plus size={16} />
                                </div>
                                <span className="text-xs font-bold italic">Thêm tổ chức mới...</span>
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

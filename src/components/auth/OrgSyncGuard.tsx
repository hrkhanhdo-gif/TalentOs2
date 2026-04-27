'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Loader2, ShieldAlert } from 'lucide-react';

export function OrgSyncGuard({ children }: { children: React.ReactNode }) {
    const [status, setStatus] = useState<'idle' | 'syncing' | 'synced' | 'failed'>('idle');
    const supabase = createClientComponentClient();

    const syncOrg = useCallback(async (user: any) => {
        const userRole = user.user_metadata?.role?.toLowerCase();
        const orgId = user.user_metadata?.org_id;
        const isEmployerRole = ['employer', 'recruiter', 'admin', 'companyadmin', 'company_admin'].includes(userRole);

        // Chỉ đồng bộ nếu là role doanh nghiệp và thiếu org_id
        if (isEmployerRole && !orgId) {
            setStatus('syncing');
            try {
                const res = await fetch('/api/auth/sync-org', { method: 'POST' });
                const result = await res.json();
                
                if (result.success && result.org_id) {
                    setStatus('synced');
                    // Refresh session and reload to apply metadata across all components
                    await supabase.auth.getSession();
                    window.location.reload();
                } else {
                    setStatus('failed');
                }
            } catch (error) {
                console.error('Silent sync failed:', error);
                setStatus('failed');
            }
        } else {
            setStatus('idle');
        }
    }, [supabase]);

    useEffect(() => {
        const checkSession = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await syncOrg(user);
            }
        };
        checkSession();
    }, [supabase, syncOrg]);

    if (status === 'syncing') {
        return (
            <div className="fixed inset-0 z-[9999] bg-white/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-blue-600/10 rounded-3xl flex items-center justify-center mb-6">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
                <h2 className="text-xl font-black text-slate-900 mb-2">Đang xác thực không gian làm việc</h2>
                <p className="text-slate-500 max-w-xs mx-auto text-sm leading-relaxed">
                    Vui lòng chờ trong giây lát, hệ thống đang đồng bộ dữ liệu tổ chức của bạn.
                </p>
            </div>
        );
    }

    if (status === 'failed') {
        return (
            <div className="fixed inset-0 z-[9999] bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
                <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mb-8">
                    <ShieldAlert className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-3xl font-black mb-4">Quyền truy cập bị hạn chế</h2>
                <p className="text-slate-400 max-w-md mx-auto mb-10 leading-relaxed">
                    Tài khoản của bạn chưa được kích hoạt hoặc chưa được gán vào bất kỳ tổ chức nào trong hệ thống CRM. Vui lòng liên hệ quản trị viên để được hỗ trợ.
                </p>
                <div className="flex gap-4">
                    <button 
                        onClick={() => window.location.reload()} 
                        className="px-8 py-3 bg-white text-slate-900 font-bold rounded-[2rem] hover:bg-slate-200 transition-all uppercase tracking-widest text-sm"
                    >
                        Thử lại
                    </button>
                    <button 
                        onClick={() => supabase.auth.signOut().then(() => window.location.href = '/login')} 
                        className="px-8 py-3 bg-red-600 text-white font-bold rounded-[2rem] hover:bg-red-500 transition-all uppercase tracking-widest text-sm"
                    >
                        Đăng xuất
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}

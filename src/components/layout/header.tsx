'use client';

import React, { useState, useEffect } from 'react';
import { Search, User, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useAppContext } from '@/context/AppContext';
import { OrgSwitcher } from '@/components/layout/OrgSwitcher';
import { OWNER_EMAIL, OWNER_NAME } from '@/lib/admin-utils';

export function Header() {
    const { t } = useAppContext();
    const [user, setUser] = useState<any>(null);
    const router = useRouter();
    const supabase = createClientComponentClient();

    useEffect(() => {
        const getUser = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                setUser(user);
            } catch (e) {}
        };
        getUser();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    return (
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
            <div className="flex items-center gap-6 flex-1">
                <OrgSwitcher />
                <div className="w-1/3 flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder={t('search_placeholder')}
                        className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <NotificationBell />
                <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-3 p-1.5 pr-3 hover:bg-slate-50 rounded-xl transition-colors">
                        <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center relative">
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-white"></span>
                            <User className="w-5 h-5" />
                        </div>
                        <div className="text-left hidden md:block">
                            <p className="text-sm font-bold text-slate-900 leading-tight">
                                {user?.email === OWNER_EMAIL ? OWNER_NAME : (user?.email?.split('@')[0] || 'Admin HR')}
                            </p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                                {user?.email === OWNER_EMAIL ? 'SYSTEM OWNER' : (user ? t('verified') : t('admin'))}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title={t('logout')}
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}


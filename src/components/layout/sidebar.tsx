'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    LayoutDashboard,
    Users,
    Briefcase,
    MessageSquare,
    Settings,
    ChevronRight,
    Database,
    Calendar,
    BarChart3,
    ListChecks,
    BookOpen,
    Globe,
    Sparkles,
    Search,
    Zap,
    Mail,
    Layers,
    FileText
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Logo } from '@/components/layout/Logo';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { OWNER_EMAIL } from '@/lib/admin-utils';

const getMenuItems = (t: (key: string) => string) => [
    { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard },
    { name: t('recruitment_mgmt'), href: '/projects', icon: Briefcase },
    { name: t('scorecards'), href: '/scorecards', icon: ListChecks },
    { name: t('test_center'), href: '/test-center', icon: BookOpen },
    { name: t('candidates'), href: '/candidates', icon: Users },
    { name: t('sourcing_tool'), href: '/sourcing', icon: Zap },
    { name: t('lookup'), href: '/candidates/lookup', icon: Search },
    { name: t('talent_social'), href: '/social', icon: MessageSquare },
    { name: t('talentmail'), href: '/talentmail', icon: Mail },
    { name: t('calendar'), href: '/calendar', icon: Calendar },
    { name: t('career_site'), href: '/careers', icon: Globe },
    { name: t('integration_hub'), href: '/settings/integrations', icon: Layers },
    { name: t('migration'), href: '/settings/migration', icon: Database },
    { name: t('system_settings'), href: '/settings', icon: Settings },
    { name: "Tài liệu (Hub)", href: '/documents', icon: FileText },
];

export function Sidebar() {
    const { t } = useAppContext();
    const [user, setUser] = useState<any>(null);
    const supabase = createClientComponentClient();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();
    }, []);

    const menuItems = getMenuItems(t);

    return (
        <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col transition-colors">
            <div className="p-6 border-b border-slate-100 mb-4">
                <Logo />
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {menuItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center justify-between p-3 rounded-xl text-slate-600 hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    >
                        <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.name}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                ))}

                {/* Đặc quyền Owner: Truy cập Dashboard ứng viên */}
                {user?.email === OWNER_EMAIL && (
                    <div className="pt-4 mt-4 border-t border-slate-100">
                        <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Giao diện User</p>
                        <Link
                            href="/dashboard/candidate"
                            className="group flex items-center justify-between p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all duration-200"
                        >
                            <div className="flex items-center gap-3">
                                <Users className="w-5 h-5" />
                                <span className="font-bold text-sm">Dashboard Ứng viên</span>
                            </div>
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}
            </nav>

            <div className="p-4 border-t border-slate-100 mt-auto">
                <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{t('support')}</p>
                    <button className="w-full text-left text-sm font-medium text-slate-600 hover:text-primary transition-colors">
                        {t('user_guide')}
                    </button>
                </div>
            </div>
        </aside>
    );
}

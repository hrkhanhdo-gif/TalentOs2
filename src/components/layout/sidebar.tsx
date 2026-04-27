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
    FileText,
    Target
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useFeatureContext } from '@/context/FeatureContext';
import { Logo } from '@/components/layout/Logo';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { OWNER_EMAIL } from '@/lib/admin-utils';

const getMenuItems = (t: (key: string) => string) => [
    { name: "Báo cáo Tuyển dụng", href: '/dashboard', icon: LayoutDashboard },
    { name: "Quản lý ứng viên", href: '/candidates', icon: Users },
    { name: "Quản lý dự án & Yêu cầu", href: '/projects', icon: Briefcase },
    { name: t('test_center'), href: '/test-center', icon: BookOpen, featureKey: 'test_center' },
    { name: "Talent Mail", href: '/talentmail', icon: Mail },
    { name: "Quản lý Social", href: '/social', icon: MessageSquare, featureKey: 'social_recruiting' },
    { name: "Lịch", href: '/calendar', icon: Calendar },

    { name: t('sourcing_tool'), href: '/sourcing', icon: Zap, featureKey: 'ai_chat' },
    { name: "Định biên nhân sự", href: '/workforce', icon: Target, featureKey: 'workforce_planning' },
    { name: "Tài Liệu", href: '/documents', icon: FileText },
    { name: t('career_site'), href: '/careers', icon: Globe, featureKey: 'career_page' },
    { name: t('system_settings'), href: '/settings', icon: Settings },
];

export function Sidebar() {
    const { t } = useAppContext();
    const { isFeatureEnabled } = useFeatureContext();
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
                {menuItems.map((item) => {
                    // Kiểm tra quyền truy cập tính năng
                    if (item.featureKey && !isFeatureEnabled(item.featureKey)) {
                        return null;
                    }

                    return (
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
                    );
                })}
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

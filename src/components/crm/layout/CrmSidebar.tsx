'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase';
import {
    LayoutDashboard,
    Building2,
    Users,
    BarChart3,
    Settings,
    LogOut,
    ChevronRight,
    Zap,
} from 'lucide-react';

const NAV_ITEMS = [
    { href: '/crm/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/crm/b2b', label: 'B2B Customers', icon: Building2 },
    { href: '/crm/b2c', label: 'B2C Users', icon: Users },
    { href: '/crm/reports', label: 'Reports', icon: BarChart3 },
];

const BOTTOM_ITEMS = [
    { href: '/crm/settings', label: 'Settings', icon: Settings },
];

export default function CrmSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        const supabase = getSupabaseClient();
        await supabase.auth.signOut();
        router.push('/crm/login');
    };

    const isActive = (href: string) => {
        if (href === '/crm/dashboard') return pathname === href;
        return pathname.startsWith(href);
    };

    return (
        <aside className="fixed left-0 top-0 h-screen w-60 bg-[#0f1117] border-r border-slate-800 flex flex-col z-40">
            {/* Logo */}
            <div className="px-5 py-5 border-b border-slate-800">
                <Link href="/crm/dashboard" className="flex items-center gap-2.5 group">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:bg-blue-500 transition-colors">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <div className="text-white font-bold text-sm leading-tight">TalentOS</div>
                        <div className="text-blue-400 text-xs font-medium">CRM Admin</div>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-3">Menu</p>
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                    const active = isActive(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative ${
                                active
                                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                            }`}
                        >
                            {active && (
                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-blue-500 rounded-r-full" />
                            )}
                            <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                            <span>{label}</span>
                            {active && <ChevronRight className="w-3 h-3 ml-auto text-blue-400/60" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom */}
            <div className="px-3 py-4 border-t border-slate-800 space-y-0.5">
                {BOTTOM_ITEMS.map(({ href, label, icon: Icon }) => {
                    const active = isActive(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                                active
                                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                            }`}
                        >
                            <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                            {label}
                        </Link>
                    );
                })}
                <button
                    onClick={handleLogout}
                    id="crm-logout-btn"
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-150"
                >
                    <LogOut className="w-4 h-4" />
                    Đăng xuất
                </button>
            </div>
        </aside>
    );
}

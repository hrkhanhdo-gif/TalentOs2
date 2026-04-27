'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { 
    User, Settings, LogOut, ChevronDown, CreditCard, 
    FileText, LayoutDashboard, ShieldCheck, Wallet,
    History, Zap
} from 'lucide-react';
import { formatVND } from '@/lib/crm/utils';

export function UserMenu({ profile, balance = 0 }: { profile: any, balance?: number }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const supabase = createClientComponentClient();

    // Close when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    const displayName = profile?.full_name || profile?.email?.split('@')[0] || 'Ứng viên';
    const avatarInitial = displayName.charAt(0).toUpperCase();

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 p-1 pr-3 rounded-full border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all bg-white shadow-sm"
            >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white text-xs font-bold shadow-inner">
                    {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                    ) : avatarInitial}
                </div>
                <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-none">{displayName}</p>
                    <p className="text-[10px] text-emerald-600 font-bold mt-0.5">{formatVND(balance)}</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    {/* Header Info */}
                    <div className="px-5 py-4 border-b border-slate-50">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-blue-600 font-bold text-xl relative">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-2xl object-cover" />
                                ) : avatarInitial}
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                                    <ShieldCheck className="w-3 h-3 text-white" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-black text-slate-900 truncate tracking-tight">{displayName}</p>
                                <p className="text-xs text-slate-400 truncate mt-0.5">{profile?.email}</p>
                            </div>
                        </div>
                        <div className="mt-3 bg-emerald-50 rounded-xl p-2.5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-xs font-bold text-emerald-700">{formatVND(balance)}</span>
                            </div>
                            <Link href="/dashboard/candidate/settings?tab=billing" onClick={() => setIsOpen(false)} className="text-[10px] bg-white text-emerald-600 px-2 py-1 rounded-lg font-black uppercase tracking-wider hover:bg-emerald-100 transition-colors shadow-sm">
                                Nạp tiền
                            </Link>
                        </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                        <MenuLink 
                            href="/dashboard/candidate" 
                            icon={<LayoutDashboard className="w-4 h-4" />} 
                            label="Tổng quan" 
                            onClick={() => setIsOpen(false)} 
                        />
                        <MenuLink 
                            href="/dashboard/candidate?tab=cvs" 
                            icon={<FileText className="w-4 h-4" />} 
                            label="Quản lý CV" 
                            onClick={() => setIsOpen(false)} 
                        />
                        <MenuLink 
                            href="/dashboard/candidate/settings" 
                            icon={<Settings className="w-4 h-4" />} 
                            label="Cài đặt cá nhân" 
                            onClick={() => setIsOpen(false)} 
                        />
                        <MenuLink 
                            href="/dashboard/candidate/settings?tab=billing" 
                            icon={<History className="w-4 h-4" />} 
                            label="Lịch sử giao dịch" 
                            onClick={() => setIsOpen(false)} 
                        />
                    </div>

                    <div className="px-3 py-2 border-t border-slate-50">
                        <Link 
                            href="/dashboard/candidate/settings?tab=billing"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all group"
                        >
                            <Zap className="w-4 h-4 group-hover:fill-current" />
                            <span className="text-xs font-black uppercase tracking-widest">Nâng cấp tài khoản</span>
                        </Link>
                    </div>

                    <div className="px-2 pt-1 border-t border-slate-50">
                        <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="text-xs font-bold">Đăng xuất</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function MenuLink({ href, icon, label, onClick }: { href: string, icon: any, label: string, onClick: () => void }) {
    return (
        <Link 
            href={href} 
            onClick={onClick}
            className="flex items-center gap-3 px-5 py-3 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all relative group"
        >
            <div className="text-slate-400 group-hover:text-blue-600 transition-colors">
                {icon}
            </div>
            <span className="text-xs font-bold">{label}</span>
        </Link>
    );
}

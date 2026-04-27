'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase';
import { Search, Bell, X } from 'lucide-react';
import type { CrmNotification } from '@/lib/crm/types';

interface Props {
    title?: string;
}

export default function CrmTopbar({ title }: Props) {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [notifications, setNotifications] = useState<CrmNotification[]>([]);
    const [showNotif, setShowNotif] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const notifRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const supabase = getSupabaseClient();
        supabase.auth.getUser().then(({ data }) => {
            setUserEmail(data.user?.email || '');
        });
        fetchNotifications();
    }, []);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setShowNotif(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const fetchNotifications = async () => {
        const supabase = getSupabaseClient();
        const { data } = await supabase
            .from('crm_notifications')
            .select('*')
            .eq('is_read', false)
            .order('created_at', { ascending: false })
            .limit(10);
        setNotifications(data || []);
    };

    const markAllRead = async () => {
        const supabase = getSupabaseClient();
        await supabase.from('crm_notifications').update({ is_read: true }).eq('is_read', false);
        setNotifications([]);
        setShowNotif(false);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (search.trim()) {
            router.push(`/crm/b2b?search=${encodeURIComponent(search)}`);
        }
    };

    const unreadCount = notifications.length;

    const notifTypeIcon: Record<string, string> = {
        quota_exceeded: '⚠️',
        payment_due: '💳',
        subscription_expired: '🔴',
        subscription_expiring: '🟡',
        new_signup: '✨',
    };

    return (
        <header className="h-14 bg-white border-b border-slate-200 flex items-center gap-4 px-6 sticky top-0 z-30">
            {/* Title */}
            {title && (
                <h1 className="text-sm font-semibold text-slate-700 hidden md:block min-w-fit">{title}</h1>
            )}

            {/* Global Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Tìm kiếm B2B, B2C..."
                        className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-slate-400"
                    />
                </div>
            </form>

            <div className="flex items-center gap-3 ml-auto">
                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                    <button
                        id="crm-notif-btn"
                        onClick={() => setShowNotif(!showNotif)}
                        className="relative w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-colors"
                    >
                        <Bell className="w-4 h-4 text-slate-600" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotif && (
                        <div className="absolute right-0 top-11 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                                <span className="text-sm font-semibold text-slate-700">Thông báo</span>
                                {unreadCount > 0 && (
                                    <button onClick={markAllRead} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                                        Đánh dấu đã đọc
                                    </button>
                                )}
                            </div>
                            {notifications.length === 0 ? (
                                <div className="py-8 text-center text-slate-400 text-sm">
                                    Không có thông báo mới
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
                                    {notifications.map(n => (
                                        <div key={n.id} className="px-4 py-3 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-start gap-2">
                                                <span className="text-base flex-shrink-0">{notifTypeIcon[n.type] || '📌'}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-800 truncate">{n.title}</p>
                                                    {n.message && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* User avatar */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                        {userEmail.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="hidden md:block">
                        <p className="text-xs font-semibold text-slate-700 max-w-[120px] truncate">{userEmail}</p>
                        <p className="text-[10px] text-blue-600 font-medium">ADMIN CRM</p>
                    </div>
                </div>
            </div>
        </header>
    );
}

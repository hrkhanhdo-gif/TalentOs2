'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Tag, Info } from 'lucide-react';
import { notificationApi } from '@/lib/database';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';

export function NotificationBell() {
    const { t, language } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const router = useRouter();
    const supabase = createClientComponentClient();

    useEffect(() => {
        loadNotifications();
        const timer = setInterval(loadNotifications, 60000);
        return () => clearInterval(timer);
    }, []);

    const loadNotifications = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const [list, count] = await Promise.all([
                notificationApi.getMyNotifications(user.id),
                notificationApi.getUnreadCount(user.id)
            ]);
            setNotifications(list || []);
            setUnreadCount(count || 0);
        } catch (error) {
            console.error("Failed to load notifications");
        }
    };

    const handleMarkAsRead = async (id: string, link?: string) => {
        try {
            await notificationApi.markAsRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
            if (link) {
                setIsOpen(false);
                router.push(link);
            }
        } catch (error) {
            toast.error("Lỗi khi xử lý thông báo.");
        }
    };

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`relative p-2 rounded-xl transition-all ${isOpen ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-primary hover:bg-primary/5'}`}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white px-1 animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-100 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800 text-sm">{t('notifications_title')}</h3>
                            {unreadCount > 0 && (
                                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                                    {unreadCount} {t('notifications_new')}
                                </span>
                            )}
                        </div>

                        <div className="max-h-[400px] overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-12 text-center text-slate-400">
                                    <Bell size={32} className="mx-auto mb-3 opacity-20" />
                                    <p className="text-sm font-medium">{t('no_notifications')}</p>
                                </div>
                            ) : (
                                notifications.map(n => (
                                    <div 
                                        key={n.id} 
                                        onClick={() => handleMarkAsRead(n.id, n.link)}
                                        className={`px-6 py-4 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors flex gap-4 ${!n.is_read ? 'bg-primary/5' : ''}`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                            n.type === 'TAG' ? 'bg-primary/10 text-primary' : 
                                            n.type === 'STATUS_CHANGE' ? 'bg-amber-100 text-amber-600' : 'bg-primary/10 text-primary'
                                        }`}>
                                            {n.type === 'TAG' ? <Tag size={18}/> : <Info size={18}/>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm leading-snug mb-1 ${!n.is_read ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>
                                                {n.actor?.full_name || t('system')} {n.message}
                                            </p>
                                            <p className="text-[10px] text-slate-400 font-bold flex items-center gap-2">
                                                {new Date(n.created_at).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-GB')}
                                                {!n.is_read && <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        
                        <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
                            <button className="text-[11px] font-bold text-slate-500 hover:text-primary transition-colors">
                                {t('view_all_notifications')}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

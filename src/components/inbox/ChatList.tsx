'use client';

import React from 'react';
import { SocialConversation } from '@/lib/types';
import { Globe, Facebook, MessageCircle, Clock } from 'lucide-react';

interface ChatListProps {
    conversations: SocialConversation[];
    selectedId?: string;
    onSelect: (id: string) => void;
}

export default function ChatList({ conversations, selectedId, onSelect }: ChatListProps) {
    const getPlatformIcon = (platform: string) => {
        switch (platform) {
            case 'Career': return <Globe size={14} className="text-emerald-500" />;
            case 'Facebook': return <Facebook size={14} className="text-blue-500" />;
            case 'Zalo': return <MessageCircle size={14} className="text-sky-500" />;
            default: return null;
        }
    };

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            {conversations.length === 0 ? (
                <div className="p-10 text-center space-y-4 opacity-40">
                    <p className="text-[10px] font-black uppercase tracking-widest">Không có hội thoại nào</p>
                </div>
            ) : (
                <div className="divide-y divide-slate-50">
                    {conversations.map((convo) => (
                        <button
                            key={convo.id}
                            onClick={() => onSelect(convo.id)}
                            className={`w-full p-5 flex items-start gap-4 transition-all hover:bg-slate-50 text-left relative ${selectedId === convo.id ? 'bg-emerald-50/50' : ''}`}
                        >
                            {selectedId === convo.id && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
                            )}
                            
                            <div className="relative">
                                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-200">
                                    {convo.participant_avatar ? (
                                        <img src={convo.participant_avatar} alt={convo.participant_name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-lg font-black text-slate-400">{convo.participant_name?.charAt(0) || '?'}</span>
                                    )}
                                </div>
                                <div className="absolute -right-1 -bottom-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100">
                                    {getPlatformIcon(convo.platform)}
                                </div>
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">
                                        {convo.participant_name}
                                    </h4>
                                    <span className="text-[9px] font-bold text-slate-400 whitespace-nowrap">
                                        {convo.updated_at ? new Date(convo.updated_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 font-bold truncate">
                                    {convo.last_message || 'Bắt đầu cuộc trò chuyện...'}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

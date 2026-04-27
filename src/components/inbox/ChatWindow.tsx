'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SocialConversation, SocialMessage } from '@/lib/types';
import { socialApi, storageApi } from '@/lib/database';
import { sendFacebookMessage } from '@/app/actions/social';
import { 
    Send, 
    Image as ImageIcon, 
    Smile, 
    Sparkles, 
    Loader2, 
    CheckCheck,
    MoreHorizontal,
    Phone,
    Video,
    X,
    MessageCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '@/lib/supabase';

interface ChatWindowProps {
    conversation: SocialConversation;
}

export default function ChatWindow({ conversation }: ChatWindowProps) {
    const [messages, setMessages] = useState<SocialMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isAIGenerating, setIsAIGenerating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
    const [attachmentName, setAttachmentName] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadMessages();
        
        // Subscribe to real-time messages for this conversation
        const channel = supabase
            .channel(`convo-${conversation.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'social_messages',
                filter: `conversation_id=eq.${conversation.id}`
            }, (payload) => {
                setMessages(prev => {
                    if (prev.find(m => m.id === payload.new.id)) return prev;
                    return [...prev, payload.new as SocialMessage];
                });
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [conversation.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    async function loadMessages() {
        try {
            setIsLoading(true);
            const data = await socialApi.getMessages(conversation.id);
            setMessages(data);
        } catch (error) {
            console.error("Lỗi tải tin nhắn:", error);
        } finally {
            setIsLoading(false);
        }
    }

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!newMessage.trim() && !attachmentUrl) || isSending) return;

        setIsSending(true);
        try {
            const result = await sendFacebookMessage(
                conversation.id,
                newMessage || (attachmentUrl ? `[Đính kèm: ${attachmentName}]` : ''),
                conversation.account_id,
                conversation.external_id
            );
            
            if (result.success) {
                setNewMessage('');
                setAttachmentUrl(null);
                setAttachmentName(null);
            } else {
                toast.error(result.error || "Lỗi gửi tin nhắn");
            }
        } catch (error) {
            toast.error("Lỗi hệ thống khi gửi tin nhắn");
        } finally {
            setIsSending(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const loadingToast = toast.loading(`Đang tải đính kèm: ${file.name}...`);
        try {
            const result = await storageApi.uploadCV(file);
            if (result?.url) {
                setAttachmentUrl(result.url);
                setAttachmentName(file.name);
                toast.success('Đã tải đính kèm lên!', { id: loadingToast });
            }
        } catch (error) {
            console.error("Upload inbox failed:", error);
            toast.error('Lỗi khi tải file.', { id: loadingToast });
        } finally {
            setIsUploading(false);
        }
    };

    const handleAIAssist = async () => {
        setIsAIGenerating(true);
        // Giả lập AI soạn thảo phản hồi dựa trên context hội thoại
        setTimeout(() => {
            const suggestions = [
                "Chào bạn, TalentOS đã nhận được thông tin ứng tuyển của bạn. Chúng tôi đang kiểm tra hồ sơ và sẽ phản hồi sớm nhất nhé!",
                "Cảm ơn bạn đã liên hệ, bạn vui lòng cung cấp thêm số điện thoại để HR tiện liên hệ trực tiếp được không ạ?",
                "Chào bạn, vị trí này hiện vẫn đang nhận hồ sơ. Bạn có thể gửi CV trực tiếp tại đây hoặc qua trang careers của chúng tôi nhé."
            ];
            setNewMessage(suggestions[Math.floor(Math.random() * suggestions.length)]);
            setIsAIGenerating(false);
            toast.success("AI đã soạn thảo xong gợi ý!");
        }, 1500);
    };

    return (
        <div className="flex-1 flex flex-col bg-white">
            {/* Chat Header */}
            <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden border border-slate-200">
                        {conversation.participant_avatar ? (
                            <img src={conversation.participant_avatar} alt={conversation.participant_name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-sm font-black text-slate-400">{conversation.participant_name?.charAt(0) || '?'}</span>
                        )}
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{conversation.participant_name}</h3>
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Đang trực tuyến</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><Phone size={18} /></button>
                    <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><Video size={18} /></button>
                    <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><MoreHorizontal size={18} /></button>
                </div>
            </div>

            {/* Messages Area */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-slate-50/30"
            >
                {isLoading ? (
                    <div className="h-full flex items-center justify-center opacity-30">
                        <Loader2 className="animate-spin" size={32} />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-20 text-center space-y-4">
                        <MessageCircle size={64} className="mx-auto" />
                        <p className="text-xs font-black uppercase tracking-[0.2em]">Bắt đầu cuộc trò chuyện mới</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.is_from_me;
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                                <div className={`max-w-[70%] space-y-1`}>
                                    {!isMe && (
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{conversation.participant_name}</p>
                                    )}
                                    <div className={`p-4 rounded-2xl text-sm font-bold shadow-sm ${isMe ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'}`}>
                                        {msg.text}
                                        {msg.attachments && (
                                            <div className="mt-2 p-2 bg-black/5 rounded-lg border border-black/10 flex items-center gap-2">
                                                <ImageIcon size={14} className={isMe ? 'text-emerald-400' : 'text-slate-400'} />
                                                <span className="text-[10px] underline truncate hover:opacity-80">Xem đính kèm</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className={`flex items-center gap-2 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <span className="text-[9px] font-bold text-slate-300 uppercase">
                                            {new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        {isMe && <CheckCheck size={12} className="text-emerald-500" />}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-slate-100 bg-white">
                <form onSubmit={handleSend} className="space-y-4">
                    <div className="flex gap-4">
                        <button 
                            type="button"
                            onClick={handleAIAssist}
                            disabled={isAIGenerating}
                            className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-100 transition-all shadow-sm border border-emerald-100"
                        >
                            {isAIGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            {isAIGenerating ? 'AI đang soạn...' : 'AI Hỗ trợ phản hồi'}
                        </button>
                    </div>
                    
                    <div className="relative group">
                        {attachmentUrl && (
                            <div className="absolute -top-10 left-4 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-t-xl flex items-center gap-2 animate-in slide-in-from-bottom-2">
                                <ImageIcon size={14} className="text-emerald-500" />
                                <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[200px]">{attachmentName}</span>
                                <button type="button" onClick={() => { setAttachmentUrl(null); setAttachmentName(null); }} className="text-emerald-400 hover:text-rose-500"><X size={12} /></button>
                            </div>
                        )}
                        <input 
                            type="text" 
                            placeholder={isUploading ? "Đang tải file lên..." : "Nhập tin nhắn của bạn..."}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            disabled={isUploading}
                            className="w-full pl-6 pr-32 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all disabled:bg-slate-100"
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="*" />
                            <button 
                                type="button" 
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="p-2 text-slate-300 hover:text-emerald-500 transition-colors disabled:opacity-50"
                            >
                                {isUploading ? <Loader2 size={20} className="animate-spin text-emerald-500" /> : <ImageIcon size={20} />}
                            </button>
                            <button type="button" className="p-2 text-slate-300 hover:text-slate-500 transition-colors"><Smile size={20} /></button>
                            <button 
                                type="submit" 
                                disabled={!newMessage.trim() || isSending}
                                className="bg-slate-900 text-white p-2.5 rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-slate-200 disabled:opacity-50 disabled:grayscale"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

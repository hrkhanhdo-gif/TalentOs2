'use client';

import { useState, useRef, useEffect } from 'react';
import {
    Send,
    Sparkles,
    User,
    Bot,
    PlusCircle,
    Search,
    FileText,
    Mail,
    RefreshCw,
    Trash2,
    ChevronRight
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { processChatMessage, clearChatSession } from '@/app/actions/chat';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Message {
    role: 'user' | 'assistant';
    content: string;
    action?: string;
    params?: any;
    suggestions?: string[];
}

const QUICK_ACTIONS = [
    { icon: <PlusCircle className="w-4 h-4" />, label: "Tạo Ticket mới", prompt: "Tôi muốn tạo một ticket tuyển dụng cho vị trí React Dev." },
    { icon: <Search className="w-4 h-4" />, label: "Tìm trên LinkedIn", prompt: "Tìm ứng viên Java biết Python ở Hà Nội trên LinkedIn." },
    { icon: <FileText className="w-4 h-4" />, label: "Viết JD", prompt: "Viết JD cho vị trí Marketing Manager 3 năm kinh nghiệm." },
    { icon: <Mail className="w-4 h-4" />, label: "Gửi Email mời PV", prompt: "Gửi thư mời phỏng vấn cho ứng viên Nguyễn Văn A." },
];

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Chào Admin! Em là trợ lý AI của hệ thống TalentOS. Em có thể giúp anh tạo Ticket, tìm kiếm ứng viên LinkedIn hoặc viết JD. Anh muốn thực hiện việc gì hôm nay?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (text: string = input) => {
        if (!text.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await processChatMessage(text, messages);
            setMessages(prev => [...prev, response as Message]);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Lỗi kết nối với trí tuệ nhân tạo rùi ạ. Anh thử lại nhé!"
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = async () => {
        if (confirm("Anh có chắc muốn xóa lịch sử chat và bắt đầu lại không ạ?")) {
            await clearChatSession();
            setMessages([{ role: 'assistant', content: "Chào Admin! Em đã sẵn sàng cho một cuộc hội thoại mới rồi ạ. Anh muốn em giúp gì tiếp theo?" }]);
        }
    };

    const renderContent = (content: string) => {
        const parts = content.split(/(\[.*?\]\(.*?\))/g);
        return parts.map((part, i) => {
            const match = part.match(/\[(.*?)\]\((.*?)\)/);
            if (match) {
                return (
                    <a key={i} href={match[2]} target="_blank" rel="noopener noreferrer" className="text-primary font-bold underline hover:opacity-80 decoration-2 underline-offset-2">
                        {match[1]}
                    </a>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    return (
        <div className="h-[calc(100vh-160px)] flex flex-col max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden relative">
            {/* Header Chat */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <Sparkles className="text-white w-6 h-6 fill-white" />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-900 leading-tight">AI Assistant</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Đang trực tuyến</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handleClear}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all" 
                        title="Xóa hội thoại"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Nội dung Chat */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30"
            >
                {messages.map((msg, idx) => (
                    <div key={idx} className={cn(
                        "flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300",
                        msg.role === 'user' ? "justify-end" : "justify-start"
                    )}>
                        <div className={cn(
                            "flex gap-3 max-w-[80%]",
                            msg.role === 'user' && "flex-row-reverse"
                        )}>
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border shadow-sm",
                                msg.role === 'user' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
                            )}>
                                {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-primary" />}
                            </div>
                            <div className={cn(
                                "flex flex-col gap-2",
                                msg.role === 'user' ? "items-end" : "items-start"
                            )}>
                                <div className={cn(
                                    "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                                    msg.role === 'user'
                                        ? "bg-slate-900 text-white rounded-tr-none"
                                        : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                                )}>
                                    {renderContent(msg.content)}
                                </div>
                                {msg.role === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {msg.suggestions.map((s, si) => (
                                            <button
                                                key={si}
                                                onClick={() => handleSend(s)}
                                                className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start animate-pulse">
                        <div className="flex gap-3 max-w-[80%]">
                            <div className="w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center shrink-0">
                                <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                            </div>
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none">
                                <div className="flex gap-1">
                                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-200"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-white border-t border-slate-100 space-y-4">
                {messages.length < 3 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                        {QUICK_ACTIONS.map((action, i) => (
                            <button
                                key={i}
                                onClick={() => handleSend(action.prompt)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-[11px] font-bold text-slate-600 hover:bg-primary/10 hover:text-primary hover:border-primary/20 transition-all"
                            >
                                {action.icon} {action.label}
                            </button>
                        ))}
                    </div>
                )}

                <div className="relative group">
                    <div className="absolute inset-0 bg-primary opacity-0 group-focus-within:opacity-10 blur-xl transition-opacity"></div>
                    <div className="relative flex items-center gap-2 bg-slate-50 border border-slate-200 p-2 pl-4 rounded-2xl focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary focus-within:bg-white transition-all shadow-sm">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Nhập yêu cầu của anh (ví dụ: Tìm hồ sơ LinkedIn...)"
                            className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-slate-400 py-2"
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || isLoading}
                            className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-primary hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 transition-all shadow-lg shadow-slate-200"
                        >
                            <Send className="w-4 h-4 ml-0.5" />
                        </button>
                    </div>
                </div>
                <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-[0.2em]">
                    Powered by Gemini 1.5 Flash • TalentOS Smart Assistant
                </p>
            </div>
        </div>
    );
}

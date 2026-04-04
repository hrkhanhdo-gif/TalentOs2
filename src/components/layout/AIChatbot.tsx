'use client';

import { useState, useRef, useEffect } from 'react';
import {
    Send,
    Sparkles,
    User,
    Bot,
    X,
    MessageCircle,
    RefreshCw,
    PlusCircle,
    Search,
    FileText as FileIcon,
    Mail,
    Maximize2,
    Minimize2,
    Paperclip,
    Plus,
    Info,
    Settings,
    ArrowRight,
    Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppContext } from '@/context/AppContext';

import { processChatMessage, clearChatSession } from '@/app/actions/chat';
import { parseFileToText } from '@/app/actions/parser';
import { storageApi } from '@/lib/database';
import toast from 'react-hot-toast';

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

const getQuickActions = (t: (key: string) => string) => [
    { icon: <PlusCircle className="w-3.5 h-3.5" />, label: t('create_ticket_ai'), prompt: "Tôi muốn tạo một ticket tuyển dụng cho vị trí React Dev." },
    { icon: <Search className="w-3.5 h-3.5" />, label: t('find_linkedin_ai'), prompt: "Tìm ứng viên Java biết Python ở Hà Nội trên LinkedIn." },
    { icon: <FileIcon className="w-3.5 h-3.5" />, label: t('write_jd_ai'), prompt: "Viết JD cho vị trí Marketing Manager 3 năm kinh nghiệm." },
    { icon: <Mail className="w-3.5 h-3.5" />, label: t('send_email_ai'), prompt: "Gửi thư mời phỏng vấn cho ứng viên Nguyễn Văn A." },
];

export function AIChatbot() {
    const { t } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: t('ai_welcome') }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [activeFile, setActiveFile] = useState<{ name: string, content: string, url?: string } | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen, isMaximized]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const loadingToast = toast.loading(`${t('syncing')} ${file.name}...`);

        try {
            const uploadResult = await storageApi.uploadCV(file);
            if (!uploadResult?.url) throw new Error("Upload failed");

            let content = "";
            if (file.type.includes('text') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
                const reader = new FileReader();
                content = await new Promise((resolve) => {
                    reader.onload = (e) => resolve(e.target?.result as string);
                    reader.readAsText(file);
                });
            } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf') || file.name.endsWith('.docx')) {
                // Parse on server (v8 feature)
                content = await parseFileToText(uploadResult.url);
            }

            setActiveFile({
                name: file.name,
                content: content || `[File: ${file.name}]`,
                url: uploadResult.url
            });

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `✅ ${t('ai_upload_success')}: **${file.name}**\n🔗 Link: [View File](${uploadResult.url}).\n\n${content ? t('ai_ask_analyze') : t('ai_ask_file')}`
            }]);
            toast.success(t('ai_upload_success'), { id: loadingToast });

        } catch (error: any) {
            console.error("Upload AI Chat failed:", error);
            const errorMsg = error.message || t('ai_upload_error');
            toast.error(`❌ ${errorMsg}`, { id: loadingToast });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSend = async (text: string = input) => {
        if (!text.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await processChatMessage(text, messages, activeFile?.content);
            const responseData = response as Message;
            setMessages(prev => [...prev, responseData]);
            if (activeFile) setActiveFile(null);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: t('ai_error_connection')
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = (content: string) => {
        const lines = content.split('\n');
        return lines.map((line, li) => {
            const parts = line.split(/(\[ACTION_BUTTON:[^\]]+\]\(https?:\/\/[^)]+\)|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
            return (
                <div key={li} className="min-h-[1em]">
                    {parts.map((part, i) => {
                        const actionMatch = part.match(/\[ACTION_BUTTON:([^\]]+)\]\(([^)]+)\)/);
                        if (actionMatch) {
                            const isExternal = actionMatch[2].startsWith('http');
                            return (
                                <div key={i} className="my-3 flex justify-start">
                                    <a
                                        href={actionMatch[2]}
                                        target={isExternal ? "_blank" : "_self"}
                                        rel={isExternal ? "noopener noreferrer" : ""}
                                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:opacity-90 text-white text-[11px] font-bold rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                                    >
                                        <Search className="w-3.5 h-3.5" />
                                        {actionMatch[1]}
                                        <Maximize2 className="w-3 h-3 opacity-50" />
                                    </a>
                                </div>
                            );
                        }

                        const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                        if (match) {
                            const isExternal = match[2].startsWith('http');
                            return (
                                <a 
                                    key={i} 
                                    href={match[2]} 
                                    target={isExternal ? "_blank" : "_self"} 
                                    rel={isExternal ? "noopener noreferrer" : ""} 
                                    className="text-primary font-bold underline hover:opacity-80 decoration-2 underline-offset-2 break-all"
                                >
                                    {match[1]}
                                </a>
                            );
                        }

                        if (part.trim().startsWith('%') || part.trim().startsWith('http') || (part.length > 20 && part.includes('%'))) {
                            return null;
                        }

                        return <span key={i}>{part}</span>;
                    })}
                </div>
            );
        });
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-primary text-white rounded-[2rem] flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all group z-[60] overflow-hidden border-2 border-white/20"
            >
                {isOpen ? (
                    <X className="w-6 h-6 text-white relative z-10" />
                ) : (
                    <div className="relative z-10 flex flex-col items-center">
                        <Bot className="w-8 h-8 text-white drop-shadow-md" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-white rounded-full animate-bounce"></span>
                    </div>
                )}

                {!isOpen && (
                    <div className="absolute right-20 px-4 py-2 bg-slate-900/90 text-white text-[10px] font-black uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0 pointer-events-none shadow-xl">
                        {t('ai_tooltip')}
                    </div>
                )}
            </button>

            <div className={cn(
                "fixed bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 origin-bottom-right z-50",
                isMaximized
                    ? "inset-y-4 right-4 w-[50vw] rounded-[3rem]"
                    : "bottom-24 right-6 w-[400px] h-[600px] rounded-3xl",
                isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-0 opacity-0 translate-y-20 pointer-events-none"
            )}>
                <div className="p-4 bg-primary flex justify-between items-center shrink-0 shadow-lg px-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/10 backdrop-blur-md">
                            <Bot className="text-white w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm">AI Assistant</h3>
                            <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                                <span className="text-[10px] font-bold text-slate-100 uppercase tracking-widest">{t('ai_online')}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setIsMaximized(!isMaximized)} className="p-1.5 hover:bg-white/10 rounded-lg text-white/80">
                            {isMaximized ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                        </button>
                        <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg text-white/80">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={cn("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}>
                            <div className={cn("flex gap-2.5 max-w-[85%]", msg.role === 'user' && "flex-row-reverse")}>
                                <div className={cn(
                                    "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border",
                                    msg.role === 'user' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
                                )}>
                                    {msg.role === 'user' ? <User className="w-3.5 h-3.5 text-white" /> : <Sparkles className="w-3.5 h-3.5 text-primary fill-primary" />}
                                </div>
                                <div className={cn("flex flex-col gap-1.5", msg.role === 'user' ? "items-end" : "items-start")}>
                                    <div className={cn(
                                        "p-3 rounded-2xl text-xs leading-relaxed shadow-sm",
                                        msg.role === 'user' ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-700 border border-slate-100 rounded-tl-none font-medium whitespace-pre-wrap"
                                    )}>
                                        {renderContent(msg.content)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="flex gap-2.5 max-w-[85%]">
                                <div className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center shrink-0">
                                    <RefreshCw className="w-3.5 h-3.5 text-primary animate-spin" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-white border-t border-slate-100 space-y-3 shrink-0">
                    {messages.length < 3 && !activeFile && (
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            {getQuickActions(t).map((action, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(action.prompt)}
                                    className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-primary/10 hover:text-primary hover:border-primary/20 transition-all text-left"
                                >
                                    <span className="text-primary">{action.icon}</span>
                                    <span className="truncate">{action.label}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="relative flex items-center gap-2 bg-slate-50 border border-slate-200 p-1.5 pl-3 rounded-xl">
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".txt,.md,.pdf,.docx" />
                        <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="p-1.5 hover:bg-primary/10 rounded-lg text-slate-400 hover:text-primary">
                            {isUploading ? <RefreshCw className="w-4 h-4 animate-spin text-primary" /> : <Paperclip className="w-4 h-4" />}
                        </button>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={activeFile ? t('ai_file_placeholder') : t('ai_placeholder')}
                            className="flex-1 bg-transparent border-none outline-none text-xs placeholder:text-slate-400 py-1.5"
                        />
                        <button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className="p-4 bg-primary text-white rounded-2xl hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20">
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

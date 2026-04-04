'use client';

import React, { useState, useEffect } from 'react';
import {
    Mail as MailIcon, Inbox, Send, Edit3, Trash2,
    ChevronRight, ChevronLeft, ChevronDown, Search, Plus, RefreshCw, 
    MoreVertical, Star, Paperclip, Clock, CheckCircle2, AlertCircle,
    Settings, HelpCircle, Grid, ArrowLeft, Archive, Maximize2, Printer, 
    CornerUpLeft, CornerUpRight, Layers, User, X, Sparkles, Check, Info
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { toast } from 'react-hot-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import EmailComposeModal from '@/components/talentmail/EmailComposeModal';
import { findCandidateByEmail, markAsRead } from '@/app/actions/talentmail';
import { candidateApi } from '@/lib/database';

export default function TalentmailPage() {
    const { t } = useAppContext();
    const router = useRouter();
    const searchParams = useSearchParams();
    const status = searchParams.get('status');
    const error = searchParams.get('error');

    const [selectedFolder, setSelectedFolder] = useState('INBOX');
    const [labels, setLabels] = useState<any[]>([]);
    const [selectedEmail, setSelectedEmail] = useState<any>(null);
    const [fullEmail, setFullEmail] = useState<any>(null);
    const [connectedAccount, setConnectedAccount] = useState<any>(null);
    const [emails, setEmails] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingEmails, setIsFetchingEmails] = useState(false);
    const [isFetchingFullEmail, setIsFetchingFullEmail] = useState(false);

    // Compose State
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
    const [newLabelName, setNewLabelName] = useState('');
    const [isCreatingLabel, setIsCreatingLabel] = useState(false);
    const [isPromptDismissed, setIsPromptDismissed] = useState(false);
    const [composeData, setComposeData] = useState<any>(null);
    const [matchedCandidate, setMatchedCandidate] = useState<any>(null);

    useEffect(() => {
        let isMounted = true;

        const init = async () => {
            // 1. Handle Notifications from Query Params
            if (status === 'success') {
                toast.success('Kết nối Gmail thành công!');
                if (window.location.search.includes('status=')) {
                    router.replace('/talentmail');
                }
            } else if (error) {
                toast.error(`Lỗi kết nối: ${error}`);
                if (window.location.search.includes('error=')) {
                    router.replace('/talentmail');
                }
            }

            // 2. Fetch Account
            try {
                const response = await fetch('/api/talentmail/account');
                const data = await response.json();
                if (isMounted && data.account) {
                    setConnectedAccount(data.account);
                }
            } catch (err) {
                console.error("Failed to fetch account:", err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        init();

        return () => {
            isMounted = false;
        };
    }, [status, error, router]);

    useEffect(() => {
        if (connectedAccount) {
            fetchEmails();
            fetchLabels();
        }
    }, [connectedAccount, selectedFolder]);

    useEffect(() => {
        if (selectedEmail) {
            fetchFullEmail(selectedEmail.id);
            setIsPromptDismissed(false);
        } else {
            setFullEmail(null);
        }
    }, [selectedEmail]);

    const fetchFullEmail = async (id: string) => {
        setIsFetchingFullEmail(true);
        try {
            const response = await fetch(`/api/talentmail/message/${id}`);
            const data = await response.json();
            if (data) {
                setFullEmail(data);
                checkCandidateMatch(data.from);

                // Tự động đánh dấu đã đọc nếu đang là Unread
                if (selectedEmail.isUnread) {
                    markAsRead(selectedEmail.id);
                    // Cập nhật UI ngay lập tức
                    setEmails(prev => prev.map(e => e.id === selectedEmail.id ? { ...e, isUnread: false } : e));
                }
            }
        } catch (err) {
            console.error("Failed to fetch full email:", err);
            toast.error("Không thể tải nội dung email");
        } finally {
            setIsFetchingFullEmail(false);
        }
    };

    const checkCandidateMatch = async (fromStr: string) => {
        // Extract email from "Name <email@example.com>"
        const emailMatch = fromStr.match(/<(.+?)>/) || [null, fromStr];
        const email = emailMatch[1]?.trim() || fromStr.trim();

        try {
            const candidate = await findCandidateByEmail(email);
            setMatchedCandidate(candidate);
        } catch (e) {
            setMatchedCandidate(null);
        }
    };

    const fetchEmails = async () => {
        setIsFetchingEmails(true);
        try {
            const response = await fetch(`/api/talentmail/fetch?labelId=${selectedFolder}`);
            const data = await response.json();
            if (data.messages) {
                setEmails(data.messages);
            }
        } catch (err) {
            console.error("Failed to fetch emails:", err);
            toast.error("Không thể tải danh sách email");
        } finally {
            setIsFetchingEmails(false);
        }
    };

    const fetchLabels = async () => {
        try {
            const response = await fetch('/api/talentmail/labels');
            const data = await response.json();
            if (data.labels) {
                setLabels(data.labels);
            }
        } catch (err) {
            console.error("Failed to fetch labels:", err);
        }
    };

    const handleConnectGoogle = () => {
        window.location.href = '/api/auth/google';
    };

    const handleNewMessage = () => {
        setComposeData(null);
        setIsComposeOpen(true);
    };

    const handleCreateLabel = async () => {
        if (!newLabelName.trim()) return;
        setIsCreatingLabel(true);
        try {
            const response = await fetch('/api/talentmail/labels', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newLabelName })
            });
            const data = await response.json();
            if (data.success) {
                toast.success(`Đã tạo nhãn: ${newLabelName}`);
                setNewLabelName('');
                setIsLabelModalOpen(false);
                fetchLabels();
            } else {
                toast.error("Lỗi: " + (data.error || "Không rõ nguyên nhân"));
            }
        } catch (error) {
            toast.error("Lỗi kết nối");
        } finally {
            setIsCreatingLabel(false);
        }
    };

    const handleReply = () => {
        if (!fullEmail) return;
        setComposeData({
            to: fullEmail.from,
            subject: `Re: ${fullEmail.subject}`,
            content: `\n\n---------- Original Message ----------\nFrom: ${fullEmail.from}\nDate: ${fullEmail.date}\nSubject: ${fullEmail.subject}\n\n${fullEmail.snippet}...`,
            threadId: fullEmail.threadId,
            candidateId: matchedCandidate?.id
        });
        setIsComposeOpen(true);
    };

    const handleForward = () => {
        if (!fullEmail) return;
        setComposeData({
            to: '',
            subject: `Fwd: ${fullEmail.subject}`,
            content: `\n\n---------- Forwarded Message ----------\nFrom: ${fullEmail.from}\nDate: ${fullEmail.date}\nSubject: ${fullEmail.subject}\n\n${fullEmail.body}`,
            candidateId: matchedCandidate?.id
        });
        setIsComposeOpen(true);
    };

    const handleSyncToCandidate = async () => {
        if (!fullEmail || !matchedCandidate) return;

        const loadingToast = toast.loading("Đang đồng bộ...");
        try {
            const result = await fetch('/api/talentmail/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidate_id: matchedCandidate.id,
                    subject: fullEmail.subject,
                    content: fullEmail.body || fullEmail.snippet,
                    date: fullEmail.date
                })
            });
            const data = await result.json();
            if (data.success) {
                toast.success(`Đã lưu email vào hồ sơ ${matchedCandidate.name}`, { id: loadingToast });
            } else {
                toast.error("Lỗi đồng bộ: " + data.message, { id: loadingToast });
            }
        } catch (error) {
            toast.error("Lỗi kết nối", { id: loadingToast });
        }
    };

    const handleMoveCandidate = async (candidateId: string, nextStage: string) => {
        const loadingToast = toast.loading(`Đang chuyển sang vòng ${nextStage}...`);
        try {
            await candidateApi.updateStatus(candidateId, nextStage);
            toast.success(`Đã chuyển ứng viên sang vòng ${nextStage}`, { id: loadingToast });
            setMatchedCandidate(prev => prev ? { ...prev, status: nextStage } : null);
        } catch (error) {
            console.error("Lỗi khi chuyển vòng:", error);
            toast.error("Lỗi khi chuyển vòng", { id: loadingToast });
        }
    };
    return (
        <div className="flex h-[calc(100vh-64px)] bg-[#f6f8fc] overflow-hidden font-sans">
            {/* Sidebar - Gmail Style (Column 1) */}
            <aside className="w-64 flex flex-col p-4 shrink-0 transition-all duration-300">
                <button 
                    onClick={handleNewMessage}
                    className="flex items-center gap-4 bg-[#c2e7ff] text-[#001d35] hover:shadow-md transition-all px-6 py-4 rounded-2xl mb-4 group w-fit min-w-[140px]"
                >
                    <Edit3 className="w-6 h-6" />
                    <span className="text-sm font-semibold tracking-wide">Soạn thư</span>
                </button>

                <nav className="space-y-1 overflow-y-auto custom-scrollbar flex-1 -mx-2 px-2">
                    {[
                        { id: 'INBOX', name: 'Hộp thư đến', icon: Inbox },
                        { id: 'STARRED', name: 'Có gắn dấu sao', icon: Star },
                        { id: 'SNOOZED', name: 'Đã tạm ẩn', icon: Clock },
                        { id: 'IMPORTANT', name: 'Quan trọng', icon: AlertCircle },
                        { id: 'SENT', name: 'Đã gửi', icon: Send },
                        { id: 'DRAFT', name: 'Bản nháp', icon: Edit3 },
                        { id: 'TRASH', name: 'Thùng rác', icon: Trash2 },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setSelectedFolder(item.id);
                                setSelectedEmail(null); // Quay lại list khi đổi folder
                            }}
                            className={`flex items-center gap-4 w-full px-4 py-2 rounded-full transition-all text-sm ${
                                selectedFolder === item.id 
                                ? 'bg-[#d3e3fd] text-[#041e49] font-bold' 
                                : 'text-[#444746] hover:bg-[#e1e3e1]'
                            }`}
                        >
                            <item.icon className={`w-5 h-5 ${selectedFolder === item.id ? 'fill-current' : ''}`} />
                            <span>{item.name}</span>
                        </button>
                    ))}

                    {/* Nhãn (User Labels) */}
                    <div className="mt-4 pt-4 border-t border-[#e1e3e1]">
                        <div className="flex items-center justify-between px-4 mb-2">
                            <p className="text-sm font-bold text-[#444746]">Nhãn</p>
                            <button 
                                onClick={() => setIsLabelModalOpen(true)}
                                className="p-1 hover:bg-[#e1e3e1] rounded-full text-[#444746] transition-all"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-0.5">
                            {labels.filter(l => l.type === 'user').map((label) => (
                                <button
                                    key={label.id}
                                    onClick={() => {
                                        setSelectedFolder(label.id);
                                        setSelectedEmail(null);
                                    }}
                                    className={`flex items-center gap-4 w-full px-4 py-1.5 rounded-full transition-all text-sm ${
                                        selectedFolder === label.id 
                                        ? 'bg-[#d3e3fd] text-[#041e49] font-bold' 
                                        : 'text-[#444746] hover:bg-[#e1e3e1]'
                                    }`}
                                >
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                                    <span className="truncate">{label.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </nav>

                <div className="mt-auto pt-4 flex flex-col items-center">
                    {connectedAccount ? (
                        <div className="w-full bg-white border border-[#e1e3e1] rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center gap-3 mb-2 text-[#041e49]">
                                <div className="w-8 h-8 rounded-full bg-[#041e49] text-white flex items-center justify-center text-xs font-bold ring-2 ring-[#d3e3fd]">
                                    {connectedAccount.email.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black truncate">Gmail Active</p>
                                    <p className="text-[10px] text-slate-500 truncate">{connectedAccount.email}</p>
                                </div>
                            </div>
                            <button 
                                onClick={handleConnectGoogle}
                                className="w-full py-2 bg-[#f6f8fc] border border-[#e1e3e1] rounded-xl text-[10px] font-bold text-[#444746] hover:bg-[#e1e3e1] transition-all"
                            >
                                KẾT NỐI LẠI
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={handleConnectGoogle}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#e1e3e1] rounded-full text-sm font-semibold text-[#444746] hover:shadow-sm transition-all"
                        >
                            <MailIcon size={18} />
                            Kết nối Gmail
                        </button>
                    )}
                </div>
            </aside>

            {/* Main Area (Column 2) - Switches between List and Detail */}
            <main className="flex-1 flex flex-col bg-white overflow-hidden rounded-tl-[1.5rem] border-t border-l border-[#e1e3e1] h-full shadow-lg relative">
                
                {/* Search Bar - Only in List View */}
                {!selectedEmail && (
                    <div className="h-16 flex items-center px-4 bg-white border-b border-[#f1f3f4] shrink-0">
                        <div className="flex-1 max-w-2xl bg-[#f1f3f4] hover:bg-white hover:shadow-md hover:ring-1 hover:ring-slate-200 transition-all rounded-full flex items-center px-6 py-2 ml-4 group">
                            <Search className="w-5 h-5 text-[#444746] mr-4 group-focus-within:text-primary" />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm trong thư..." 
                                className="bg-transparent border-none outline-none w-full text-sm placeholder-[#5f6368] text-[#1f1f1f]"
                            />
                        </div>
                        <div className="flex items-center gap-2 ml-auto text-[#5f6368]">
                            <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Cài đặt"><Settings size={22} /></button>
                        </div>
                    </div>
                )}

                <div className="flex-1 flex flex-col overflow-hidden relative">
                    {!selectedEmail ? (
                        <>
                            {/* List Toolbar */}
                            <div className="h-12 flex items-center px-4 border-b border-[#f1f3f4] shrink-0 gap-4 text-[#5f6368] sticky top-0 bg-white z-20">
                                <div className="flex items-center gap-1 group cursor-pointer hover:bg-[#f1f3f4] p-1 rounded transition-all">
                                    <div className="w-4 h-4 border-2 border-[#5f6368] rounded-sm mr-2" />
                                    <ChevronDown size={14} />
                                </div>
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" onClick={fetchEmails} title="Làm mới"><RefreshCw size={18} /></button>
                                
                                <div className="ml-auto flex items-center gap-2 text-xs text-[#5f6368]">
                                    <span className="mr-2">1-{emails.length} trong {emails.length}</span>
                                    <div className="flex gap-1">
                                        <button className="p-1.5 hover:bg-[#f1f3f4] rounded-full transition-all opacity-50"><ChevronLeft size={18} /></button>
                                        <button className="p-1.5 hover:bg-[#f1f3f4] rounded-full transition-all opacity-50"><ChevronRight size={18} /></button>
                                    </div>
                                </div>
                            </div>

                            {/* Email Rows */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                                {isFetchingEmails ? (
                                    <div className="p-0 space-y-0">
                                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(i => (
                                            <div key={i} className="h-12 border-b border-[#f1f3f4] bg-white animate-pulse" />
                                        ))}
                                    </div>
                                ) : emails.length > 0 ? (
                                    emails.map((email) => (
                                        <div 
                                            key={email.id}
                                            onClick={() => setSelectedEmail(email)}
                                            className={`flex items-center px-4 py-2 border-b border-[#f1f3f4] transition-all cursor-pointer group relative hover:shadow-inner bg-white hover:bg-[#f2f6fc]`}
                                        >
                                            <div className="flex items-center gap-4 shrink-0 mr-4">
                                                <div className="w-4 h-4 border-2 border-slate-300 rounded-sm group-hover:border-slate-500" />
                                                <Star size={18} className="text-slate-300 hover:text-yellow-400 transition-colors" />
                                            </div>
                                            
                                            <div className={`w-64 text-sm truncate shrink-0 mr-4 ${email.isUnread ? 'font-bold text-[#1f1f1f]' : 'text-[#444746]'}`}>
                                                {email.fromName || email.from.split('<')[0].trim()}
                                            </div>

                                            <div className="flex-1 min-w-0 flex items-center gap-2 text-sm overflow-hidden pr-4">
                                                <span className={`${email.isUnread ? 'font-bold text-[#1f1f1f]' : 'text-[#444746]'} truncate`}>{email.subject}</span>
                                                <span className="text-slate-500 truncate">- {email.snippet}</span>
                                            </div>

                                            <div className={`ml-auto shrink-0 text-xs ${email.isUnread ? 'font-bold text-primary' : 'text-slate-500 font-medium'}`}>
                                                {email.date.split(' ').slice(0, 3).join(' ')}
                                            </div>

                                            {/* Action bar on hover */}
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center bg-[#f2f6fc] px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity gap-2 shadow-sm border border-slate-100">
                                                <button className="p-2 hover:bg-white rounded-full transition-all text-[#444746]"><Archive size={16} /></button>
                                                <button className="p-2 hover:bg-white rounded-full transition-all text-[#444746]"><Trash2 size={16} /></button>
                                                <button className="p-2 hover:bg-white rounded-full transition-all text-[#444746]"><MailIcon size={16} /></button>
                                                <button className="p-2 hover:bg-white rounded-full transition-all text-[#444746]"><Clock size={16} /></button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                        <MailIcon className="w-20 h-20 mb-4 opacity-10" />
                                        <p className="text-sm font-bold uppercase tracking-widest text-slate-300">Hộp thư đang trống</p>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        /* Detail View - Full Width */
                        <div className="flex-1 flex flex-col bg-white overflow-hidden h-full">
                            {/* Detail Toolbar */}
                            <div className="h-12 flex items-center px-4 border-b border-[#f1f3f4] shrink-0 gap-4 text-[#5f6368] bg-white sticky top-0 z-20">
                                <button 
                                    onClick={() => setSelectedEmail(null)}
                                    className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all text-[#444746]"
                                    title="Quay lại danh sách"
                                >
                                    <ArrowLeft size={20} />
                                </button>
                                <div className="w-[1px] h-6 bg-[#e1e3e1]" />
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Lưu trữ"><Archive size={18} /></button>
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Báo cáo vi phạm"><AlertCircle size={18} /></button>
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Xóa"><Trash2 size={18} /></button>
                                <div className="w-[1px] h-6 bg-[#e1e3e1]" />
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Đánh dấu chưa đọc"><MailIcon size={18} /></button>
                                <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all" title="Tạm ẩn"><Clock size={18} /></button>
                                
                                <div className="ml-auto flex items-center gap-2">
                                    <button 
                                        onClick={handleSyncToCandidate} 
                                        className="flex items-center gap-2 px-3 py-1.5 hover:bg-primary/5 text-primary rounded-lg transition-all font-bold text-xs"
                                        title="Lưu email này vào hồ sơ ứng viên"
                                    >
                                        <Layers size={18} />
                                        <span>ĐỒNG BỘ CANDIDATE</span>
                                    </button>
                                    <button className="p-2 hover:bg-[#f1f3f4] rounded-full transition-all"><MoreVertical size={18} /></button>
                                </div>
                            </div>

                            {/* Detail Content */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 bg-white">
                                {isFetchingFullEmail ? (
                                    <div className="max-w-4xl mx-auto space-y-6">
                                        <div className="h-10 bg-[#f1f3f4] rounded w-3/4 animate-pulse" />
                                        <div className="flex gap-4">
                                            <div className="w-12 h-12 bg-[#f1f3f4] rounded-full animate-pulse" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-[#f1f3f4] rounded w-1/4 animate-pulse" />
                                                <div className="h-4 bg-[#f1f3f4] rounded w-1/2 animate-pulse" />
                                            </div>
                                        </div>
                                        <div className="space-y-4 pt-4">
                                            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-4 bg-slate-50 rounded animate-pulse" />)}
                                        </div>
                                    </div>
                                ) : fullEmail ? (
                                    <div className="max-w-4xl mx-auto">
                                        {/* AI Smart Decision Support */}
                                        {matchedCandidate && !isPromptDismissed && (matchedCandidate.ai_ranking_score > 80 || (matchedCandidate.ai_ranking_score > 0 && matchedCandidate.ai_ranking_score < 40)) && (
                                            <div className={`mb-10 p-6 rounded-[2rem] border animate-in slide-in-from-top-4 duration-500 shadow-xl ${
                                                matchedCandidate.ai_ranking_score > 80 
                                                ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100 shadow-blue-100/30' 
                                                : 'bg-gradient-to-br from-rose-50 to-orange-50 border-rose-100 shadow-rose-100/30'
                                            }`}>
                                                <div className="flex items-start justify-between gap-6">
                                                    <div className="flex items-start gap-5">
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shrink-0 ${
                                                            matchedCandidate.ai_ranking_score > 80 ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-rose-600 text-white shadow-rose-200'
                                                        }`}>
                                                            {matchedCandidate.ai_ranking_score > 80 ? <Sparkles className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                                <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase">
                                                                    {matchedCandidate.ai_ranking_score > 80 
                                                                        ? `GỢI Ý TỪ AI: ỨNG VIÊN TIỀM NĂNG (${matchedCandidate.ai_ranking_score}%)` 
                                                                        : `CẢNH BÁO AI: ĐỘ PHÙ HỢP THẤP (${matchedCandidate.ai_ranking_score}%)`
                                                                    }
                                                                </h4>
                                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest ${
                                                                    matchedCandidate.ai_ranking_score > 80 ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                                                                }`}>
                                                                    Copilot Mode
                                                                </span>
                                                            </div>
                                                            <p className="text-xs font-bold text-slate-500 leading-relaxed">
                                                                {matchedCandidate.ai_ranking_score > 80 
                                                                    ? "AI nhận thấy ứng viên này có kỹ năng vượt trội so với yêu cầu công việc. Chuyển sang vòng phỏng vấn ngay?" 
                                                                    : "Hệ thống nhận thấy mức độ phù hợp của ứng viên dưới 40% yêu cầu. Bạn có muốn từ chối hồ sơ này không?"
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <button 
                                                            onClick={() => handleMoveCandidate(
                                                                matchedCandidate.id, 
                                                                matchedCandidate.ai_ranking_score > 80 ? 'Interview' : 'Rejected'
                                                            )}
                                                            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all active:scale-95 flex items-center gap-2 shadow-lg ${
                                                                matchedCandidate.ai_ranking_score > 80 
                                                                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100' 
                                                                : 'bg-rose-600 text-white hover:bg-rose-700 shadow-rose-100'
                                                            }`}
                                                        >
                                                            <Check className="w-4 h-4" /> 
                                                            {matchedCandidate.ai_ranking_score > 80 ? 'Đồng ý chuyển' : 'Từ chối ngay'}
                                                        </button>
                                                        <button 
                                                            onClick={() => setIsPromptDismissed(true)}
                                                            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-400 text-xs font-black rounded-xl hover:bg-slate-50 hover:text-slate-600 transition-all active:scale-95"
                                                        >
                                                            Bỏ qua
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between mb-8">
                                            <h2 className="text-2xl font-normal text-[#1f1f1f]">{fullEmail.subject}</h2>
                                        </div>
                                        
                                        <div className="flex items-start gap-4 mb-8">
                                            <div className="w-10 h-10 rounded-full bg-[#f1f3f4] flex items-center justify-center text-[#444746] font-bold text-lg shrink-0 overflow-hidden ring-1 ring-slate-100 shadow-sm">
                                                {fullEmail.fromName?.charAt(0) || fullEmail.from.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-baseline justify-between mb-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-[#1f1f1f] truncate max-w-md">{fullEmail.fromName || fullEmail.from.split('<')[0]}</span>
                                                        <span className="text-xs text-slate-500">&lt;{fullEmail.from}&gt;</span>
                                                    </div>
                                                    <div className="flex items-center gap-4 text-xs text-[#5f6368]">
                                                        <span>{fullEmail.date}</span>
                                                        <Star size={18} className="text-slate-300 cursor-pointer hover:text-yellow-400" />
                                                        <button className="p-1.5 hover:bg-[#f1f3f4] rounded-full"><CornerUpLeft size={18} /></button>
                                                        <button className="p-1.5 hover:bg-[#f1f3f4] rounded-full"><MoreVertical size={18} /></button>
                                                    </div>
                                                </div>
                                                <div className="text-xs text-slate-500 flex items-center gap-1 group cursor-pointer w-fit pr-2">
                                                    đến tôi <ChevronDown size={12} className="group-hover:text-primary transition-colors" />
                                                </div>
                                                
                                                {matchedCandidate && (
                                                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 bg-[#f2f6fc] border border-primary/20 rounded-xl text-primary text-[11px] font-black uppercase tracking-wider shadow-sm">
                                                        <User size={12} />
                                                        HỒ SƠ: {matchedCandidate.full_name}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Email Body */}
                                        <div 
                                            className="bg-white rounded-2xl text-[#1f1f1f] leading-[1.6] text-[0.95rem] font-sans min-h-[400px]"
                                            dangerouslySetInnerHTML={{ __html: fullEmail.body || fullEmail.snippet }}
                                        />

                                        {/* Quick Actions Footer */}
                                        <div className="mt-16 flex gap-3 pb-20 pt-10 border-t border-[#f1f3f4]">
                                            <button 
                                                onClick={handleReply}
                                                className="flex items-center gap-2 px-8 py-2.5 border border-[#e1e3e1] rounded-full text-sm font-semibold text-[#444746] hover:bg-[#f6f8fc] hover:border-slate-300 transition-all shadow-sm"
                                            >
                                                <CornerUpLeft size={18} />
                                                Trả lời
                                            </button>
                                            <button 
                                                onClick={handleForward}
                                                className="flex items-center gap-2 px-8 py-2.5 border border-[#e1e3e1] rounded-full text-sm font-semibold text-[#444746] hover:bg-[#f6f8fc] hover:border-slate-300 transition-all shadow-sm"
                                            >
                                                <CornerUpRight size={18} />
                                                Chuyển tiếp
                                            </button>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Modals */}
            {isComposeOpen && (
                <EmailComposeModal 
                    onClose={() => setIsComposeOpen(false)}
                    onSuccess={() => {
                        fetchEmails();
                        setIsComposeOpen(false);
                    }}
                    initialData={composeData}
                />
            )}

            {isLabelModalOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#1f1f1f]/40 backdrop-blur-sm" onClick={() => setIsLabelModalOpen(false)}></div>
                    <div className="relative bg-white w-96 rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200 border border-slate-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <Plus size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-[#1f1f1f]">Tạo nhãn mới</h3>
                        </div>
                        
                        <p className="text-sm text-slate-500 mb-4 font-medium">Vui lòng nhập tên cho nhãn mới của bạn. Nhãn này sẽ xuất hiện trên Gmail của bạn.</p>
                        
                        <input 
                            type="text"
                            value={newLabelName}
                            onChange={e => setNewLabelName(e.target.value)}
                            placeholder="VD: Tuyển dụng"
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl p-3.5 text-sm font-bold text-[#1f1f1f] outline-none focus:ring-4 focus:ring-primary/10 mb-8 transition-all"
                            autoFocus
                        />

                        <div className="flex gap-4">
                            <button 
                                onClick={() => setIsLabelModalOpen(false)}
                                className="flex-1 py-3 text-[#5f6368] font-bold hover:bg-[#f8fafc] rounded-xl transition-all border border-transparent hover:border-slate-200"
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                onClick={handleCreateLabel}
                                disabled={isCreatingLabel || !newLabelName.trim()}
                                className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                            >
                                {isCreatingLabel ? 'Đang tạo...' : 'Tạo ngay'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

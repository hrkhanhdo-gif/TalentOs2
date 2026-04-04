'use client';

import React, { useState, useEffect } from 'react';
import { chatApi } from '@/lib/database';
import { SocialConversation } from '@/lib/types';
import ChatList from '@/components/inbox/ChatList';
import ChatWindow from '@/components/inbox/ChatWindow';
import { 
    Search, 
    Filter, 
    Globe, 
    Facebook, 
    MessageCircle, 
    Inbox as InboxIcon,
    RefreshCcw,
    Settings,
    MoreVertical
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function InboxPage() {
    const [conversations, setConversations] = useState<SocialConversation[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadConversations();
    }, [activeTab]);

    async function loadConversations() {
        try {
            setIsLoading(true);
            const data = await chatApi.getConversations(activeTab);
            setConversations(data);
            if (data.length > 0 && !selectedId) {
                setSelectedId(data[0].id);
            }
        } catch (error) {
            console.error("Lỗi tải hội thoại:", error);
            toast.error("Không thể tải danh sách hội thoại");
        } finally {
            setIsLoading(false);
        }
    }

    const filteredConversations = conversations.filter(c => 
        c.customer_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedConvo = conversations.find(c => c.id === selectedId);

    const SourceTab = ({ label, value, icon: Icon }: any) => (
        <button
            onClick={() => setActiveTab(value)}
            className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all relative ${activeTab === value ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <Icon size={18} />
            <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
            {activeTab === value && (
                <div className="absolute bottom-0 left-4 right-4 h-1 bg-primary rounded-t-full"></div>
            )}
        </button>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Inbox Sidebar (Source Select & List) */}
            <div className="w-[400px] flex flex-col bg-white border-r border-slate-200">
                <div className="p-8 pb-4 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg shadow-slate-200">
                                <InboxIcon size={20} />
                            </div>
                            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">TalentChat</h1>
                        </div>
                        <div className="flex items-center gap-1">
                            <button onClick={loadConversations} className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><RefreshCcw size={16} /></button>
                            <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><Settings size={16} /></button>
                        </div>
                    </div>

                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm hội thoại..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* Source Tabs */}
                <div className="flex border-b border-slate-50 px-4">
                    <SourceTab label="Tất cả" value="All" icon={InboxIcon} />
                    <SourceTab label="Careers" value="Career" icon={Globe} />
                    <SourceTab label="Facebook" value="Facebook" icon={Facebook} />
                    <SourceTab label="Zalo" value="Zalo" icon={MessageCircle} />
                </div>

                <ChatList 
                    conversations={filteredConversations}
                    selectedId={selectedId || undefined}
                    onSelect={(id) => setSelectedId(id)}
                />
            </div>

            {/* Chat Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {selectedConvo ? (
                    <div className="flex h-full">
                        <ChatWindow conversation={selectedConvo} />
                        
                        {/* Right Sidebar (Customer Info) */}
                        <div className="w-[300px] bg-white border-l border-slate-100 flex flex-col">
                            <div className="p-8 text-center space-y-4 border-b border-slate-50">
                                <div className="w-24 h-24 bg-slate-50 rounded-3xl mx-auto flex items-center justify-center overflow-hidden border border-slate-100 shadow-sm">
                                    {selectedConvo.customer_avatar ? (
                                        <img src={selectedConvo.customer_avatar} alt={selectedConvo.customer_name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-3xl font-black text-slate-300">{selectedConvo.customer_name.charAt(0)}</span>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-base font-black text-slate-900 uppercase tracking-tight">{selectedConvo.customer_name}</h2>
                                    <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${selectedConvo.source === 'Career' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                                        Nguồn: {selectedConvo.source}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Thông tin định danh</h4>
                                    <div className="space-y-4">
                                        <InfoRow label="ID Ngoại" value={selectedConvo.external_id || 'Chưa định danh'} />
                                        <InfoRow label="Lần cuối" value={selectedConvo.last_message_at ? new Date(selectedConvo.last_message_at).toLocaleDateString('vi-VN') : '-'} />
                                        <InfoRow label="Trạng thái" value={selectedConvo.status} />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tags hội thoại</h4>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 bg-sky-50 text-sky-600 rounded-lg text-[10px] font-black uppercase">Ứng viên mới</span>
                                        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase">Cần phản hồi</span>
                                        <button className="px-3 py-1 border border-dashed border-slate-300 rounded-lg text-[10px] font-black text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-all">+ Add Tag</button>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-slate-50">
                                    <button className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-200 hover:bg-indigo-600 transition-all">Tạo Ticket Ứng viên</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 space-y-6">
                        <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl shadow-slate-200 flex items-center justify-center text-slate-200">
                            <InboxIcon size={40} />
                        </div>
                        <div className="text-center space-y-2">
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Chào mừng đến với TalentChat</h2>
                            <p className="text-sm text-slate-400 font-bold">Vui lòng chọn một cuộc hội thoại để bắt đầu phản hồi</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function InfoRow({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400">{label}:</span>
            <span className="font-black text-slate-800 uppercase tracking-tight">{value}</span>
        </div>
    );
}

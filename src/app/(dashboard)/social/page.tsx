'use client';

import React, { useState, useEffect } from 'react';
import { chatApi, socialApi } from '@/lib/database';
import { SocialPost, SocialConversation } from '@/lib/types';
import PostComposer from '@/components/social/PostComposer';
import ChatList from '@/components/inbox/ChatList';
import ChatWindow from '@/components/inbox/ChatWindow';
import { 
    Send, 
    Calendar, 
    BarChart3, 
    Plus, 
    Facebook, 
    Linkedin, 
    MoreHorizontal,
    Clock,
    CheckCircle,
    FileText,
    Search,
    Filter,
    Image as ImageIcon,
    MessageSquare,
    Globe,
    Inbox as InboxIcon,
    RefreshCw,
    Settings,
    MoreVertical,
    MessageCircle,
    User,
    X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAppContext } from '@/context/AppContext';
import { NewsTab } from '@/components/social/NewsTab';
import FeatureGate from '@/components/common/FeatureGate';

export default function SocialPage() {
    const { t, language } = useAppContext();
    const [activeTab, setActiveTab] = useState<'Posts' | 'Inbox' | 'Culture'>('Posts');
    
    // Posts State
    const [posts, setPosts] = useState<SocialPost[]>([]);
    const [isComposerOpen, setIsComposerOpen] = useState(false);
    const [isLoadingPosts, setIsLoadingPosts] = useState(true);

    // Inbox State
    const [conversations, setConversations] = useState<SocialConversation[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [inboxFilter, setInboxFilter] = useState('All');
    const [inboxSearch, setInboxSearch] = useState('');
    const [isLoadingInbox, setIsLoadingInbox] = useState(true);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [socialAccounts, setSocialAccounts] = useState<any[]>([]);

    useEffect(() => {
        if (activeTab === 'Posts') {
            loadPosts();
        } else {
            loadConversations();
            loadAccounts();
        }
    }, [activeTab, inboxFilter]);

    async function loadAccounts() {
        try {
            const data = await socialApi.getAccounts();
            setSocialAccounts(data);
        } catch (error) {
            console.error("Lỗi tải tài khoản social:", error);
        }
    }

    async function loadPosts() {
        try {
            setIsLoadingPosts(true);
            const data = await socialApi.getPosts();
            // Lọc bỏ bài đăng Draft theo yêu cầu của người dùng
            setPosts(data.filter(p => p.status !== 'Draft'));
        } catch (error) {
            console.error("Lỗi tải bài đăng:", error);
            toast.error("Không thể tải danh sách bài đăng");
        } finally {
            setIsLoadingPosts(false);
        }
    }

    async function loadConversations() {
        try {
            setIsLoadingInbox(true);
            const data = await socialApi.getConversations(inboxFilter === 'All' ? undefined : inboxFilter);
            setConversations(data);
            if (data.length > 0 && !selectedId) {
                setSelectedId(data[0].id);
            }
        } catch (error) {
            console.error("Lỗi tải hội thoại:", error);
            toast.error("Không thể tải danh sách hội thoại");
        } finally {
            setIsLoadingInbox(false);
        }
    }

    const filteredConversations = conversations.filter(c => 
        c.participant_name?.toLowerCase().includes(inboxSearch.toLowerCase())
    );

    const selectedConvo = conversations.find(c => c.id === selectedId);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Published': return 'bg-primary/10 text-primary border-primary/20';
            case 'Scheduled': return 'bg-amber-50 text-amber-600 border-amber-100';
            default: return 'bg-slate-50 text-slate-500 border-slate-100';
        }
    };

    const SourceTab = ({ label, value, icon: Icon }: any) => (
        <button
            onClick={() => setInboxFilter(value)}
            className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all relative ${inboxFilter === value ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <Icon size={18} />
            <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
            {inboxFilter === value && (
                <div className="absolute bottom-0 left-4 right-4 h-1 bg-primary rounded-t-full"></div>
            )}
        </button>
    );

    return (
        <FeatureGate featureKey="social_recruiting">
            <div className="bg-slate-50  min-h-screen flex flex-col transition-colors">
                {/* Main Header / Navigation */}
                <div className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40">
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl">
                                <Send size={20} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900  uppercase tracking-tight">Talent Social</h1>
                                <p className="text-[10px] text-slate-400  font-bold uppercase tracking-[0.2em]">{t('talent_social_desc') || 'Quản lý bài đăng & Phản hồi ứng viên'}</p>
                            </div>
                        </div>

                        <div className="flex bg-slate-100  p-1.5 rounded-2xl">
                            <button 
                                onClick={() => setActiveTab('Posts')}
                                className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'Posts' ? 'bg-white  text-primary shadow-sm' : 'text-slate-400  hover:text-slate-600'}`}
                            >
                                <Calendar size={14} /> {t('campaigns')}
                            </button>
                            <button 
                                onClick={() => setActiveTab('Inbox')}
                                className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'Inbox' ? 'bg-white  text-primary shadow-sm' : 'text-slate-400  hover:text-slate-600'}`}
                            >
                                <MessageSquare size={14} /> {t('inbox')}
                            </button>
                            <button 
                                onClick={() => setActiveTab('Culture')}
                                className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'Culture' ? 'bg-white  text-primary shadow-sm' : 'text-slate-400  hover:text-slate-600'}`}
                            >
                                <Globe size={14} /> Văn hóa & Tin tức
                            </button>
                        </div>
                    </div>

                    {activeTab === 'Posts' && (
                        <div className="flex justify-between items-end">
                            <div className="grid grid-cols-4 gap-6 flex-1 max-w-5xl">
                                <StatCard label={t('total_posts')} value={posts.length} sub={t('active')} color="bg-white  border-slate-100  text-slate-900 " />
                                <StatCard label={t('published')} value={posts.filter(p => p.status === 'Published').length} sub={t('reach')} color="bg-primary/10 border-primary/20 text-primary" />
                                <StatCard label={t('scheduled')} value={posts.filter(p => p.status === 'Scheduled').length} sub={t('next')} color="bg-slate-900  text-white border-slate-800  shadow-glow" />
                                <StatCard label={t('engagement_rate')} value="0%" sub="-- %" color="bg-indigo-50  border-indigo-100  text-indigo-600" />
                            </div>
                            <button 
                                onClick={() => setIsComposerOpen(true)}
                                className="ml-8 px-8 py-4 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2"
                            >
                                <Plus size={16} /> {t('create_new_post')}
                            </button>
                        </div>
                    )}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden">
                    {activeTab === 'Posts' ? (
                        <div className="p-10 space-y-8 h-full overflow-y-auto">
                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
                                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                                    <div className="flex gap-4">
                                        <button className="px-6 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-100">{t('all_posts')}</button>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                                            <input type="text" placeholder={t('search_posts')} className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-slate-500/5 focus:bg-white transition-all w-64" />
                                        </div>
                                        <button className="p-2.5 bg-slate-50 rounded-xl text-slate-400"><Filter size={16} /></button>
                                    </div>
                                </div>

                                {isLoadingPosts ? (
                                    <div className="p-40 text-center opacity-20">
                                        <RefreshCw size={48} className="mx-auto mb-4 animate-spin" />
                                        <p className="text-sm font-black uppercase tracking-widest">{t('loading_data')}</p>
                                    </div>
                                ) : posts.length === 0 ? (
                                    <div className="p-40 text-center space-y-6">
                                        <div className="w-20 h-20 bg-slate-50 rounded-full mx-auto flex items-center justify-center text-slate-200">
                                            <FileText size={40} />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-base font-black text-slate-900 uppercase tracking-tight">{t('no_posts_title')}</p>
                                            <p className="text-xs text-slate-400 font-bold max-w-xs mx-auto">{t('no_posts_desc')}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-50">
                                        {posts.map((post) => (
                                            <div key={post.id} className="p-8 flex items-start justify-between hover:bg-slate-50/50 transition-all group">
                                                <div className="flex gap-8 flex-1">
                                                    <div className="w-20 h-20 bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shrink-0">
                                                        {post.media_urls?.[0] ? (
                                                            <img src={post.media_urls[0]} alt="Media" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                <ImageIcon size={24} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="space-y-3 min-w-0 flex-1">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex -space-x-1.5">
                                                                {post.platforms.map(plat => (
                                                                    <div key={plat} className="p-1 bg-white rounded-full shadow-sm border border-slate-50">
                                                                        {plat === 'Facebook' ? <Facebook size={12} className="text-primary" /> : <Linkedin size={12} className="text-sky-700" />}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            <span className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(post.status)}`}>
                                                                {post.status === 'Published' ? t('published_status') : post.status === 'Scheduled' ? t('scheduled_status') : t('draft_status')}
                                                            </span>
                                                            <span className="text-[10px] text-slate-400 font-bold">• {new Date(post.created_at).toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-GB')}</span>
                                                        </div>
                                                        <p className="text-sm font-bold text-slate-700 line-clamp-2 max-w-3xl leading-relaxed">
                                                            {post.content}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-primary hover:text-primary transition-all shadow-sm">{t('edit')}</button>
                                                    <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm"><MoreHorizontal size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : activeTab === 'Inbox' ? (
                        <div className="flex h-[calc(100vh-140px)] bg-white overflow-hidden">
                            {/* Inbox Sidebar (Source Select & List) */}
                            <div className="w-[350px] flex flex-col border-r border-slate-100">
                                <div className="p-6 pb-2 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Kênh hội thoại</h3>
                                        <button 
                                            onClick={() => setIsSettingsOpen(true)}
                                            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-all"
                                            title="Thiết lập kênh"
                                        >
                                            <Settings size={16} />
                                        </button>
                                    </div>
                                    <div className="relative group">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                        <input 
                                            type="text" 
                                            placeholder="Tìm hội thoại..."
                                            value={inboxSearch}
                                            onChange={(e) => setInboxSearch(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all"
                                        />
                                    </div>
                                    <div className="flex border-b border-slate-50">
                                        <SourceTab label={t('all')} value="All" icon={InboxIcon} />
                                        <SourceTab label="Fb" value="Facebook" icon={Facebook} />
                                        <SourceTab label="Zalo" value="Zalo" icon={MessageCircle} />
                                    </div>
                                    {conversations.length === 0 && !isLoadingInbox && (
                                        <button 
                                            onClick={() => setIsSettingsOpen(true)}
                                            className="w-full py-3 mt-4 border-2 border-dashed border-slate-200 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={14} /> Kết nối Fanpage đầu tiên
                                        </button>
                                    )}
                                </div>

                                <div className="flex-1 overflow-y-auto">
                                    {isLoadingInbox ? (
                                        <div className="p-20 text-center opacity-20">
                                             <RefreshCw size={32} className="mx-auto mb-2 animate-spin" />
                                        </div>
                                    ) : (
                                        <ChatList 
                                            conversations={filteredConversations}
                                            selectedId={selectedId || undefined}
                                            onSelect={(id) => setSelectedId(id)}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Chat Window */}
                            <div className="flex-1 flex flex-col bg-slate-50/50">
                                {selectedConvo ? (
                                    <ChatWindow conversation={selectedConvo} />
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                                        <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-slate-200">
                                            <MessageSquare size={32} />
                                        </div>
                                        <div className="text-center">
                                            <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">{t('talent_chat_title')}</h3>
                                            <p className="text-xs text-slate-400 font-bold">{t('select_convo_desc')}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Customer Sidebar */}
                            {selectedConvo && (
                                <div className="w-[300px] border-l border-slate-100 bg-white p-6 space-y-8 overflow-y-auto">
                                    <div className="text-center space-y-3">
                                        <div className="w-20 h-20 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center overflow-hidden border border-slate-100">
                                            {selectedConvo.participant_avatar ? (
                                                <img src={selectedConvo.participant_avatar} alt={selectedConvo.participant_name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-2xl font-black text-slate-300">{selectedConvo.participant_name?.charAt(0) || '?'}</span>
                                            )}
                                        </div>
                                        <div>
                                            <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">{selectedConvo.participant_name}</h2>
                                            <span className="text-[10px] text-primary font-black uppercase tracking-widest">{selectedConvo.platform} Channel</span>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                                             <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('status')}</h4>
                                             <div className="flex items-center gap-2">
                                                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                                  <span className="text-[10px] font-bold text-slate-700">{t('status_active')}</span>
                                             </div>
                                        </div>
                                        <div className="space-y-2">
                                             <button className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-200 hover:opacity-90 transition-all">{t('done_candidate')}</button>
                                             <button className="w-full py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">{t('view_profile')}</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-10 h-full overflow-y-auto">
                            <NewsTab />
                        </div>
                    )}
                </div>

                <PostComposer 
                    isOpen={isComposerOpen}
                    onClose={() => setIsComposerOpen(false)}
                    onSuccess={loadPosts}
                />

                {/* Social Settings Modal */}
                {isSettingsOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                                        <Settings size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Thiết lập kết nối</h2>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Quản lý Facebook Fanpage & các kênh Social</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsSettingsOpen(false)}
                                    className="p-3 hover:bg-slate-50 rounded-2xl text-slate-300 hover:text-slate-900 transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-10 space-y-8">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tài khoản Facebook</h3>
                                        <button className="px-6 py-2 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2">
                                            <Facebook size={14} /> {t('add_account') || 'Kết nối tài khoản'}
                                        </button>
                                    </div>
                                    
                                    {socialAccounts.length === 0 ? (
                                        <div className="p-12 border-2 border-dashed border-slate-100 rounded-[2rem] text-center space-y-4">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full mx-auto flex items-center justify-center text-slate-200">
                                                <Facebook size={32} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Chưa có Fanpage nào được kết nối</p>
                                                <p className="text-[10px] text-slate-400 font-bold max-w-[250px] mx-auto uppercase tracking-widest leading-relaxed mt-2">
                                                    Kết nối Fanpage để bắt đầu quản lý tin nhắn và bài đăng ngay trên TalentOS.
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {socialAccounts.map(acc => (
                                                <div key={acc.id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between group hover:bg-slate-100 transition-all">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-slate-100 shadow-sm">
                                                            {acc.avatar_url ? <img src={acc.avatar_url} alt="" className="w-full h-full object-cover" /> : <Facebook className="text-primary" />}
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{acc.name}</p>
                                                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ID: {acc.external_id}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                        <button className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"><X size={14} /></button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 bg-slate-50 rounded-[2rem] flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm shrink-0">
                                        <Globe size={20} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-black text-slate-900 uppercase tracking-tight">Cấu hình Webhook</p>
                                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                                            URL Webhook của bạn: <span className="text-primary select-all">https://your-domain.com/api/social/facebook/webhook</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-end">
                                <button 
                                    onClick={() => setIsSettingsOpen(false)}
                                    className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                                >
                                    Hoàn tất
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </FeatureGate>
    );
}

function StatCard({ label, value, sub, color }: any) {
    return (
        <div className={`p-6 rounded-3xl border ${color} shadow-sm space-y-1`}>
            <p className="text-[9px] font-black uppercase tracking-[0.15em] opacity-60">{label}</p>
            <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black tracking-tighter">{value}</span>
            </div>
            <p className="text-[9px] font-bold opacity-60 italic">{sub}</p>
        </div>
    );
}

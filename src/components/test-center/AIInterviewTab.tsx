'use client';

import React, { useState, useEffect } from 'react';
import { testApi } from '@/lib/database';
import { TestAttempt, TestTemplate } from '@/lib/types';
import { 
    Plus, 
    Search, 
    Calendar, 
    User, 
    FileText, 
    Sparkles, 
    Clock, 
    ExternalLink, 
    Trash2,
    CheckCircle2,
    AlertCircle,
    Copy,
    Video,
    Mic,
    ArrowRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import AIInterviewConfigModal from './AIInterviewConfigModal';
import Link from 'next/link';

export default function AIInterviewTab() {
    const [interviews, setInterviews] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadInterviews();
    }, []);

    const loadInterviews = async () => {
        try {
            setIsLoading(true);
            const data = await testApi.getAIInterviews();
            setInterviews(data);
        } catch (error) {
            console.error("Error loading AI interviews:", error);
            toast.error("Không thể tải danh sách phỏng vấn AI");
        } finally {
            setIsLoading(false);
        }
    };

    const filteredInterviews = interviews.filter(i => 
        i.candidate?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.template?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Completed':
                return <span className="px-4 py-1.5 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><CheckCircle2 size={12}/> ĐÃ HOÀN THÀNH</span>;
            case 'Scheduled':
                return <span className="px-4 py-1.5 bg-blue-100 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Calendar size={12}/> ĐÃ HẸN LỊCH</span>;
            case 'In Progress':
                return <span className="px-4 py-1.5 bg-amber-100 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 animate-pulse"><Clock size={12}/> ĐANG DIỄN RA</span>;
            default:
                return <span className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">{status}</span>;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm ứng viên hoặc bộ đề..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
                    />
                </div>
                <button 
                    onClick={() => setShowConfigModal(true)}
                    className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-3xl font-black text-sm hover:opacity-90 transition-all shadow-xl shadow-primary/20 uppercase tracking-widest active:scale-[0.98]"
                >
                    <Plus size={20} /> HẸN LỊCH PHỎNG VẤN AI
                </button>
            </div>

            {/* Content Area */}
            {isLoading ? (
                <div className="py-20 flex justify-center">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : filteredInterviews.length === 0 ? (
                <div className="text-center py-20 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Sparkles size={32} className="text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Chưa có lịch phỏng vấn AI nào. Hãy tạo lịch mới!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {filteredInterviews.map((interview) => (
                        <div key={interview.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/40 transition-all group relative overflow-hidden flex flex-col">
                            {/* Visual effect */}
                            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -mr-20 -mt-20 transition-all group-hover:scale-150"></div>
                            
                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div className="flex items-center gap-5">
                                    <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center border border-slate-100 shadow-inner group-hover:bg-primary/10 transition-colors">
                                        <User className="text-primary" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors">{interview.candidate?.name || 'Ứng viên chưa rõ'}</h3>
                                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                            <FileText size={12} /> {interview.template?.name || 'Phỏng vấn tự do'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-3">
                                    {getStatusBadge(interview.status)}
                                    <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                        ID: {interview.id.substring(0, 8)}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5 mb-10">
                                <div className="bg-slate-50/50 px-6 py-5 rounded-[2rem] border border-slate-50 relative group/info hover:bg-white hover:border-slate-100 transition-all">
                                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <Calendar size={12} className="text-primary" /> THỜI GIAN HẸN
                                    </div>
                                    <div className="text-sm font-black text-slate-700">
                                        {interview.scheduled_at ? format(new Date(interview.scheduled_at), "HH:mm, dd/MM/yyyy", { locale: vi }) : 'Chưa đặt lịch'}
                                    </div>
                                </div>
                                <div className="bg-slate-50/50 px-6 py-5 rounded-[2rem] border border-slate-50 relative group/info hover:bg-white hover:border-slate-100 transition-all">
                                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <Clock size={12} className="text-primary" /> TRẠNG THÁI
                                    </div>
                                    <div className="text-sm font-black text-slate-700">
                                        {interview.status === 'Completed' ? `${interview.score}% - Pass` : 'Đang chờ'}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 mt-auto">
                                <button 
                                    onClick={() => {
                                        const url = `${window.location.origin}/ai-interview/entry?token=${interview.invite_token}`;
                                        navigator.clipboard.writeText(url);
                                        toast.success("Đã sao chép link phỏng vấn");
                                    }}
                                    className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] hover:bg-slate-800 transition-all uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95"
                                >
                                    <Copy size={14} /> SAO CHÉP LINK MỜI
                                </button>
                                <Link 
                                    href={`/test-center/ai-result/${interview.id}`}
                                    className={`px-4 py-4 border rounded-2xl transition-all shadow-sm active:scale-95 flex items-center gap-2 font-black text-[10px] uppercase tracking-widest ${interview.status === 'Completed' ? 'bg-primary/5 border-primary/20 text-primary hover:bg-primary/10' : 'bg-slate-50 border-slate-100 text-slate-200 pointer-events-none'}`}
                                >
                                    <ExternalLink size={14} /> XEM CHI TIẾT
                                </Link>
                                <button 
                                    className="p-4 bg-white border border-slate-100 text-slate-400 rounded-2xl hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all shadow-sm active:scale-90"
                                    title="Xóa phiên phỏng vấn"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            {/* Decor: Floating Icons */}
                            <div className="absolute bottom-4 right-8 flex gap-2 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                                <Video size={48} />
                                <Mic size={48} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            {showConfigModal && (
                <AIInterviewConfigModal 
                    onClose={() => setShowConfigModal(false)}
                    onSuccess={() => {
                        setShowConfigModal(false);
                        loadInterviews();
                    }}
                />
            )}
        </div>
    );
}

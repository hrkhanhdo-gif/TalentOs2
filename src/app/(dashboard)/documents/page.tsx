'use client';

import React, { useState, useEffect } from 'react';
import { 
    FileText, Plus, Search, Filter, 
    Download, Trash2, ExternalLink, 
    MoreVertical, Loader2, Sparkles,
    Files, Clock, Star, Share2
} from 'lucide-react';
import { listTalentDocs, createBlankDoc } from '@/app/actions/docs';
import { toast } from 'react-hot-toast';
import { useAppContext } from '@/context/AppContext';
import { CreateDocModal } from '@/components/documents/CreateDocModal';
import { DocumentEditorModal } from '@/components/documents/DocumentEditorModal';

export default function DocumentHubPage() {
    const { t } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [docs, setDocs] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Editor state
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<{ id: string, name: string, url: string } | null>(null);

    useEffect(() => {
        loadDocs();
    }, []);

    const loadDocs = async () => {
        setIsLoading(true);
        try {
            const result = await listTalentDocs();
            if (result.success) {
                setDocs(result.files || []);
            } else {
                toast.error(result.message || "Không thể tải danh sách tài liệu.");
            }
        } catch (error) {
            console.error("Load Docs Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateBlank = async (title: string) => {
        setIsCreating(true);
        try {
            const result = await createBlankDoc(title);
            if (result.success) {
                toast.success("Đã tạo văn bản mới thành công!");
                setIsModalOpen(false);
                // window.open(result.url, '_blank'); // TẮT OPEN TAB RIÊNG
                
                // MỞ EDITOR NGAY TRONG WEB
                setSelectedDoc({ id: result.docId || '', name: title, url: result.url || '' });
                setIsEditorOpen(true);
                
                loadDocs(); // Reload list
            } else {
                toast.error(result.message || "Lỗi khi tạo văn bản.");
            }
        } catch (error) {
            toast.error("Lỗi hệ thống.");
        } finally {
            setIsCreating(false);
        }
    };

    const filteredDocs = docs.filter(doc => 
        doc.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                     <h1 className="text-4xl font-black text-slate-900 tracking-tight lowercase first-letter:uppercase">Talent Document Hub</h1>
                     <p className="text-slate-500 font-medium mt-2">Soạn thảo, quản lý và lưu trữ tất cả văn bản tuyển dụng tại một nơi duy nhất.</p>
                </div>
                <div className="flex gap-4">
                     <button 
                        onClick={() => {
                            setSelectedDoc({ id: 'temp-smart', name: 'Bản thảo mới', url: '' });
                            setIsEditorOpen(true);
                        }}
                        className="flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-3xl font-black shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                     >
                        <Sparkles size={20} />
                        TẠO BẢN THẢO SMART
                     </button>
                     <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-3xl font-black shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                     >
                        <Plus size={20} />
                        TẠO VĂN BẢN MỚI
                     </button>
                </div>
            </div>

            {/* Quick Stats / Recent Activity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg flex items-center gap-6 group hover:border-primary/20 transition-all">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Files size={28} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-800 tracking-tighter">{docs.length}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Tổng tài liệu</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg flex items-center gap-6 group hover:border-emerald/20 transition-all">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Sparkles size={28} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-800 tracking-tighter">8</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Mẫu Template</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg flex items-center gap-6 group hover:border-amber/20 transition-all">
                    <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Clock size={28} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-800 tracking-tighter">Hôm nay</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Cập nhật cuối</p>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl overflow-hidden min-h-[500px] flex flex-col">
                {/* Hub Toolbar */}
                <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row gap-6 justify-between items-center bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                            type="text"
                            placeholder="Tìm kiếm tài liệu..."
                            className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-primary transition-all shadow-sm">
                            <Filter size={20} />
                        </button>
                        <div className="h-10 w-[1px] bg-slate-200 mx-2"></div>
                        <button className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                            <Download size={20} />
                        </button>
                    </div>
                </div>

                {/* Documents List */}
                <div className="flex-1 p-8">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center gap-4 text-slate-400">
                             <Loader2 size={48} className="animate-spin text-primary" />
                             <p className="text-[10px] font-black uppercase tracking-[0.2em]">Đang đồng bộ từ Google Drive...</p>
                        </div>
                    ) : filteredDocs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredDocs.map((doc) => (
                                <div 
                                    key={doc.id}
                                    className="group bg-slate-50/50 hover:bg-white p-6 rounded-[2.5rem] border border-transparent hover:border-slate-100 hover:shadow-2xl transition-all relative"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                                            <img src={doc.iconLink} alt="doc icon" className="w-8 h-8 opacity-70 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button className="p-2 text-slate-300 hover:text-primary transition-colors">
                                                <Star size={16} />
                                            </button>
                                            <button className="p-2 text-slate-300 hover:text-primary transition-colors">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{doc.name}</h3>
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                            <Clock size={12} />
                                            {new Date(doc.createdTime).toLocaleDateString()}
                                        </div>
                                    </div>

                                    <div className="mt-6 flex items-center gap-3 pt-6 border-t border-slate-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <button 
                                            onClick={() => {
                                                setSelectedDoc({ id: doc.id, name: doc.name, url: `https://docs.google.com/document/d/${doc.id}/edit` });
                                                setIsEditorOpen(true);
                                            }}
                                            className="flex-1 py-3 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase text-center text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all flex items-center justify-center gap-2"
                                        >
                                            <ExternalLink size={14} /> Mở văn bản
                                        </button>
                                        <button className="p-3 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-96 flex flex-col items-center justify-center gap-6 border-4 border-dashed border-slate-50 rounded-[3rem]">
                             <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                                <FileText size={48} />
                             </div>
                             <div className="text-center">
                                <h3 className="text-lg font-black text-slate-400 uppercase tracking-tight">Chưa có tài liệu nào</h3>
                                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-1">Hãy bắt đầu soạn thảo bằng cách nhấn nút "Tạo văn bản mới"</p>
                             </div>
                             <button 
                                onClick={() => setIsModalOpen(true)}
                                className="px-8 py-3 bg-primary/10 text-primary rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                             >
                                Bắt đầu ngay
                             </button>
                        </div>
                    )}
                </div>
            </div>

            <CreateDocModal 
                isOpen={isModalOpen}
                isCreating={isCreating}
                onClose={() => setIsModalOpen(false)}
                onCreate={handleCreateBlank}
            />

            {selectedDoc && (
                <DocumentEditorModal 
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    docUrl={selectedDoc.url}
                    title={selectedDoc.name}
                />
            )}
        </div>
    );
}

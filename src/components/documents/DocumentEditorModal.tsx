'use client';

import React from 'react';
import { X, ExternalLink, Save, Share2, Printer, Loader2, FileText, Sparkles, Globe } from 'lucide-react';
import dynamic from 'next/dynamic';

const SmartEditor = dynamic(() => import('./SmartEditor').then(mod => mod.SmartEditor), { 
    ssr: false,
    loading: () => (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-slate-50">
            <Loader2 size={48} className="animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Đang khởi tạo Smart Editor...</p>
        </div>
    )
});

interface DocumentEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    docUrl: string;
    title: string;
    initialContent?: string;
}

export function DocumentEditorModal({ isOpen, onClose, docUrl, title, initialContent }: DocumentEditorModalProps) {
    const [editMode, setEditMode] = React.useState<'embedded' | 'smart'>(initialContent ? 'smart' : 'embedded');
    const [content, setContent] = React.useState(initialContent || '');

    if (!isOpen) return null;

    // Chuyển đổi URL sang dạng nhúng nếu cần (Google Docs edit URL thường hoạt động trực tiếp nếu đã đăng nhập)
    const embeddedUrl = docUrl; 

    return (
        <div className="fixed inset-0 z-[150] bg-slate-900/80 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
            {/* Toolbar */}
            <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-lg relative z-10">
                <div className="flex items-center gap-6">
                    <button 
                        onClick={onClose}
                        className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 hover:text-slate-900"
                    >
                        <X size={24} />
                    </button>
                    <div className="h-8 w-[1px] bg-slate-200"></div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <FileText size={20} />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight line-clamp-1">{title}</h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">Đang soạn thảo trực tiếp trên Cloud</p>
                        </div>
                    </div>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
                    <button 
                        onClick={() => setEditMode('embedded')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editMode === 'embedded' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <Globe size={14} /> Cloud Edit
                    </button>
                    <button 
                        onClick={() => setEditMode('smart')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editMode === 'smart' ? 'bg-primary text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <Sparkles size={14} /> Smart Edit
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <button className="px-6 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-2 border border-slate-100">
                        <Share2 size={14} /> Chia sẻ
                    </button>
                    <button className="px-6 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-2 border border-slate-100">
                        <Printer size={14} /> In ấn
                    </button>
                    <div className="w-[1px] h-8 bg-slate-100 mx-1"></div>
                    <button 
                        onClick={onClose}
                        className="px-8 py-2.5 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                    >
                        <Save size={14} /> Lưu & Đóng
                    </button>
                </div>
            </div>

            {/* Editor Container */}
            <div className="flex-1 bg-slate-100 overflow-hidden flex flex-col">
                {editMode === 'embedded' ? (
                    <div className="flex-1 p-8 flex justify-center overflow-hidden">
                        <div className="w-full max-w-6xl h-full bg-white shadow-2xl rounded-t-[2rem] overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-10 duration-700">
                             <iframe 
                                src={embeddedUrl}
                                className="w-full h-full border-none"
                                title="Google Doc Editor"
                                allow="clipboard-read; clipboard-write; geolocaltion"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 overflow-hidden animate-in fade-in duration-500">
                        <SmartEditor 
                            title={title}
                            content={content} 
                            onChange={setContent} 
                            onSave={onClose}
                        />
                    </div>
                )}
            </div>

            {/* Status Footer (Only for Cloud Mode) */}
            {editMode === 'embedded' && (
                <div className="bg-white px-8 py-2 border-t border-slate-50 flex justify-end gap-6 text-[9px] font-bold text-slate-300 uppercase letter tracking-widest">
                    <span>Tự động lưu bởi Google</span>
                    <span>•</span>
                    <span>Kết nối an toàn (SSL)</span>
                    <span>•</span>
                    <span>TalentOS Document Hub v1.0</span>
                </div>
            )}
        </div>
    );
}

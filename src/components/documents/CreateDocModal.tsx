'use client';

import React, { useState } from 'react';
import { X, FileText, Sparkles, Loader2 } from 'lucide-react';

interface CreateDocModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (title: string) => Promise<void>;
    isCreating: boolean;
}

export function CreateDocModal({ isOpen, onClose, onCreate, isCreating }: CreateDocModalProps) {
    const [title, setTitle] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || isCreating) return;
        await onCreate(title);
        setTitle('');
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-500">
                {/* Header */}
                <div className="bg-primary p-8 text-white flex justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                         <FileText size={80} />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-2xl font-black tracking-tight uppercase">Tạo văn bản mới</h2>
                        <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Gõ tên tài liệu và bắt đầu ngay</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white/20 rounded-full transition-colors relative z-10">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-10 space-y-8">
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                            <Sparkles size={12} className="text-primary" /> Tên văn bản (Ví dụ: Hợp đồng cộng tác viên)
                        </label>
                        <input 
                            autoFocus
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Nhập tiêu đề hồ sơ..."
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl px-8 py-5 text-lg font-black text-slate-700 outline-none focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all shadow-inner"
                        />
                    </div>

                    <div className="flex gap-4">
                        <button 
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                        >
                            Hủy bỏ
                        </button>
                        <button 
                            type="submit"
                            disabled={!title.trim() || isCreating}
                            className="flex-[2] py-5 bg-primary text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                        >
                            {isCreating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                            Bắt đầu soạn thảo
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

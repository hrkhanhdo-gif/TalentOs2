'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
    Newspaper, Plus, Search, 
    ArrowRight, ArrowLeft, 
    Trash2, Edit2, Image as ImageIcon,
    Upload, Loader2, X, Check,
    Bold, Italic, List, ListOrdered, 
    Heading1, Heading2, Quote, 
    Undo, Redo, Link as LinkIcon,
    Code, Type, Minimize2, Maximize2
} from 'lucide-react';
import { newsApi, storageApi } from '@/lib/database';
import { toast } from 'react-hot-toast';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function NewsTab() {
    const [news, setNews] = useState<any[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: 'internal',
        image_url: ''
    });

    const supabase = createClientComponentClient();
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadNews();
    }, []);

    // Sync editor content with formData.content
    useEffect(() => {
        if (isAdding && editorRef.current && formData.content !== editorRef.current.innerHTML) {
            editorRef.current.innerHTML = formData.content;
        }
    }, [isAdding]);

    async function loadNews() {
        try {
            setIsLoading(true);
            const data = await newsApi.getAll();
            setNews(data || []);
        } catch (error) {
            console.error("Lỗi khi tải danh sách tin:", error);
            toast.error("Không thể tải danh sách tin tức.");
        } finally {
            setIsLoading(false);
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setIsUploading(true);
            const result = await storageApi.uploadFile(file, 'candidates_cv', 'news');
            if (result) {
                setFormData(prev => ({ ...prev, image_url: result.url }));
                toast.success("Tải ảnh lên thành công!");
            }
        } catch (error: any) {
            console.error("Lỗi upload:", error);
            toast.error("Lỗi khi tải ảnh lên.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("Vui lòng đăng nhập để thực hiện tác vụ này.");
                return;
            }

            const contentHtml = editorRef.current?.innerHTML || formData.content;
            
            const payload = {
                title: formData.title,
                content: contentHtml,
                category: formData.category,
                image_url: formData.image_url,
                author_id: user.id,
                status: 'published'
            };

            if (editingId) {
                await newsApi.update(editingId, payload);
                toast.success("Cập nhật bài viết thành công! ✨");
            } else {
                await newsApi.create(payload);
                toast.success("Đã đăng bài thành công! ✨");
            }

            setIsAdding(false);
            setEditingId(null);
            setFormData({ title: '', content: '', category: 'internal', image_url: '' });
            loadNews();
        } catch (error: any) {
            console.error("Lỗi khi lưu bản tin:", error);
            toast.error(`Lỗi khi lưu bản tin: ${error.message}`);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Anh có chắc muốn xóa bài viết này không? 🗑️")) return;
        try {
            await newsApi.delete(id);
            toast.success("Đã xóa bài viết.");
            loadNews();
        } catch (error) {
            toast.error("Lỗi khi xóa bài viết.");
        }
    };

    const handleEdit = (item: any) => {
        setFormData({
            title: item.title,
            content: item.content,
            category: item.category,
            image_url: item.image_url || ''
        });
        setEditingId(item.id);
        setIsAdding(true);
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const execCommand = (command: string, value: string = '') => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            setFormData(prev => ({ ...prev, content: editorRef.current!.innerHTML }));
        }
    };

    const EditorToolbar = () => (
        <div className="flex flex-wrap items-center gap-1 p-3 bg-slate-50 border border-slate-200 rounded-t-3xl border-b-0 sticky top-0 z-20">
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm mr-2">
                <button type="button" onClick={() => execCommand('bold')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all font-bold" title="In đậm"><Bold size={16} /></button>
                <button type="button" onClick={() => execCommand('italic')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="In nghiêng"><Italic size={16} /></button>
                <button type="button" onClick={() => execCommand('underline')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Gạch chân"><Type size={16} /></button>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm mr-2">
                <button type="button" onClick={() => execCommand('formatBlock', 'H1')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Tiêu đề 1"><Heading1 size={16} /></button>
                <button type="button" onClick={() => execCommand('formatBlock', 'H2')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Tiêu đề 2"><Heading2 size={16} /></button>
                <button type="button" onClick={() => execCommand('formatBlock', 'p')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Văn bản thường"><Minimize2 size={14} /></button>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm mr-2">
                <button type="button" onClick={() => execCommand('insertUnorderedList')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Danh sách chấm"><List size={16} /></button>
                <button type="button" onClick={() => execCommand('insertOrderedList')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Danh sách số"><ListOrdered size={16} /></button>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm mr-2">
                <button type="button" onClick={() => execCommand('formatBlock', 'blockquote')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Trích dẫn"><Quote size={16} /></button>
                <button type="button" onClick={() => {
                    const url = prompt('Nhập địa chỉ liên kết (URL):');
                    if (url) execCommand('createLink', url);
                }} className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-all" title="Gắn link"><LinkIcon size={16} /></button>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
                <button type="button" onClick={() => execCommand('undo')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-all"><Undo size={16} /></button>
                <button type="button" onClick={() => execCommand('redo')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-all"><Redo size={16} /></button>
            </div>
        </div>
    );

    if (isLoading) {
        return (
            <div className="p-20 text-center opacity-20">
                <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4" />
                <p className="text-xs font-black uppercase tracking-widest">Đang tải tin tức...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3 italic">
                        {isAdding ? (editingId ? 'Chỉnh sửa bài viết' : 'Soạn bài viết mới') : 'Văn hóa & Tin tức 📣'}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                        {isAdding ? 'Sử dụng thanh công cụ để trang trí bài viết chuyên nghiệp như Word.' : 'Quản lý thương hiệu tuyển dụng và kiến thức nội bộ.'}
                    </p>
                </div>
                {!isAdding && (
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="px-8 py-4 bg-primary text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <Plus size={16} /> Đăng bài mới
                    </button>
                )}
            </div>

            {isAdding ? (
                <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-2xl space-y-10 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-2 h-full bg-primary/20 group-hover:bg-primary transition-all duration-500"></div>

                    <div className="flex justify-between items-center relative z-10">
                        <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] bg-slate-50 px-4 py-2 rounded-full border border-slate-100 shadow-sm">
                            {editingId ? 'CHẾ ĐỘ CHỈNH SỬA' : 'TẠO NỘI DUNG MỚI'}
                        </h3>
                        <button 
                            type="button"
                            onClick={() => { setIsAdding(false); setEditingId(null); setFormData({title: '', content: '', category: 'internal', image_url: ''}); }}
                            className="p-3 hover:bg-slate-50 text-slate-400 rounded-2xl transition-all hover:scale-110 active:scale-90"
                        >
                            <ArrowLeft size={24} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Tiêu đề bài viết</label>
                                <input 
                                    className="w-full px-8 py-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold outline-none focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-slate-300 shadow-inner"
                                    placeholder="Vd: Hành trình văn hóa TalentOS 2024..."
                                    value={formData.title}
                                    onChange={e => setFormData({...formData, title: e.target.value})}
                                    required
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Chuyên mục hiển thị</label>
                                <select 
                                    className="w-full px-8 py-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold outline-none focus:ring-4 focus:ring-primary/10 transition-all cursor-pointer shadow-inner"
                                    value={formData.category}
                                    onChange={e => setFormData({...formData, category: e.target.value as any})}
                                >
                                    <option value="internal">Tin tức Nội bộ (Chỉ HR xem được)</option>
                                    <option value="culture">Văn hóa & Đội ngũ (Hiện trên Career Site)</option>
                                </select>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Ảnh bìa (Thumbnail)</label>
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <input 
                                                className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] text-[10px] font-bold outline-none focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-slate-300 shadow-inner"
                                                placeholder="Dán link ảnh hoặc tải tệp..."
                                                value={formData.image_url}
                                                onChange={e => setFormData({...formData, image_url: e.target.value})}
                                            />
                                        </div>
                                        <label className={`w-16 h-16 rounded-[1.5rem] border-2 border-dashed flex items-center justify-center cursor-pointer transition-all ${isUploading ? 'bg-slate-50 border-slate-200' : 'border-primary/20 hover:bg-primary/5 hover:border-primary text-primary shadow-lg shadow-primary/5'}`}>
                                            {isUploading ? <Loader2 className="animate-spin" size={24} /> : <Upload size={24} />}
                                            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={isUploading} />
                                        </label>
                                    </div>
                                    {formData.image_url && (
                                        <div className="relative w-full h-56 rounded-[2.5rem] overflow-hidden border border-slate-100 group shadow-2xl">
                                            <img src={formData.image_url} className="w-full h-full object-cover" alt="Preview" />
                                            <button 
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                                                className="absolute top-4 right-4 p-3 bg-black/50 text-white rounded-2xl backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all scale-90 hover:scale-100"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 flex flex-col h-full min-h-[500px]">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Nội dung chi tiết (Rich Editor)</label>
                            <div className="flex-1 flex flex-col rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-xl shadow-slate-100">
                                <EditorToolbar />
                                <div 
                                    ref={editorRef}
                                    contentEditable
                                    onInput={() => {
                                        if (editorRef.current) {
                                            setFormData(prev => ({ ...prev, content: editorRef.current!.innerHTML }));
                                        }
                                    }}
                                    className="w-full flex-1 p-10 bg-white text-sm font-medium outline-none prose prose-slate max-w-none overflow-y-auto leading-relaxed custom-scrollbar shadow-inner"
                                    style={{ whiteSpace: 'pre-wrap' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-6 pt-6 relative z-10 border-t border-slate-100">
                        <button 
                            type="button"
                            onClick={() => { setIsAdding(false); setEditingId(null); }}
                            className="px-10 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-600 transition-all"
                        >
                            Hủy bỏ bài viết
                        </button>
                        <button 
                            type="submit"
                            disabled={isUploading}
                            className={`px-16 py-6 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl active:scale-95 transition-all disabled:opacity-50 ${editingId ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200' : 'bg-slate-900 hover:bg-primary text-white shadow-slate-200'}`}
                        >
                            {isUploading ? 'Đang xử lý ảnh...' : (editingId ? 'Cập nhật nội dung ✨' : 'Đăng bài ngay ✨')}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {news.map((item) => (
                        <div key={item.id} className="bg-white rounded-[3.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group overflow-hidden flex flex-col h-full relative border border-slate-200/50">
                            <div className={`absolute top-6 left-6 z-10 px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] backdrop-blur-md shadow-lg border border-white/50 ${item.category === 'culture' ? 'bg-emerald-500/90 text-white' : 'bg-slate-900/90 text-white'}`}>
                                {item.category === 'culture' ? 'Văn hóa & Đội ngũ' : 'Nội bộ HR'}
                            </div>

                            {item.image_url ? (
                                <div className="h-64 overflow-hidden relative">
                                    <img src={item.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" alt={item.title} />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                </div>
                            ) : (
                                <div className="h-64 bg-slate-50 flex items-center justify-center text-slate-200">
                                    <Newspaper size={64} className="opacity-10" />
                                </div>
                            )}

                            <div className="p-10 space-y-6 flex-1 flex flex-col">
                                <h3 className="text-xl font-black text-slate-800 tracking-tight line-clamp-2 min-h-[3.5rem] leading-tight group-hover:text-primary transition-colors italic">{item.title}</h3>
                                <div 
                                    className="text-xs text-slate-400 font-bold line-clamp-3 flex-1 leading-relaxed post-preview overflow-hidden opacity-80"
                                    dangerouslySetInnerHTML={{ __html: item.content }}
                                />
                                
                                <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center text-[12px] font-black uppercase shadow-lg shadow-slate-200">
                                            {item.author?.full_name?.charAt(0) || 'A'}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-slate-700">{item.author?.full_name || 'Hệ thống'}</span>
                                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-0.5">
                                                {new Date(item.created_at).toLocaleDateString('vi-VN')}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                                        <button 
                                            className="w-12 h-12 bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white rounded-2xl transition-all flex items-center justify-center shadow-lg shadow-rose-100" 
                                            onClick={() => handleDelete(item.id)}
                                            title="Xóa bài"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        <button 
                                            className="w-12 h-12 bg-primary/5 hover:bg-primary text-primary hover:text-white rounded-2xl transition-all flex items-center justify-center shadow-lg shadow-primary/10"
                                            onClick={() => handleEdit(item)}
                                            title="Sửa bài"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {news.length === 0 && (
                        <div className="col-span-full py-48 bg-slate-50/50 border-4 border-dashed border-slate-100 rounded-[5rem] flex flex-col items-center justify-center space-y-8 opacity-40 text-slate-300">
                            <div className="w-24 h-24 bg-white rounded-[2rem] shadow-2xl flex items-center justify-center">
                                <Newspaper size={48} className="text-slate-200" />
                            </div>
                            <div className="text-center">
                                <p className="text-2xl font-black uppercase tracking-[0.3em] text-slate-400">Empty Social Feed</p>
                                <p className="text-[10px] font-black mt-3 uppercase tracking-widest text-primary italic">Hãy khởi đầu với bài viết văn hóa đầu tiên nhé!</p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


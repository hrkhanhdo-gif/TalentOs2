'use client';

import React, { useState } from 'react';
import { 
    X, 
    Facebook, 
    Linkedin, 
    Sparkles, 
    Image as ImageIcon, 
    Calendar,
    Send,
    Loader2,
    Monitor,
    Smartphone
} from 'lucide-react';
import { socialApi } from '@/lib/database';
import { toast } from 'react-hot-toast';

interface PostComposerProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function PostComposer({ isOpen, onClose, onSuccess }: PostComposerProps) {
    const [content, setContent] = useState('');
    const [platforms, setPlatforms] = useState<string[]>(['Facebook']);
    const [isLoading, setIsLoading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [previewMode, setPreviewMode] = useState<'Desktop' | 'Mobile'>('Desktop');

    if (!isOpen) return null;

    const handleAIGenerate = async () => {
        setIsGenerating(true);
        // Giả lập AI soạn nội dung bài đăng thu hút
        setTimeout(() => {
            const templates = [
                "🚀 [Hiring] Chúng mình đang tìm kiếm đồng đội vị trí Senior Frontend Engineer gia nhập TalentOS! \n\n✨ Quyền lợi: Lương up to $3000, remote linh hoạt, môi trường trẻ trung.\n📌 Apply ngay tại: talentos.io/careers \n#TalentOS #Hiring #Frontend #Developer",
                "🔥 TUYỂN DỤNG GẤP: BUSINESS DEVELOPMENT MANAGER \n\nHành trình chinh phục thị trường SaaS Việt Nam đang bắt đầu, bạn có muốn là một phần của TalentOS? \n✅ Hoa hồng hấp dẫn\n✅ Thưởng quý/năm \n👉 Nhắn tin ngay để nhận JD chi tiết!",
                "Cùng TalentOS kiến tạo tương lai nhân sự số! 🌐 \n\nChúng tôi đang mở rộng quy mô và cần tìm kiếm đội ngũ nhân sự nhiệt huyết. Xem tất cả các vị trí đang tuyển tại link bio nhé! \n#Recruitment #Growth #TalentOS"
            ];
            setContent(templates[Math.floor(Math.random() * templates.length)]);
            setIsGenerating(false);
            toast.success("AI đã tạo nội dung bài đăng!");
        }, 1500);
    };

    const togglePlatform = (p: string) => {
        if (platforms.includes(p)) {
            setPlatforms(platforms.filter(x => x !== p));
        } else {
            setPlatforms([...platforms, p]);
        }
    };

    const handleSubmit = async (status: 'Draft' | 'Published') => {
        if (!content.trim()) return;
        setIsLoading(true);
        try {
            await socialApi.createPost({
                content,
                platforms: platforms as any,
                status,
                media_urls: []
            });
            toast.success(status === 'Published' ? "Đã đăng bài thành công!" : "Đã lưu bản nháp");
            onSuccess();
            onClose();
        } catch (error) {
            toast.error("Lỗi thực hiện thao tác");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-6xl h-[85vh] rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                
                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                            <Send size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Soạn thảo bài đăng mới</h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Đăng tải nội dung tuyển dụng lên đa nền tảng</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-all text-slate-400">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-hidden flex">
                    {/* Left: Editor */}
                    <div className="flex-1 p-10 space-y-8 overflow-y-auto custom-scrollbar">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Chọn kênh đăng bài</h4>
                                <span className="text-[10px] font-bold text-slate-300">{platforms.length} kênh đang chọn</span>
                            </div>
                            <div className="flex gap-4">
                                <PlatformButton 
                                    active={platforms.includes('Facebook')} 
                                    onClick={() => togglePlatform('Facebook')}
                                    icon={<Facebook size={18} />}
                                    label="Facebook"
                                    color="text-blue-600 bg-blue-50 border-blue-100"
                                />
                                <PlatformButton 
                                    active={platforms.includes('LinkedIn')} 
                                    onClick={() => togglePlatform('LinkedIn')}
                                    icon={<Linkedin size={18} />}
                                    label="LinkedIn"
                                    color="text-sky-700 bg-sky-50 border-sky-100"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Nội dung bài viết</h4>
                                <button 
                                    onClick={handleAIGenerate}
                                    disabled={isGenerating}
                                    className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-all border border-indigo-100"
                                >
                                    {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                                    AI Soạn thảo bài viết
                                </button>
                            </div>
                            <textarea 
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Viết nội dung bài đăng tại đây..."
                                className="w-full h-64 p-8 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all leading-relaxed placeholder:text-slate-300"
                            />
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Hình ảnh / Video đính kèm</h4>
                            <div className="flex gap-4">
                                <button className="w-32 h-32 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-300 hover:border-indigo-500 hover:text-indigo-500 transition-all group">
                                    <ImageIcon size={32} />
                                    <span className="text-[9px] font-black uppercase mt-2 opacity-60">Thêm ảnh</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right: Preview */}
                    <div className="w-[450px] bg-slate-50 p-10 border-l border-slate-100 overflow-y-auto custom-scrollbar">
                        <div className="space-y-8">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Xem trước bài đăng</h4>
                                <div className="p-1 bg-white rounded-xl border border-slate-200 flex gap-1">
                                    <button 
                                        onClick={() => setPreviewMode('Desktop')}
                                        className={`p-2 rounded-lg transition-all ${previewMode === 'Desktop' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-300 hover:bg-slate-50'}`}
                                    >
                                        <Monitor size={14} />
                                    </button>
                                    <button 
                                        onClick={() => setPreviewMode('Mobile')}
                                        className={`p-2 rounded-lg transition-all ${previewMode === 'Mobile' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-300 hover:bg-slate-50'}`}
                                    >
                                        <Smartphone size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Simulated Social Post UI */}
                            <div className={`bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100 mx-auto transition-all ${previewMode === 'Mobile' ? 'w-[320px]' : 'w-full'}`}>
                                <div className="p-5 flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-black italic">T</div>
                                    <div>
                                        <p className="text-xs font-black text-slate-900">TalentOS Recruitment</p>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Vừa xong • {platforms[0] || 'Post'}</p>
                                    </div>
                                </div>
                                <div className="px-5 pb-8 min-h-[100px]">
                                    <p className="text-xs font-bold text-slate-700 whitespace-pre-wrap leading-relaxed">
                                        {content || <span className="text-slate-300 italic">Nội dung bài viết sẽ hiển thị tại đây...</span>}
                                    </p>
                                </div>
                                <div className="border-t border-slate-50 p-4 flex justify-around opacity-40 grayscale">
                                    <div className="h-4 w-12 bg-slate-100 rounded-full"></div>
                                    <div className="h-4 w-12 bg-slate-100 rounded-full"></div>
                                    <div className="h-4 w-12 bg-slate-100 rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-slate-100 bg-white flex justify-end gap-4 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.05)]">
                    <button
                        onClick={() => handleSubmit('Draft')}
                        disabled={isLoading || !content.trim()}
                        className="py-4 px-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                        Lưu bản nháp
                    </button>
                    <button
                        onClick={() => handleSubmit('Published')}
                        disabled={isLoading || !content.trim()}
                        className="py-4 px-12 bg-slate-900 hover:bg-indigo-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 transition-all flex items-center gap-3"
                    >
                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : <><Send size={16} /> Đăng bài ngay</>}
                    </button>
                </div>
            </div>
        </div>
    );
}

function PlatformButton({ active, onClick, icon, label, color }: any) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 p-5 rounded-3xl border-2 flex items-center justify-center gap-3 transition-all ${active ? color : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200'}`}
        >
            {icon}
            <span className="text-xs font-black uppercase tracking-widest">{label}</span>
        </button>
    );
}

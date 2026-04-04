'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Ticket } from '@/lib/types';
import { careersApi } from '@/lib/database';
import ApplicationForm from '@/components/careers/ApplicationForm';
import { 
    ChevronLeft, 
    Calendar, 
    MapPin, 
    DollarSign, 
    Users, 
    Share2, 
    Send,
    CheckCircle2,
    Clock,
    Shield
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function JobDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [job, setJob] = useState<Ticket | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

    useEffect(() => {
        if (id) loadJob();
    }, [id]);

    async function loadJob() {
        try {
            setIsLoading(true);
            const data = await careersApi.getJob(id as string);
            if (!data || !data.is_public) {
                toast.error("Vị trí này không còn tồn tại hoặc đã đóng.");
                router.push('/careers');
                return;
            }
            setJob(data);
        } catch (error) {
            console.error("Lỗi tải chi tiết công việc:", error);
            router.push('/careers');
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải thông tin...</p>
                </div>
            </div>
        );
    }

    if (!job) return null;

    return (
        <div className="min-h-screen bg-slate-50 font-sans pb-20">
            {/* Header / Nav */}
            <div className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-8 py-5 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => router.push('/careers')}
                    className="flex items-center gap-3 text-slate-500 hover:text-emerald-500 transition-colors group"
                >
                    <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-50 transition-all">
                        <ChevronLeft size={16} />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest">Quay lại danh sách</span>
                </button>
                <div className="flex gap-4">
                    <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-emerald-50 hover:text-emerald-500 transition-all">
                        <Share2 size={18} />
                    </button>
                    <button 
                        onClick={() => setIsApplyModalOpen(true)}
                        className="px-8 py-3 bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                    >
                        Ứng tuyển ngay
                    </button>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-12">
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-emerald-100 italic">
                                Chào mừng bạn gia nhập đội ngũ {job.department}
                            </span>
                            <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">
                                {job.position}
                            </h1>
                        </div>
                        
                        <div className="flex flex-wrap gap-8 items-center pt-2">
                            <div className="flex items-center gap-3 text-slate-500">
                                <MapPin size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">Hà Nội / Remotely</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <DollarSign size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">{job.salary_range || 'Thỏa thuận'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <Clock size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">Toàn thời gian</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-10 bg-white p-12 rounded-[3.5rem] shadow-xl shadow-slate-200/40 border border-slate-100">
                        <section className="space-y-6">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                                <div className="w-6 h-6 bg-slate-900 text-white rounded-lg flex items-center justify-center text-[10px]">1</div>
                                Mô tả công việc
                            </h3>
                            <div className="text-slate-600 font-bold leading-relaxed space-y-4">
                                {job.requirements ? (
                                    <div dangerouslySetInnerHTML={{ __html: job.requirements.replace(/\n/g, '<br/>') }} />
                                ) : (
                                    <p>Thông tin mô tả đang được cập nhật...</p>
                                )}
                            </div>
                        </section>

                        <section className="space-y-6">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                                <div className="w-6 h-6 bg-slate-900 text-white rounded-lg flex items-center justify-center text-[10px]">2</div>
                                Phúc lợi dành cho bạn
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    "Lương thưởng cạnh tranh, review 2 lần/năm",
                                    "Bảo hiểm sức khỏe cao cấp TalentCare",
                                    "Thiết bị làm việc hiện đại (Macbook/Dell XPS)",
                                    "Môi trường Hybrid - Linh hoạt thời gian",
                                    "Cơ hội đi onsite tại nước ngoài",
                                    "Budget đào tạo cá nhân hàng năm"
                                ].map((benefit, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="w-8 h-8 bg-emerald-500 text-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/10">
                                            <CheckCircle2 size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Bottom Culture Insight */}
                    <div className="space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">Văn hóa & Đội ngũ</h3>
                            <button className="text-xs font-black text-emerald-500 uppercase tracking-widest hover:underline">Khám phá thêm</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* We could fetch this dynamically too, or just show a prompt */}
                            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group">
                                <div className="h-32 bg-slate-100 rounded-[2rem] mb-4 overflow-hidden">
                                     <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Culture" />
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm italic line-clamp-2">Làm việc Hybrid: Tự do và Trách nhiệm tại TalentOS</h4>
                            </div>
                            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group">
                                <div className="h-32 bg-slate-100 rounded-[2rem] mb-4 overflow-hidden">
                                     <img src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Culture" />
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm italic line-clamp-2">Kỷ niệm 5 năm thành lập: Hành trình kiến tạo</h4>
                            </div>
                        </div>
                    </div>

                    {/* Bottom CTA */}
                    <div className="bg-slate-900 p-12 rounded-[3.5rem] text-center space-y-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32"></div>
                        <div className="relative z-10 space-y-6">
                            <h3 className="text-3xl font-black text-white tracking-tight">Cảm thấy phù hợp với bạn?</h3>
                            <p className="text-slate-400 font-bold max-w-lg mx-auto leading-relaxed">
                                Hãy nộp hồ sơ ngay hôm nay để trở thành một phần của TalentOS. Chúng tôi luôn chào đón những tài năng mới.
                            </p>
                            <button 
                                onClick={() => setIsApplyModalOpen(true)}
                                className="px-12 py-5 bg-white text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] hover:bg-emerald-500 hover:text-white transition-all shadow-2xl active:scale-95"
                            >
                                Bắt đầu ứng tuyển
                            </button>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chi tiết nhanh</h4>
                        
                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                                    <Users size={18} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số lượng tuyển</p>
                                    <p className="text-base font-black text-slate-900">{job.quantity || 1} nhân sự</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                                    <Calendar size={18} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạn nộp hồ sơ</p>
                                    <p className="text-base font-black text-slate-900">
                                        {job.deadline ? new Date(job.deadline).toLocaleDateString('vi-VN') : 'Không giới hạn'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                                    <Shield size={18} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại hồ sơ</p>
                                    <p className="text-base font-black text-slate-900">Online CV / Portfolio</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4">
                            <div className="p-6 bg-slate-900 rounded-[2rem] text-center space-y-4">
                                <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Trạng thái tin</p>
                                <div className="flex items-center justify-center gap-2 text-emerald-400 font-black uppercase text-xs">
                                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                                    Đang nhận hồ sơ
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-emerald-50 rounded-[3rem] border border-emerald-100 flex items-start gap-4">
                        <Send size={24} className="text-emerald-500 shrink-0 mt-1" />
                        <div>
                            <p className="text-sm font-black text-emerald-900 leading-snug">Bạn gặp khó khăn khi ứng tuyển?</p>
                            <p className="text-xs font-bold text-emerald-600/70 mt-2">
                                Gửi CV trực tiếp về: <br />
                                <span className="text-emerald-700 hover:underline cursor-pointer">jobs@talentos.vn</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Application Modal */}
            {isApplyModalOpen && (
                <ApplicationForm 
                    job={job} 
                    onClose={() => setIsApplyModalOpen(false)} 
                />
            )}
        </div>
    );
}

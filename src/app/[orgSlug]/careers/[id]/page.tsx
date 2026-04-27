'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Ticket, CompanyInfo } from '@/lib/types';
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
    Shield,
    Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function DynamicJobDetailPage() {
    const { orgSlug, id } = useParams();
    const router = useRouter();
    const [job, setJob] = useState<Ticket | null>(null);
    const [company, setCompany] = useState<CompanyInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

    useEffect(() => {
        if (orgSlug && id) loadData();
    }, [orgSlug, id]);

    async function loadData() {
        try {
            setIsLoading(true);
            
            // 1. Load Company
            const compData = await careersApi.getCompanyBySlug(orgSlug as string);
            if (!compData) {
                toast.error("Trang tuyển dụng không tồn tại.");
                router.push('/');
                return;
            }
            setCompany(compData);

            // 2. Load Job
            const data = await careersApi.getJob(id as string);
            if (!data || !data.is_public || data.org_id !== compData.id) {
                toast.error("Vị trí này không còn tồn tại hoặc đã đóng.");
                router.push(`/${orgSlug}/careers`);
                return;
            }
            setJob(data);
        } catch (error) {
            console.error("Lỗi tải chi tiết công việc:", error);
            router.push(`/${orgSlug}/careers`);
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 size={40} className="animate-spin text-blue-500" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải thông tin...</p>
                </div>
            </div>
        );
    }

    if (!job || !company) return null;

    return (
        <div className="min-h-screen bg-slate-50 font-sans pb-20">
            {/* Header / Nav */}
            <div className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-8 py-5 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => router.push(`/${orgSlug}/careers`)}
                    className="flex items-center gap-3 text-slate-500 hover:text-blue-500 transition-colors group"
                >
                    <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-all">
                        <ChevronLeft size={16} />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest">Quay lại danh sách</span>
                </button>
                <div className="flex gap-4">
                    <div className="flex items-center gap-3 pr-4 border-r border-slate-100 mr-4 hidden md:flex">
                         <div className="w-8 h-8 bg-blue-500 text-white rounded-lg flex items-center justify-center text-[10px] font-black uppercase tracking-tighter shadow-lg shadow-blue-500/20">{company.name.charAt(0)}</div>
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{company.name}</span>
                    </div>
                    <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-50 hover:text-blue-500 transition-all">
                        <Share2 size={18} />
                    </button>
                    <button 
                        onClick={() => setIsApplyModalOpen(true)}
                        className="px-8 py-3 bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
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
                            <span className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-blue-100 italic">
                                Chào mừng bạn gia nhập đội ngũ {job.department}
                            </span>
                            <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">
                                {job.position}
                            </h1>
                        </div>
                        
                        <div className="flex flex-wrap gap-8 items-center pt-2">
                            <div className="flex items-center gap-3 text-slate-500">
                                <MapPin size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">Trụ sở chính / Hybrid</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <DollarSign size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">{job.salary_range || 'Thỏa thuận'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <Clock size={18} className="text-slate-300" />
                                <span className="text-sm font-bold">{job.work_type || 'Toàn thời gian'}</span>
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
                                    "Lương thưởng cạnh tranh, review hàng năm",
                                    "Bảo hiểm sức khỏe & kiểm tra định kỳ",
                                    "Môi trường Hybrid - Linh hoạt thời gian",
                                    "Trang thiết bị hiện đại (Macbook/Laptop Pro)",
                                    "Cơ hội đào tạo & phát triển chuyên biệt",
                                    "Văn hóa minh bạch, tôn trọng cá nhân"
                                ].map((benefit, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="w-8 h-8 bg-blue-500 text-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/10">
                                            <CheckCircle2 size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Bottom CTA */}
                    <div className="bg-slate-900 p-12 rounded-[3.5rem] text-center space-y-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32"></div>
                        <div className="relative z-10 space-y-6">
                            <h3 className="text-3xl font-black text-white tracking-tight">Cảm thấy phù hợp với bạn?</h3>
                            <p className="text-slate-400 font-bold max-w-lg mx-auto leading-relaxed">
                                Hãy nộp hồ sơ ngay hôm nay để trở thành một phần của {company.name}. Chúng tôi luôn chờ đón những tài năng mới đồng hành.
                            </p>
                            <button 
                                onClick={() => setIsApplyModalOpen(true)}
                                className="px-12 py-5 bg-white text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] hover:bg-blue-500 hover:text-white transition-all shadow-2xl active:scale-95"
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
                                <div className="flex items-center justify-center gap-2 text-blue-400 font-black uppercase text-xs">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                    Đang nhận hồ sơ
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-blue-50 rounded-[3rem] border border-blue-100 flex items-start gap-4">
                        <Send size={24} className="text-blue-500 shrink-0 mt-1" />
                        <div>
                            <p className="text-sm font-black text-blue-900 leading-snug">Bạn gặp khó khăn khi ứng tuyển?</p>
                            <p className="text-xs font-bold text-blue-600/70 mt-2">
                                Gửi CV trực tiếp về: <br />
                                <span className="text-blue-700 hover:underline cursor-pointer">{company.email || 'jobs@talent-os.vn'}</span>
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

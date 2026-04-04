'use client';

import { useState, useEffect } from 'react';
import { Upload, ChevronRight, CheckCircle2, Building2, Briefcase, Heart, Cpu, Rocket, Users, Target, ArrowDown, Loader2, DollarSign, MapPin, Clock, GraduationCap, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { careersApi, storageApi } from '@/lib/database';
import { Ticket } from '@/lib/types';

// Mock Data for Culture
const COMPANY_CULTURE = [
    { id: 1, title: 'Đam mê Công nghệ', desc: 'Luôn cập nhật và áp dụng những công nghệ/framework mới nhất vào sản phẩm.', icon: Cpu },
    { id: 2, title: 'Nhân sự là Cốt lõi', desc: 'Môi trường Flat, mọi ý kiến đều được lắng nghe và tôn trọng.', icon: Heart },
    { id: 3, title: 'Tốc độ & Đổi mới', desc: 'Fast-paced, Agile, linh hoạt để đưa sản phẩm ứng dụng thực tế nhanh nhất.', icon: Rocket },
    { id: 4, title: 'Work-life Balance', desc: 'Hybrid working, không gian văn phòng mở, free drinks/snacks.', icon: Users },
];

// Helper to clean UUID from position names
const cleanUUID = (text: string) => {
    if (!text) return '';
    return text.includes(':') ? text.split(':').pop() || text : text;
};

export default function CareerPage() {
    const [jobs, setJobs] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState<Ticket | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        cv_url: '',
    });

    const [viewMode, setViewMode] = useState<'LIST' | 'DETAIL' | 'APPLY'>('LIST');

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Giới hạn 10MB
        if (file.size > 10 * 1024 * 1024) {
            toast.error("File quá lớn, anh chọn file dưới 10MB nhé!");
            return;
        }

        setIsUploading(true);
        const loadingToast = toast.loading('Đ đang tải CV lên hệ thống...');
        try {
            const result = await storageApi.uploadCV(file);
            if (result?.url) {
                setFormData(prev => ({ ...prev, cv_url: result.url }));
                setUploadedFileName(file.name);
                toast.success('Đã tải CV lên thành công!', { id: loadingToast });
            }
        } catch (error) {
            console.error("Upload failed:", error);
            toast.error('Lỗi khi tải file. Anh thử lại nhé!', { id: loadingToast });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSelectJob = (job: Ticket) => {
        setSelectedJob(job);
        setViewMode('DETAIL');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const data = await careersApi.getPublicJobs();
            setJobs(data);
        } catch (error) {
            console.error("Failed to load jobs:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedJob) return;

        setIsSubmitting(true);
        const toastId = toast.loading('Đang gửi hồ sơ tới hệ thống TalentOS...');

        try {
            await careersApi.submitApplication({
                ...formData,
                ticket_id: selectedJob.id,
                source: 'Career Website'
            });
            toast.success('Hồ sơ đã được gửi thành công!', { id: toastId });
            setIsSuccess(true);
        } catch (error) {
            toast.error('Có lỗi xảy ra, vui lòng thử lại sau.', { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-emerald-500/20">
                 <div className="bg-white max-w-lg w-full rounded-[2.5rem] p-10 text-center shadow-2xl shadow-emerald-500/10 border border-emerald-100 animate-in zoom-in-95 duration-500">
                      <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                           <CheckCircle2 className="w-12 h-12" />
                      </div>
                      <h2 className="text-2xl font-black text-slate-800 mb-2">Gửi hồ sơ thành công!</h2>
                      <p className="text-slate-500 font-medium leading-relaxed mb-8">
                          Cảm ơn bạn đã quan tâm đến vị trí <strong>{cleanUUID(selectedJob?.position || '')}</strong>. HR của chúng tôi sẽ xem xét CV và liên hệ lại với bạn trong thời gian sớm nhất.
                      </p>
                      <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => { setIsSuccess(false); setSelectedJob(null); setViewMode('LIST'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="w-full px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-200 uppercase tracking-widest text-xs"
                        >
                            Khám phá các vị trí khác
                        </button>
                        <a 
                            href="/candidates/lookup"
                            className="w-full px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl transition-all uppercase tracking-widest text-xs inline-block"
                        >
                            Tra cứu hồ sơ đã nộp
                        </a>
                      </div>
                 </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white font-sans selection:bg-emerald-500/20">
            {viewMode === 'LIST' && (
                <>
                    {/* HERO & TỔNG QUAN VĂN HÓA */}
                    <section className="relative pt-32 pb-24 px-4 lg:px-8 overflow-hidden text-center">
                        <div className="absolute top-0 right-0 w-full h-full bg-slate-50/50 -z-10"></div>
                        <div className="absolute top-0 right-[-10%] w-96 h-96 bg-emerald-400/10 rounded-full blur-[100px] -z-10"></div>
                        <div className="absolute bottom-0 left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] -z-10"></div>
                        
                        <div className="max-w-6xl mx-auto">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 font-bold text-xs uppercase tracking-widest mb-8">
                                <Target className="w-4 h-4" /> Tuyển dụng & Sự nghiệp
                            </div>
                            <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-tight mb-6">
                                Kiến tạo tương lai <br/>
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-sky-500">cùng Đội ngũ của chúng tôi</span>
                            </h1>
                            <p className="text-lg md:text-xl text-slate-500 font-medium max-w-3xl mx-auto leading-relaxed mb-12">
                                Chúng tôi không chỉ tìm kiếm nhân viên, chúng tôi tìm kiếm những cộng sự đam mê, sẵn sàng thử thách giới hạn để xây dựng những sản phẩm vươn tầm.
                            </p>
                            <button 
                                onClick={() => document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' })}
                                className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                            >
                                Khám phá Cơ hội <ArrowDown className="w-4 h-4" />
                            </button>
                        </div>
                    </section>

                    {/* VĂN HÓA CÔNG TY */}
                    <section className="py-24 px-4 lg:px-8 max-w-6xl mx-auto text-center">
                         <div className="text-center mb-16">
                             <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-4">Văn hóa & Môi trường làm việc</h2>
                             <p className="text-slate-500 font-medium">Tự hào với văn hóa minh bạch, thúc đẩy sự sáng tạo và ghi nhận từng cá nhân.</p>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                              {COMPANY_CULTURE.map(item => (
                                  <div key={item.id} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5 transition-all group text-left">
                                       <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 group-hover:scale-110 transition-all shadow-sm mb-6">
                                           <item.icon size={28} />
                                       </div>
                                       <h3 className="text-lg font-black text-slate-800 mb-3">{item.title}</h3>
                                       <p className="text-sm font-medium text-slate-500 leading-relaxed">{item.desc}</p>
                                  </div>
                              ))}
                         </div>
                    </section>

                    {/* DANH SÁCH VIỆC LÀM */}
                    <section id="jobs" className="py-24 px-4 lg:px-8 bg-slate-50 border-t border-slate-100">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
                                <div className="text-left">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Các vị trí đang mở</h2>
                                    <p className="text-slate-500 font-medium">Tham gia cùng chúng tôi để phát triển sự nghiệp.</p>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-full px-6 py-2.5 text-sm font-bold text-slate-600 shadow-sm">
                                    {jobs.length} Vị trí tuyển dụng
                                </div>
                            </div>

                            {isLoading ? (
                                <div className="py-20 flex flex-col items-center justify-center gap-4 opacity-50">
                                    <Loader2 size={40} className="animate-spin text-emerald-500" />
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang kết nối kho dữ liệu...</p>
                                </div>
                            ) : jobs.length === 0 ? (
                                <div className="py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-100 italic text-slate-400 font-bold">
                                    Hiện tại chưa có vị trí nào đang mở tuyển. Anh quay lại sau nhé!
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {jobs.map(job => {
                                        const ticketCode = `TICK_${job.id.slice(0, 8).toUpperCase()}`;
                                        return (
                                            <div key={job.id} onClick={() => handleSelectJob(job)} className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/10 cursor-pointer transition-all group flex flex-col md:flex-row md:items-center justify-between gap-6">
                                                <div className="text-left">
                                                    <div className="flex gap-2 items-center mb-3">
                                                        <span className="text-[10px] uppercase font-black tracking-widest bg-emerald-50 text-emerald-600 px-3 py-1 rounded-md">{job.department}</span>
                                                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{ticketCode}</span>
                                                    </div>
                                                    <h3 className="text-xl font-black text-slate-800 group-hover:text-emerald-600 transition-colors mb-2">{cleanUUID(job.position)}</h3>
                                                    <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-500">
                                                        <span className="flex items-center gap-1.5"><Briefcase size={16}/> Full-time</span>
                                                        <span className="flex items-center gap-1.5"><Building2 size={16}/> {job.office?.split(',')[0] || 'Hà Nội / Remote'}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6 justify-between md:justify-end border-t border-slate-100 md:border-t-0 pt-4 md:pt-0">
                                                    <div className="text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl">
                                                        {job.salary_range || 'Thỏa thuận'}
                                                    </div>
                                                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                                        <ChevronRight size={20} />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </section>
                </>
            )}

            {/* PHẦN CHI TIẾT VÀ ỨNG TUYỂN */}
            <div className={`${viewMode !== 'LIST' ? 'pt-24 pb-12' : ''}`}>
                <div className="max-w-6xl mx-auto px-4 text-left">
                    {/* VIEW: CHI TIẾT CÔNG VIỆC (DETAIL - TopCV Style) */}
                    {viewMode === 'DETAIL' && selectedJob && (
                        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                            {/* Nút Quay lại */}
                            <button 
                                onClick={() => { setViewMode('LIST'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                className="mb-6 flex items-center gap-2 text-slate-400 hover:text-emerald-500 font-bold text-xs uppercase tracking-widest transition-colors"
                            >
                                <ChevronRight className="w-4 h-4 rotate-180" /> Quay lại danh sách
                            </button>

                            {/* Header Section */}
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl shadow-slate-200/50 mb-8">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                    <div className="flex-1 space-y-4">
                                        <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight">{selectedJob.jd_title || cleanUUID(selectedJob.position)}</h1>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                            <HeaderInfoCard icon={DollarSign} label="Mức lương" value={selectedJob.salary_range || 'Thỏa thuận'} iconColor="text-emerald-500" bgColor="bg-emerald-50" />
                                            <HeaderInfoCard icon={MapPin} label="Địa điểm" value={selectedJob.office || 'Toàn quốc'} iconColor="text-blue-500" bgColor="bg-blue-50" />
                                            <HeaderInfoCard icon={Clock} label="Kinh nghiệm" value={selectedJob.experience || 'Theo JD'} iconColor="text-amber-500" bgColor="bg-amber-50" />
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                                        <button 
                                            onClick={() => { setViewMode('APPLY'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                            className="px-10 py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-200 uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-2"
                                        >
                                            <Rocket className="w-4 h-4" /> Ứng tuyển ngay
                                        </button>
                                        <button className="px-6 py-5 bg-white hover:bg-slate-50 text-slate-400 font-black rounded-2xl transition-all border border-slate-200 flex items-center justify-center gap-2 uppercase tracking-widest text-[10px]">
                                            <Heart className="w-4 h-4" /> Lưu tin
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Content Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 space-y-8">
                                    <div className="bg-white rounded-[2.5rem] p-8 md:p-14 border border-slate-100 shadow-sm space-y-12">
                                        <DetailSection title="Mô tả công việc" content={selectedJob.jd_description || 'Dữ liệu đang được HR cập nhật...'} />
                                        <DetailSection title="Yêu cầu ứng viên" content={selectedJob.requirements || 'Dữ liệu đang được HR cập nhật...'} borderColor="border-rose-500" />
                                        <DetailSection title="Quyền lợi" content={selectedJob.jd_benefits || 'Dữ liệu đang được HR cập nhật...'} borderColor="border-sky-500" />
                                        
                                        <section className="pt-8 border-t border-slate-100">
                                            <h3 className="text-sm font-black text-slate-800 mb-4 uppercase tracking-widest">Địa điểm làm việc</h3>
                                            <p className="text-sm font-medium text-slate-500 leading-relaxed text-left">{selectedJob.office || 'Thông báo khi phỏng vấn'}</p>
                                        </section>

                                        <div className="pt-8 flex flex-col items-center gap-6">
                                            <p className="text-xs font-bold text-slate-400 italic text-center">Hạn nộp hồ sơ: {selectedJob.deadline ? new Date(selectedJob.deadline).toLocaleDateString('vi-VN') : 'Tuyển liên tục'}</p>
                                            <button 
                                                onClick={() => { setViewMode('APPLY'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                                className="px-16 py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl transition-all shadow-2xl shadow-emerald-200 uppercase tracking-[0.2em] text-xs"
                                            >
                                                Ứng tuyển ngay
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Sidebar */}
                                <div className="space-y-8">
                                    <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-sm sticky top-24">
                                        <h3 className="text-xl font-black text-slate-900 mb-8 tracking-tight">Thông tin chung</h3>
                                        <div className="space-y-8">
                                            <SideInfoItem icon={Target} label="Cấp bậc" value={selectedJob.level || 'Nhân viên'} />
                                            <SideInfoItem icon={Briefcase} label="Hình thức" value={selectedJob.work_type || 'Toàn thời gian'} />
                                            <SideInfoItem icon={Users} label="Số lượng tuyển" value={`${selectedJob.quantity} người`} />
                                            <SideInfoItem icon={Heart} label="Giới tính" value={selectedJob.gender || 'Không yêu cầu'} />
                                            <SideInfoItem icon={GraduationCap} label="Trình độ" value={selectedJob.education || 'Không yêu cầu'} />
                                        </div>

                                         <div className="mt-12 bg-slate-950 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
                                             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-emerald-500/20 transition-all duration-700"></div>
                                             <h3 className="text-lg font-black mb-4 relative z-10 leading-snug">Gia nhập đội ngũ DTK Recruit</h3>
                                             <p className="text-[10px] text-slate-400 font-bold leading-relaxed mb-8 relative z-10 uppercase tracking-widest">
                                                Sẵn sàng cho những tài năng thực thụ.
                                             </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: APPLY FORM */}
                    {viewMode === 'APPLY' && selectedJob && (
                        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
                             <button 
                                onClick={() => { setViewMode('DETAIL'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                className="mb-6 flex items-center gap-2 text-slate-400 hover:text-emerald-500 font-bold text-xs uppercase tracking-widest transition-colors ml-4"
                            >
                                <ChevronRight className="w-4 h-4 rotate-180" /> Quay lại chi tiết
                            </button>

                             <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col md:flex-row">
                                <div className="bg-slate-900 text-white p-12 md:w-2/5 flex flex-col justify-between relative">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-bl-full blur-[100px] -z-0"></div>
                                    <div className="relative z-10">
                                        <p className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-400 mb-6 font-bold">Đơn ứng tuyển</p>
                                        <h1 className="text-3xl font-black leading-tight mb-8 tracking-tight">{cleanUUID(selectedJob.position)}</h1>
                                        
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                                                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400"><MapPin size={20}/></div>
                                                <div className="text-sm font-bold">{selectedJob.office?.split(',')[0] || 'Toàn quốc'}</div>
                                            </div>
                                            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                                                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400"><DollarSign size={20}/></div>
                                                <div className="text-sm font-bold">{selectedJob.salary_range || 'Thỏa thuận'}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                <div className="p-10 md:p-14 md:w-3/5">
                                     <form onSubmit={handleSubmit} className="space-y-8">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-800 uppercase tracking-widest ml-1">Họ tên <span className="text-rose-500">*</span></label>
                                            <input 
                                                type="text" required placeholder="Nguyễn Văn A" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                className="w-full bg-slate-50 border border-slate-200 px-6 py-4 rounded-2xl text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-900" 
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-800 uppercase tracking-widest ml-1">SĐT <span className="text-rose-500">*</span></label>
                                                <input 
                                                    type="tel" required placeholder="09xx..." value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                    className="w-full bg-slate-50 border border-slate-200 px-6 py-4 rounded-2xl text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-900" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-800 uppercase tracking-widest ml-1">Email <span className="text-rose-500">*</span></label>
                                                <input 
                                                    type="email" required placeholder="abc@gmail.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                    className="w-full bg-slate-50 border border-slate-200 px-6 py-4 rounded-2xl text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-900" 
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-800 uppercase tracking-widest ml-1">File hồ sơ (CV) <span className="text-rose-500">*</span></label>
                                            <label className="flex flex-col items-center justify-center w-full min-h-[160px] border-2 border-dashed border-emerald-200 bg-emerald-50/20 hover:bg-emerald-50 rounded-[2.5rem] cursor-pointer transition-all group p-6">
                                                {isUploading ? (
                                                    <div className="flex flex-col items-center gap-2">
                                                        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                                                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Đang tải hồ sơ lên...</p>
                                                    </div>
                                                ) : formData.cv_url ? (
                                                    <div className="flex flex-col items-center gap-2 animate-in zoom-in-95">
                                                        <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg"><FileText size={24}/></div>
                                                        <p className="text-xs font-bold text-slate-700">{uploadedFileName}</p>
                                                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Nhấn để thay đổi file khác</p>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm mb-3 group-hover:scale-110 transition-transform"><Upload size={24}/></div>
                                                        <p className="text-xs font-black text-emerald-800 uppercase tracking-widest text-center">Tải lên PDF/Docx</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">Dung lượng tối đa 10MB</p>
                                                    </>
                                                )}
                                                <input 
                                                    type="file" 
                                                    className="hidden" 
                                                    accept=".pdf,.doc,.docx"
                                                    onChange={handleFileUpload}
                                                    disabled={isUploading}
                                                />
                                            </label>
                                        </div>
                                        <button 
                                            type="submit" 
                                            disabled={isSubmitting || isUploading || !formData.cv_url}
                                            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-200 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-emerald-200 transition-all active:scale-[0.98]"
                                        >
                                            {isSubmitting ? 'Đang gửi hồ sơ...' : 'Nộp Đơn Ứng Tuyển'}
                                        </button>
                                     </form>
                                </div>
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function HeaderInfoCard({ icon: Icon, label, value, iconColor, bgColor }: any) {
    return (
        <div className="flex items-center gap-5 text-left">
            <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center ${iconColor} flex-shrink-0 shadow-sm transition-transform hover:scale-105`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
                <p className="text-sm font-black text-slate-800 leading-none">{value}</p>
            </div>
        </div>
    );
}

function DetailSection({ title, content, borderColor = "border-emerald-500" }: any) {
    return (
        <section className="text-left">
            <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-3">
                <div className={`w-1.5 h-6 ${borderColor.replace('border-', 'bg-')} rounded-full`}></div> {title}
            </h3>
            <div className="text-sm font-medium text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50/30 p-6 rounded-3xl border border-slate-100">
                {content}
            </div>
        </section>
    );
}

function SideInfoItem({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
    return (
        <div className="flex items-center gap-4 text-left">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"><Icon size={18} /></div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                <p className="text-sm font-black text-slate-800">{value}</p>
            </div>
        </div>
    );
}

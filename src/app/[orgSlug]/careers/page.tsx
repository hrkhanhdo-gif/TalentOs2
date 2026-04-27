'use client';

import React, { useState, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import { Ticket, CompanyInfo } from '@/lib/types';
import { careersApi, newsApi } from '@/lib/database';
import JobCard from '@/components/careers/JobCard';
import ApplicationLookupModal from '@/components/careers/ApplicationLookupModal';
import { 
    Search, 
    Filter, 
    Loader2, 
    Sparkles, 
    Globe, 
    Award, 
    Heart,
    Search as SearchIcon
} from 'lucide-react';

export default function DynamicCareersPage() {
    const { orgSlug } = useParams();
    const [company, setCompany] = useState<CompanyInfo | null>(null);
    const [jobs, setJobs] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDept, setSelectedDept] = useState('Tất cả');
    const [isLookupOpen, setIsLookupOpen] = useState(false);
    const [cultureNews, setCultureNews] = useState<any[]>([]);

    useEffect(() => {
        if (orgSlug) {
            loadCompany();
        }
    }, [orgSlug]);

    async function loadCompany() {
        try {
            setIsLoading(true);
            const compData = await careersApi.getCompanyBySlug(orgSlug as string);
            if (!compData) {
                // Nếu không tìm thấy, có thể là do chưa set slug hoặc sai slug
                // Đối với môi trường demo, ta có thể fallback về org_id nào đó hoặc 404
                console.error("Không tìm thấy công ty với slug:", orgSlug);
                return;
            }
            setCompany(compData);
            
            // Tải dữ liệu liên quan đến công ty này
            const [jobsData, cultureData] = await Promise.all([
                careersApi.getPublicJobs(compData.id),
                newsApi.getAll('culture') // Tạm thời vẫn lấy chung nếu news chưa filter by org
            ]);
            
            setJobs(jobsData);
            setCultureNews(cultureData || []);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu Careers:", error);
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading && !company) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 size={40} className="animate-spin text-blue-500" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải trang tuyển dụng...</p>
                </div>
            </div>
        );
    }

    if (!company) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center space-y-6">
                <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center text-slate-200">
                    <Globe size={48} />
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Trang tuyển dụng không tồn tại</h1>
                <p className="text-slate-500 font-bold max-w-sm">Vui lòng kiểm tra lại đường dẫn hoặc liên hệ quản trị viên.</p>
                <a href="/" className="px-8 py-3 bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">Quay về trang chủ</a>
            </div>
        );
    }

    const departments = ['Tất cả', ...Array.from(new Set(jobs.map(j => j.department)))];

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.position.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             job.department.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = selectedDept === 'Tất cả' || job.department === selectedDept;
        return matchesSearch && matchesDept;
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            {/* Nav / Header */}
            <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-8 py-5 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-500 text-white rounded-[1rem] flex items-center justify-center font-black shadow-lg shadow-blue-500/20 rotate-3">
                        {company.name.charAt(0)}
                    </div>
                    <span className="text-sm font-black text-slate-900 uppercase tracking-widest">{company.name} Careers</span>
                </div>
                <div className="flex gap-8 items-center">
                    <a href="#jobs" className="text-xs font-black text-slate-500 uppercase tracking-widest hover:text-blue-500 transition-colors">Vị trí mở</a>
                    <a href="#culture" className="text-xs font-black text-slate-500 uppercase tracking-widest hover:text-blue-500 transition-colors">Văn hóa</a>
                    
                    <button 
                        onClick={() => setIsLookupOpen(true)}
                        className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
                    >
                        <SearchIcon size={14} className="text-blue-500" />
                        Tra cứu hồ sơ
                    </button>
                    
                    <button className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">
                        Ứng tuyển nhanh
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-40 px-8 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-blue-50/50 rounded-full blur-[120px] -z-10"></div>
                
                <div className="max-w-5xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-full shadow-sm">
                        <Sparkles size={14} className="text-blue-500" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gia nhập đội ngũ {company.name}</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
                        Kiến tạo tương lai <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">tại {company.name}</span>
                    </h1>
                    <p className="text-lg text-slate-500 font-bold max-w-2xl mx-auto leading-relaxed italic">
                        Chúng tôi luôn chào đón những tài năng khao khát thử thách và kiến tạo giá trị đột phá.
                    </p>
                    <div className="flex justify-center gap-4 pt-4">
                        <a href="#jobs" className="px-10 py-5 bg-blue-500 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-2xl shadow-blue-500/30 active:scale-95">
                            Khám phá cơ hội
                        </a>
                    </div>
                </div>
            </section>

            {/* Job Board Section */}
            <section id="jobs" className="max-w-7xl mx-auto w-full px-8 pb-32 space-y-12">
                <div className="flex flex-col md:flex-row gap-6 md:items-end justify-between border-b border-slate-200 pb-12">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Vị trí đang tuyển dụng</h2>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Hiện có {filteredJobs.length} vị trí đang chờ đón bạn</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm vị trí..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-11 pr-6 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-full md:w-80 shadow-sm"
                            />
                        </div>
                        <div className="flex bg-white p-1.5 border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
                            {departments.map(dept => (
                                <button
                                    key={dept}
                                    onClick={() => setSelectedDept(dept)}
                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedDept === dept ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}`}
                                >
                                    {dept}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {isLoading ? (
                    <div className="py-40 flex flex-col items-center justify-center gap-4 opacity-50">
                        <Loader2 size={40} className="animate-spin text-blue-500" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải danh sách...</p>
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="py-40 flex flex-col items-center justify-center gap-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                            <Filter size={32} />
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-xl font-black text-slate-900">Không tìm thấy vị trí phù hợp</h3>
                            <p className="text-slate-400 font-bold">Hãy thử thay đổi từ khóa hoặc bộ lọc của bạn.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredJobs.map(job => (
                            <div key={job.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
                                <JobCard job={job} />
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Culture / Value Section */}
            <section id="culture" className="bg-slate-900 py-32 px-8 overflow-hidden rounded-t-[5rem]">
                <div className="max-w-7xl mx-auto space-y-20">
                    <div className="text-center space-y-6">
                        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">Văn hóa & Đội ngũ</h2>
                        <p className="text-slate-400 font-bold text-lg max-w-2xl mx-auto leading-relaxed italic">
                            Tại {company.name}, con người là tài sản quý giá nhất. Chúng tôi cùng nhau học hỏi, cùng nhau phát triển.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-10 rounded-[3rem] space-y-6 hover:bg-white/10 transition-all group">
                            <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Globe size={32} />
                            </div>
                            <h3 className="text-xl font-black text-white tracking-tight">Môi trường Năng động</h3>
                            <p className="text-slate-400 font-bold text-sm leading-relaxed">
                                Quy trình linh hoạt, tôn trọng sự sáng tạo và luôn cập nhật những công nghệ tiên tiến nhất.
                            </p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-10 rounded-[3rem] space-y-6 hover:bg-white/10 transition-all group">
                            <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Award size={32} />
                            </div>
                            <h3 className="text-xl font-black text-white tracking-tight">Phúc lợi Toàn diện</h3>
                            <p className="text-slate-400 font-bold text-sm leading-relaxed">
                                Bảo hiểm cao cấp, đào tạo chuyên sâu, teambuilding thường xuyên và các hoạt động văn hóa đa dạng.
                            </p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-10 rounded-[3rem] space-y-6 hover:bg-white/10 transition-all group">
                            <div className="w-16 h-16 bg-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Heart size={32} />
                            </div>
                            <h3 className="text-xl font-black text-white tracking-tight">Gắn kết & Chia sẻ</h3>
                            <p className="text-slate-400 font-bold text-sm leading-relaxed">
                                Chúng tôi coi trọng tinh thần đồng đội, sẵn sàng hỗ trợ và cùng nhau vượt qua mọi thách thức.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 border-t border-white/5 py-20 px-8 text-center space-y-8">
                <div className="flex items-center justify-center gap-4 grayscale opacity-50">
                    <div className="w-8 h-8 bg-white text-slate-900 rounded-lg flex items-center justify-center font-black">
                        {company.name.charAt(0)}
                    </div>
                    <span className="text-xs font-black text-white uppercase tracking-[0.3em]">{company.name} Engineering</span>
                </div>
                <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">© 2026 {company.name}. Đã đăng ký bản quyền qua TalentOS.</p>
            </footer>

            {/* Lookup Modal */}
            {isLookupOpen && (
                <ApplicationLookupModal 
                    isOpen={isLookupOpen} 
                    onClose={() => setIsLookupOpen(false)}
                    orgId={company.id}
                />
            )}
        </div>
    );
}

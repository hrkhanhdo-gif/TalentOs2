'use client';

import { useState } from 'react';
import { 
    Search, 
    Users, 
    Mail, 
    Phone, 
    User, 
    ArrowRight, 
    Loader2, 
    Database,
    ShieldCheck,
    History
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Candidate } from '@/lib/types';
import Link from 'next/link';

export default function CandidateLookupPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Candidate[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsLoading(true);
        setHasSearched(true);
        try {
            // Tìm kiếm mở rộng: Name, Email, Phone
            const { data, error } = await supabase
                .from('candidates')
                .select('*')
                .or(`name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setResults(data || []);
        } catch (error) {
            console.error("Lỗi tra cứu hồ sơ:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-200">
                    <Search className="w-7 h-7" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tra cứu hồ sơ</h1>
                    <p className="text-slate-500 font-medium">Tìm kiếm nhanh ứng viên bằng Họ tên, Email hoặc Số điện thoại.</p>
                </div>
            </div>

            {/* Search Box Section */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
                
                <form onSubmit={handleSearch} className="max-w-3xl mx-auto space-y-6 relative z-10">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                            <Search className="w-6 h-6 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Nhập Email, Số điện thoại hoặc Họ tên ứng viên..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full pl-16 pr-8 py-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-lg font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all shadow-inner"
                        />
                        <button 
                            type="submit"
                            disabled={isLoading}
                            className="absolute right-3 top-3 bottom-3 px-8 bg-emerald-500 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 active:scale-95 disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Tìm ngay'}
                        </button>
                    </div>

                    <div className="flex flex-wrap justify-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-emerald-500" /> Bảo mật hồ sơ</span>
                        <span className="flex items-center gap-1.5"><Database className="w-3 h-3 text-blue-500" /> Dữ liệu thời gian thực</span>
                        <span className="flex items-center gap-1.5"><History className="w-3 h-3 text-amber-500" /> Lịch sử tương tác</span>
                    </div>
                </form>
            </div>

            {/* Content Area */}
            <div className="space-y-6">
                {!hasSearched && (
                    <div className="py-20 text-center space-y-4 opacity-50">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                            <Users className="w-10 h-10" />
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Nhập từ khóa để bắt đầu tra cứu</p>
                    </div>
                )}

                {isLoading && (
                    <div className="py-20 text-center flex flex-col items-center gap-4">
                        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đang lục tìm trong kho hồ sơ...</p>
                    </div>
                )}

                {hasSearched && !isLoading && results.length === 0 && (
                    <div className="py-20 bg-white rounded-[3rem] border border-dashed border-slate-200 text-center space-y-4">
                        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-300">
                            <Users className="w-10 h-10" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-lg font-black text-slate-900">Không tìm thấy ứng viên</p>
                            <p className="text-sm font-bold text-slate-400 italic">"Thử kiểm tra lại Email hoặc Số điện thoại anh nhé!"</p>
                        </div>
                    </div>
                )}

                {hasSearched && !isLoading && results.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {results.map((candidate) => (
                            <Link 
                                href={`/candidates/${candidate.id}`}
                                key={candidate.id}
                                className="group bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-100 transition-all duration-500 relative flex flex-col h-full"
                            >
                                <div className="space-y-6 flex-1">
                                    <div className="flex justify-between items-start">
                                        <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                                            <User className="w-7 h-7" />
                                        </div>
                                        <span className={`text-[9px] font-black px-3 py-1.5 rounded-full border uppercase tracking-widest ${
                                            candidate.status === 'Hired' ? 'bg-emerald-100 text-emerald-600 border-emerald-200' :
                                            candidate.status === 'Rejected' ? 'bg-rose-100 text-rose-600 border-rose-200' :
                                            'bg-blue-100 text-blue-600 border-blue-200'
                                        }`}>
                                            {candidate.status || 'Mới'}
                                        </span>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                                            {candidate.name}
                                        </h3>
                                        <p className="text-sm font-bold text-slate-500 flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-slate-300" /> {candidate.position || 'Chưa cập nhật'}
                                        </p>
                                    </div>

                                    <div className="space-y-3 pt-4 border-t border-slate-50">
                                        <div className="flex items-center gap-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">
                                            <Mail className="w-4 h-4" /> {candidate.email || 'N/A'}
                                        </div>
                                        <div className="flex items-center gap-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">
                                            <Phone className="w-4 h-4" /> {candidate.phone || 'N/A'}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Bấm để xem chi tiết</span>
                                    <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-500/20 transition-all transform group-hover:translate-x-1">
                                        <ArrowRight size={18} />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

'use client';

import React, { useState, useEffect } from 'react';
import { 
    Search, Copy, ExternalLink, RefreshCcw, 
    Layers, Briefcase, MapPin, Code, Building, 
    History, Save, Trash2, Zap, Settings, Info,
    ChevronDown, X, Check, ArrowRight
} from 'lucide-react';
import { generateLinkedInBooleanLink, generateLinkedInBooleanQuery } from '@/lib/sourcing';
import toast from 'react-hot-toast';

export default function SourcingPage() {
    const [params, setParams] = useState({
        job_title: '',
        skills: '',
        company: '',
        location: 'VN',
        experience: '',
        exclude: ''
    });

    const [generatedQuery, setGeneratedQuery] = useState('');
    const [history, setHistory] = useState<any[]>([]);

    const updateQuery = (newParams = params) => {
        const query = generateLinkedInBooleanQuery(newParams);
        setGeneratedQuery(query);
    };

    useEffect(() => {
        updateQuery();
    }, [params]);

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedQuery);
        toast.success("Đã sao chép câu lệnh Boolean!");
    };

    const handleOpenGoogle = () => {
        const link = generateLinkedInBooleanLink(params);
        window.open(link, '_blank');
        
        // Save to history
        const newHistory = [{ ...params, date: new Date().toISOString() }, ...history.slice(0, 9)];
        setHistory(newHistory);
        localStorage.setItem('sourcing_history', JSON.stringify(newHistory));
    };

    const applyTemplate = (template: any) => {
        setParams(prev => ({ ...prev, ...template }));
        toast.success(`Đã áp dụng mẫu ${template.name || ''}`);
    };

    useEffect(() => {
        const saved = localStorage.getItem('sourcing_history');
        if (saved) setHistory(JSON.parse(saved));
    }, []);

    return (
        <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                        <div className="p-2.5 bg-primary/10 rounded-2xl">
                            <Zap className="w-7 h-7 text-primary animate-pulse" />
                        </div>
                        Boolean Builder <span className="text-primary">Pro</span>
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Công cụ Sourcing ứng viên chuyên nghiệp từ Google X-ray</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setParams({ job_title: '', skills: '', company: '', location: 'VN', experience: '', exclude: '' })}
                        className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold text-xs flex items-center gap-2 transition-all hover:bg-slate-100 rounded-xl"
                    >
                        <RefreshCcw className="w-3.5 h-3.5" />
                        LÀM MỚI
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Side: Inputs */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-8">
                        <div className="space-y-6">
                            {/* Job Title */}
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                    <Briefcase className="w-3 h-3" /> Chức danh (Cách nhau bằng dấu phẩy)
                                </label>
                                <input 
                                    type="text"
                                    value={params.job_title}
                                    onChange={(e) => setParams({...params, job_title: e.target.value})}
                                    placeholder="Vd: Talent Acquisition, HR Manager, Recruiter"
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                {/* Skills */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <Code className="w-3 h-3" /> Kỹ năng / Ngành nghề
                                    </label>
                                    <input 
                                        type="text"
                                        value={params.skills}
                                        onChange={(e) => setParams({...params, skills: e.target.value})}
                                        placeholder="Vd: Fintech, Blockchain..."
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                    />
                                </div>
                                {/* Company */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <Building className="w-3 h-3" /> Công ty cũ (Target)
                                    </label>
                                    <input 
                                        type="text"
                                        value={params.company}
                                        onChange={(e) => setParams({...params, company: e.target.value})}
                                        placeholder="Vd: MoMo, ZaloPay, Shopee"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                {/* Location */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <MapPin className="w-3 h-3" /> Địa điểm
                                    </label>
                                    <input 
                                        type="text"
                                        value={params.location}
                                        onChange={(e) => setParams({...params, location: e.target.value})}
                                        placeholder="Vd: Hồ Chí Minh, Hà Nội, VN"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                    />
                                </div>
                                {/* Experience */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <History className="w-3 h-3" /> Số năm kinh nghiệm (Từ khóa)
                                    </label>
                                    <input 
                                        type="text"
                                        value={params.experience}
                                        onChange={(e) => setParams({...params, experience: e.target.value})}
                                        placeholder="Vd: 3+ years, Senior, Lead"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                    />
                                </div>
                            </div>

                            {/* Exclude */}
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                    <X className="w-3 h-3 text-rose-500" /> Loại trừ từ khóa (VD: Internship, Staff)
                                </label>
                                <input 
                                    type="text"
                                    value={params.exclude}
                                    onChange={(e) => setParams({...params, exclude: e.target.value})}
                                    placeholder="Vd: Internship, Student, Trainee"
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-slate-700 font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Presets */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { name: 'Fintech', job_title: 'Talent Acquisition, Recruitment', skills: 'Fintech, Payment, Banking', company: 'MoMo, ZaloPay, VNPay' },
                            { name: 'IT Staffing', job_title: 'Java Developer, Backend Engineer', skills: 'Spring Boot, Microservices', location: 'HN, HCM' },
                            { name: 'Sales Manager', job_title: 'Sales Manager, BD Manager', skills: 'B2B, SaaS', experience: '5+ years' }
                        ].map((t) => (
                            <button 
                                key={t.name}
                                onClick={() => applyTemplate(t)}
                                className="p-4 bg-white border border-slate-100 rounded-[1.5rem] hover:border-primary/30 hover:shadow-lg transition-all text-left group"
                            >
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-primary transition-colors">{t.name}</div>
                                <div className="text-xs font-bold text-slate-600 truncate">{t.job_title}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Side: Result */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                        
                        <div className="relative z-10 flex flex-col h-full space-y-6">
                            <div className="flex justify-between items-center">
                                <h2 className="text-lg font-black tracking-tight">Generated Boolean</h2>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={handleCopy}
                                        className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                                        title="Copy to clipboard"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 min-h-[200px] p-6 bg-black/40 rounded-2xl font-mono text-sm leading-relaxed break-all border border-white/5 selection:bg-primary selection:text-white">
                                {generatedQuery}
                            </div>

                            <button 
                                onClick={handleOpenGoogle}
                                className="w-full py-5 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl shadow-primary/30 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 group"
                            >
                                <Search className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                MỞ KẾT QUẢ TRÊN GOOGLE
                                <ArrowRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>

                    {/* History */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 p-8">
                        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <History className="w-3.5 h-3.5" /> Lịch sử tìm kiếm gần đây
                        </h3>
                        <div className="space-y-3">
                            {history.length === 0 ? (
                                <div className="py-8 text-center text-slate-400 text-xs font-bold italic">Chưa có lịch sử nào</div>
                            ) : history.map((h, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setParams(h)}
                                    className="w-full p-3 bg-slate-50 hover:bg-primary/5 border border-transparent hover:border-primary/10 rounded-xl transition-all text-left flex justify-between items-center group"
                                >
                                    <div className="truncate pr-4">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">{new Date(h.date).toLocaleString()}</div>
                                        <div className="text-xs font-extrabold text-slate-700 truncate">{h.job_title || 'Tất cả vị trí'}</div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Pro Tips */}
                    <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                        <h4 className="flex items-center gap-2 text-amber-800 font-black text-xs uppercase mb-2">
                            <Info className="w-4 h-4" /> Boolean Pro Tips
                        </h4>
                        <ul className="space-y-2">
                            {[
                                "Dùng dấu phẩy giữa các từ đồng nghĩa (HR, Recruiter)",
                                "Site:linkedin.com/in chỉ tìm profile cá nhân",
                                "Tránh dùng OR trong ngoặc kép \"Zalo OR Momo\" là sai",
                                "Sử dụng Location variations để tối ưu vùng miền"
                            ].map((tip, i) => (
                                <li key={i} className="text-xs text-amber-700 font-medium flex gap-2">
                                    <div className="w-1 h-1 bg-amber-400 rounded-full mt-1.5 flex-shrink-0"></div>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

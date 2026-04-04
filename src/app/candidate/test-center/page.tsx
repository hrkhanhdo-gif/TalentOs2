'use client';

import React, { useState, useEffect } from 'react';
import { 
    Brain, Search, Zap, 
    ArrowRight, Clock, Award,
    Code, BarChart, Users,
    Loader2, Sparkles
} from 'lucide-react';
import { testApi } from '@/lib/database';
import Link from 'next/link';

export default function TestCenterPage() {
    const [templates, setTemplates] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadPublicTemplates();
    }, []);

    const loadPublicTemplates = async () => {
        try {
            // Fetch public test templates
            const data = await testApi.getAllTemplates(); // I'll assume all are public for this MVP
            setTemplates(data || []);
        } catch (error) {
            console.error("Failed to load templates", error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredTemplates = templates.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-blue-100">
            {/* Hero Section */}
            <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-blue-900 text-white pt-20 pb-32 px-6 relative overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none"></div>
                <div className="max-w-6xl mx-auto relative z-10 text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-6 py-2 bg-blue-500/20 backdrop-blur-md rounded-full border border-blue-400/30 text-blue-300 text-[10px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-top-4 duration-700">
                        <Sparkles size={14} /> Tự động hóa sự nghiệp của bạn
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none animate-in fade-in slide-in-from-bottom-8 duration-700">
                        TALENT<span className="text-blue-500">TEST</span> CENTER
                    </h1>
                    <p className="text-blue-100/60 text-lg max-w-2xl mx-auto font-medium animate-in fade-in slide-in-from-bottom-12 duration-1000">
                        Khám phá và khẳng định năng lực của bạn thông qua các bài test chuyên sâu được thiết kế bởi đội ngũ chuyên gia hàng đầu.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 -mt-20 relative z-20 pb-20">
                {/* Search & Filter Bar */}
                <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-white flex flex-col md:flex-row gap-4 items-center mb-12 animate-in zoom-in-95 duration-500">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm bài test (Ví dụ: React, SQL, Logic...)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-16 pr-8 py-5 bg-slate-50 border-none rounded-[1.8rem] text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                        />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        {['Tất cả', 'Technical', 'Behavioral', 'Logic'].map(cat => (
                            <button key={cat} className="px-6 py-5 bg-slate-50 text-slate-400 rounded-[1.8rem] text-xs font-black uppercase tracking-widest hover:bg-blue-50 hover:text-blue-600 transition-all active:scale-95">
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Test Cards Grid */}
                {isLoading ? (
                    <div className="flex justify-center p-20">
                        <Loader2 className="animate-spin text-blue-500" size={48} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredTemplates.map((tpl, i) => (
                            <div 
                                key={tpl.id}
                                className="bg-white rounded-[3rem] p-8 shadow-xl shadow-slate-200/40 border border-slate-50 group hover:shadow-2xl hover:translate-y-[-8px] transition-all duration-500 flex flex-col h-full animate-in fade-in slide-in-from-bottom-8"
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <div className="space-y-6 flex-1">
                                    <div className="flex justify-between items-start">
                                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-[1.5rem] flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                            {tpl.name.includes('Code') ? <Code size={32} /> : tpl.name.includes('Logic') ? <Brain size={32} /> : <BarChart size={32} />}
                                        </div>
                                        <span className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[9px] font-black uppercase tracking-tighter">
                                            Level: Medium
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">{tpl.name}</h3>
                                        <p className="text-xs text-slate-400 font-bold leading-relaxed line-clamp-3">
                                            {tpl.description || "Bài đánh giá toàn diện về kỹ năng và tư duy thực chiến dành cho ứng viên tiềm năng."}
                                        </p>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500">
                                            <Clock size={14} className="text-blue-500" /> {tpl.duration_minutes} PHÚT
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500">
                                            <Users size={14} className="text-emerald-500" /> 1.2k+ LƯỢT THI
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8 mt-auto border-t border-slate-50">
                                    <button className="w-full py-5 bg-slate-900 text-white rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10 group-hover:shadow-blue-200 active:scale-95">
                                        Bắt đầu thi <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="max-w-6xl mx-auto px-6 py-20 border-t border-slate-100 flex flex-col items-center gap-8 opacity-50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-xl"></div>
                    <span className="text-lg font-black text-slate-300">TalentOS</span>
                </div>
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">© 2027 NEXT-GEN RECRUITMENT INTELLIGENCE</p>
            </footer>
        </div>
    );
}

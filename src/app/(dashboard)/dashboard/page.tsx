'use client';

import { useState, useEffect } from 'react';
import {
    Users, Briefcase, TrendingUp, Clock, 
    ArrowUpRight, MoreVertical, Loader2, 
    Calendar, ChevronRight, BarChart3, 
    Filter, Target, Zap, Download
} from 'lucide-react';
import { candidateApi, ticketApi, analyticsApi } from '@/lib/database';
import { Candidate, Ticket } from '@/lib/types';
import Link from 'next/link';
import { useAppContext } from '@/context/AppContext';

export default function DashboardPage() {
    const { t, language } = useAppContext();
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState<any>(null);
    const [funnel, setFunnel] = useState<any[]>([]);
    const [sources, setSources] = useState<any[]>([]);
    const [latestCandidates, setLatestCandidates] = useState<Candidate[]>([]);
    const [importantTickets, setImportantTickets] = useState<Ticket[]>([]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [
                summary, 
                funnelData, 
                sourceData, 
                allCandidates, 
                allTickets
            ] = await Promise.all([
                analyticsApi.getSummary(),
                analyticsApi.getFunnel(),
                analyticsApi.getSourceMetrics(),
                candidateApi.getAll(),
                ticketApi.getAll()
            ]);

            setMetrics(summary);
            setFunnel(funnelData);
            setSources(sourceData);
            setLatestCandidates(allCandidates.slice(0, 5));
            setImportantTickets(allTickets.filter(t => t.status === 'Approved').slice(0, 3));

        } catch (error) {
            console.error("Dashboard Load Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4 text-slate-400 ">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-xs font-black uppercase tracking-[0.2em]">{t('syncing')}</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header Section */}
            <div className="flex justify-between items-end">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight lowercase first-letter:uppercase">Dashboard</h1>
                    <p className="text-slate-500 font-medium">Chào mừng trở lại, Admin! Hệ thống đang vận hành với hiệu suất tối ưu.</p>
                </div>
                <div className="flex gap-4">
                     <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
                        <Calendar size={14} /> 30 ngày qua
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:opacity-90 active:scale-95 transition-all">
                        <Download size={14} /> Xuất báo cáo
                    </button>
                </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Tổng ứng viên"
                    value={metrics?.total || 0}
                    change={`+${metrics?.new30d || 0}`}
                    isPositive={true}
                    icon={<Users className="w-6 h-6 text-blue-600" />}
                    bgColor="bg-blue-50"
                />
                <StatCard
                    title="Dự án đang tuyển"
                    value={importantTickets.length}
                    change="Online"
                    isPositive={true}
                    icon={<Briefcase className="w-6 h-6 text-indigo-600" />}
                    bgColor="bg-indigo-50"
                />
                <StatCard
                    title="Tỷ lệ Offer"
                    value={`${metrics?.offerRate || 0}%`}
                    change="+2.4%"
                    isPositive={true}
                    icon={<Target className="w-6 h-6 text-emerald-600" />}
                    bgColor="bg-emerald-50"
                />
                <StatCard
                    title="Đã tuyển (Hired)"
                    value={metrics?.hired || 0}
                    change="Sẵn sàng"
                    isPositive={true}
                    icon={<Zap className="w-6 h-6 text-amber-600" />}
                    bgColor="bg-amber-50"
                />
            </div>

            {/* Analytics Section: Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pipeline Funnel */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Phễu chuyển đổi Pipeline</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Hành trình ứng viên thực tế</p>
                        </div>
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                             <BarChart3 size={24} />
                        </div>
                    </div>
                    
                    <div className="space-y-5">
                        {funnel.map((step, idx) => (
                            <FunnelStep 
                                key={step.label} 
                                label={step.label} 
                                count={step.count} 
                                percent={step.percent} 
                                color={idx === 0 ? "bg-slate-200" : idx === 4 ? "bg-primary" : "bg-blue-400"} 
                            />
                        ))}
                    </div>
                </div>

                {/* Source Efficiency */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                         <div>
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Hiệu quả nguồn ứng viên</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Phân bổ nguồn lực tối ưu</p>
                        </div>
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                             <Filter size={24} />
                        </div>
                    </div>
                    
                    <div className="flex-1 space-y-8">
                        {sources.length > 0 ? sources.map((s, i) => (
                            <SourceRow 
                                key={s.name} 
                                name={s.name} 
                                count={s.value} 
                                max={Math.max(...sources.map(s => s.value))}
                                color={i === 0 ? "bg-[#0077b5]" : "bg-primary"} 
                            />
                        )) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
                                <Zap size={48} className="opacity-20" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Đang chờ tích hợp dữ liệu nguồn...</p>
                            </div>
                        )}
                    </div>
                    
                    <div className="mt-10 pt-6 border-t border-slate-50 flex items-center justify-center gap-2">
                         <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cập nhật tự động theo thời gian thực</p>
                    </div>
                </div>
            </div>

            {/* Operational Section: Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Latest Candidates */}
                <div className="lg:col-span-3 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                             <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Hồ sơ mới nhất</h3>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Cơ hội vàng cho pipeline</p>
                        </div>
                        <Link href="/candidates" className="px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest transition-all">
                            Xem tất cả
                        </Link>
                    </div>
                    
                    <div className="space-y-3">
                        {latestCandidates.map((candidate) => (
                            <Link 
                                key={candidate.id} 
                                href={`/candidates/${candidate.id}`}
                                className="flex items-center justify-between p-4 bg-slate-50/30 hover:bg-slate-50 rounded-[1.5rem] border border-transparent hover:border-slate-100 transition-all group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white text-primary rounded-2xl flex items-center justify-center font-black text-xs shadow-sm group-hover:scale-110 transition-transform">
                                        {candidate.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{candidate.name}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                            {candidate.position || "Vị trí chưa cập nhật"} • {new Date(candidate.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="bg-primary/10 text-primary text-[9px] font-black uppercase px-3 py-1.5 rounded-full tracking-widest">
                                        {candidate.status || "Mới"}
                                    </span>
                                    <ChevronRight size={16} className="text-slate-200 group-hover:text-primary transition-all" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Focus Projects */}
                <div className="lg:col-span-2 bg-slate-900 text-white p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden flex flex-col">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 blur-[80px] -mr-24 -mt-24 rounded-full"></div>
                    
                    <div className="relative z-10 flex flex-col h-full">
                        <div className="mb-10">
                            <h3 className="text-lg font-black uppercase tracking-tight">Dự án trọng điểm</h3>
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">Cần tập trung nguồn lực</p>
                        </div>
                        
                        <div className="flex-1 space-y-10">
                            {importantTickets.map((ticket) => (
                                <div key={ticket.id} className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-base font-black tracking-tight">{ticket.position}</p>
                                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-0.5">{ticket.department}</p>
                                        </div>
                                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">Target: {ticket.quantity}</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: '65%' }}></div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></div>
                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Đang phỏng vấn tầng 2</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="mt-10 w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2">
                            Quản lý dự án <ArrowUpRight size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, isPositive, icon, bgColor }: any) {
    return (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-2 group cursor-default">
            <div className="flex items-center justify-between mb-6">
                <div className={`w-14 h-14 ${bgColor} rounded-[1.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                    {icon}
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${isPositive ? 'text-primary' : 'text-rose-500'}`}>
                    {isPositive && change.startsWith('+') ? <ArrowUpRight className="w-4 h-4" /> : null}
                    {change}
                </div>
            </div>
            <p className="text-4xl font-black text-slate-800 tracking-tighter mb-1">{value}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{title}</p>
        </div>
    );
}

function FunnelStep({ label, count, percent, color }: any) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-400">
                <span>{label}</span>
                <span className="text-slate-800">{count} hồ sơ</span>
            </div>
            <div className="relative h-12 bg-slate-50/50 rounded-2xl overflow-hidden border border-slate-100/50">
                <div className={`absolute top-0 left-0 h-full ${color} opacity-80 rounded-r-2xl transition-all duration-1000`} style={{ width: percent }}>
                    <div className="h-full w-full flex items-center pl-6">
                        <span className="text-[10px] font-black text-white drop-shadow-sm">{percent}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SourceRow({ name, count, max, color }: any) {
    const width = max > 0 ? (count / max) * 100 : 0;
    return (
        <div className="flex items-center gap-6 group">
            <div className="w-28 text-[11px] font-black text-slate-400 uppercase tracking-widest truncate group-hover:text-slate-800 transition-colors">{name}</div>
            <div className="flex-1 h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100 shadow-inner">
                <div className={`h-full ${color} rounded-full transition-all duration-1000 group-hover:opacity-80`} style={{ width: `${width}%` }}></div>
            </div>
            <div className="w-14 text-xs font-black text-slate-800 text-right tabular-nums">{count}</div>
        </div>
    );
}

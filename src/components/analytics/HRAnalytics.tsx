'use client';

import React, { useState, useEffect } from 'react';
import { 
    BarChart3, TrendingUp, Users, 
    Target, Clock, ArrowUpRight,
    Filter, Download, Calendar, Loader2
} from 'lucide-react';
import { analyticsApi } from '@/lib/database';

export default function HRAnalytics() {
    const [isLoading, setIsLoading] = useState(true);
    const [metrics, setMetrics] = useState<any>(null);
    const [funnel, setFunnel] = useState<any[]>([]);
    const [sources, setSources] = useState<any[]>([]);
    const [timeToHire, setTimeToHire] = useState(0);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [summaryData, funnelData, sourceData, avgTime] = await Promise.all([
                analyticsApi.getSummary(),
                analyticsApi.getFunnel(),
                analyticsApi.getSourceMetrics(),
                analyticsApi.getTimeToHire()
            ]);
            setMetrics(summaryData);
            setFunnel(funnelData);
            setSources(sourceData);
            setTimeToHire(avgTime);
        } catch (error) {
            console.error("Error loading analytics:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Đang tổng hợp dữ liệu thời gian thực...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight lowercase first-letter:uppercase">Phân tích Nhân sự</h1>
                    <p className="text-slate-500 font-medium mt-2">Dữ liệu thời gian thực giúp tối ưu hóa quy trình tuyển dụng của bạn.</p>
                </div>
                <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black shadow-sm hover:shadow-md transition-all">
                        <Calendar size={16} /> 30 ngày qua
                    </button>
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-black shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
                        <Download size={16} /> Xuất báo cáo
                    </button>
                </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <MetricCard 
                    label="Tổng hồ sơ" 
                    value={metrics?.total || 0} 
                    change={`+${metrics?.new30d || 0}`} 
                    icon={Users} 
                    color="text-blue-600" 
                    bg="bg-blue-50"
                />
                <MetricCard 
                    label="Tỷ lệ Offer" 
                    value={`${metrics?.offerRate || 0}%`} 
                    change="+2.4%" 
                    icon={Target} 
                    color="text-emerald-600" 
                    bg="bg-emerald-50"
                />
                <MetricCard 
                    label="Time-to-Hire" 
                    value={`${timeToHire} ngày`} 
                    change="-3 ngày" 
                    icon={Clock} 
                    color="text-amber-600" 
                    bg="bg-amber-50"
                />
                <MetricCard 
                    label="Hired (Tổng)" 
                    value={metrics?.hired || 0} 
                    change="+5%" 
                    icon={TrendingUp} 
                    color="text-primary" 
                    bg="bg-primary/10"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pipeline Conversion */}
                <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Phễu chuyển đổi Pipeline</h3>
                        <BarChart3 className="text-slate-400" size={20} />
                    </div>
                    
                    <div className="space-y-4">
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
                <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Hiệu quả nguồn ứng viên</h3>
                        <Filter className="text-slate-400" size={20} />
                    </div>
                    
                    <div className="space-y-6">
                        {sources.length > 0 ? sources.map((s, i) => (
                            <SourceRow 
                                key={s.name} 
                                name={s.name} 
                                count={s.value} 
                                max={Math.max(...sources.map(s => s.value))}
                                color={i === 0 ? "bg-[#0077b5]" : "bg-primary"} 
                            />
                        )) : (
                            <div className="h-40 flex items-center justify-center text-slate-300 font-bold uppercase text-[10px] tracking-widest">
                                Chưa có dữ liệu nguồn
                            </div>
                        )}
                    </div>
                    
                    <div className="pt-4 border-t border-slate-50 italic text-slate-400 text-xs text-center font-medium">
                        Dữ liệu được cập nhật tự động dựa trên hồ sơ ứng viên.
                    </div>
                </div>
            </div>

            {/* Bottom Section: Recent Trends */}
            <div className="bg-slate-900 text-white p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] -mr-32 -mt-32 rounded-full"></div>
                <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight tracking-tight lowercase first-letter:uppercase">Chiến dịch tuyển dụng đạt hiệu suất kỷ lục!</h2>
                        <p className="text-white/60 font-medium mt-2 max-w-md">Tỷ lệ hồ sơ đạt yêu cầu từ chiến dịch AI Sourcing đã tăng hiệu quả vận hành trung bình lên 25%.</p>
                    </div>
                    <button className="px-8 py-4 bg-white text-slate-900 rounded-[2rem] font-black shadow-xl hover:scale-105 transition-all uppercase text-xs tracking-widest">
                        Xem chi tiết chiến dịch
                    </button>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ label, value, change, icon: Icon, color, bg }: any) {
    return (
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg hover:shadow-xl transition-all cursor-default group">
            <div className="flex items-center justify-between mb-4">
                <div className={`${bg} ${color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
                    <Icon size={24} />
                </div>
                <div className={`px-2 py-1 rounded-lg text-[10px] font-black ${change.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {change}
                </div>
            </div>
            <h4 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{label}</h4>
            <div className="text-3xl font-black text-slate-800 tracking-tighter mt-1">{value}</div>
        </div>
    );
}

function FunnelStep({ label, count, percent, color }: any) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-400">
                <span>{label}</span>
                <span className="text-slate-800">{count} hồ sơ</span>
            </div>
            <div className="relative h-10 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
                <div className={`absolute top-0 left-0 h-full ${color} opacity-80 rounded-r-2xl transition-all duration-1000`} style={{ width: percent }}>
                    <div className="h-full w-full flex items-center pl-4">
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
        <div className="flex items-center gap-4">
            <div className="w-24 text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{name}</div>
            <div className="flex-1 h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${width}%` }}></div>
            </div>
            <div className="w-12 text-[10px] font-black text-slate-800 text-right">{count}</div>
        </div>
    );
}

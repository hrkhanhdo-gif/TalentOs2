'use client';

import React, { useState, useEffect } from 'react';
import { 
    BarChart3, TrendingUp, Clock, Users, 
    ArrowRight, ArrowDownRight, ArrowUpRight,
    Filter, Calendar, Download, RefreshCcw,
    Target, Zap, Briefcase
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

export default function PipelineAnalytics() {
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState<any[]>([]);
    const [timeRange, setTimeRange] = useState('30d');

    useEffect(() => {
        loadMetrics();
    }, [timeRange]);

    const loadMetrics = async () => {
        setLoading(true);
        try {
            // Lấy dữ liệu từ View đã tạo trong SQL (V12)
            const { data, error } = await supabase
                .from('view_application_time_metrics')
                .select('*');
            
            if (error) throw error;
            setMetrics(data || []);
        } catch (error) {
            console.error("Failed to load metrics:", error);
            toast.error("Lỗi khi tải dữ liệu Analytics");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Pipeline Analytics</h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Dữ liệu thời gian dừng (Time-in-Stage) & Tỉ lệ chuyển đổi</p>
                </div>
                <div className="flex gap-3">
                    <select 
                        value={timeRange} 
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/10"
                    >
                        <option value="7d">7 ngày qua</option>
                        <option value="30d">30 ngày qua</option>
                        <option value="90d">Quý này</option>
                    </select>
                    <button onClick={loadMetrics} className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-all">
                        <RefreshCcw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard 
                    title="Time to Hire" 
                    value="18 ngày" 
                    trend="+2 ngày" 
                    trendType="negative"
                    icon={Clock}
                    color="emerald"
                />
                <StatCard 
                    title="Conversion Rate" 
                    value="12.5%" 
                    trend="+1.2%" 
                    trendType="positive"
                    icon={TrendingUp}
                    color="blue"
                />
                <StatCard 
                    title="Drop-off Rate" 
                    value="45%" 
                    trend="-3%" 
                    trendType="positive"
                    icon={ArrowDownRight}
                    color="rose"
                />
                <StatCard 
                    title="Avg. Interview Score" 
                    value="4.2/5" 
                    trend="+0.1" 
                    trendType="positive"
                    icon={Zap}
                    color="amber"
                />
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Time-in-Stage Chart */}
                <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                            <BarChart3 className="text-emerald-500" size={18} /> Time-in-Stage (Days)
                        </h3>
                        <Download size={16} className="text-slate-300 cursor-pointer hover:text-slate-500" />
                    </div>
                    
                    <div className="space-y-6">
                        {['Screening', 'Technical Interview', 'Manager Review', 'Offer'].map((stage, i) => (
                            <div key={stage} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                    <span>{stage}</span>
                                    <span>{3 + i} Days</span>
                                </div>
                                <div className="h-3 bg-slate-50 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                                        style={{ width: `${(3 + i) * 10}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Drop-off funnel */}
                <div className="bg-slate-900 p-8 rounded-[3rem] shadow-xl text-white">
                    <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                        <Target className="text-blue-400" size={18} /> Recruitment Funnel
                    </h3>
                    
                    <div className="space-y-4">
                        <FunnelStep label="Applications" count={1240} percent={100} color="blue" />
                        <FunnelStep label="Qualified" count={450} percent={36} color="indigo" />
                        <FunnelStep label="Interviews" count={120} percent={9} color="violet" />
                        <FunnelStep label="Offers" count={15} percent={1.2} color="emerald" />
                    </div>
                </div>
            </div>

            {/* Bottom Section: Sources & Talent Pool */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl">
                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] mb-8">Pipeline by Project</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                    <th className="pb-4">Project Name</th>
                                    <th className="pb-4 text-center">Active</th>
                                    <th className="pb-4 text-center">Conversion</th>
                                    <th className="pb-4 text-right">Trend</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {[
                                    { name: 'Senior React Dev', active: 42, conv: '15%', trend: '+3%' },
                                    { name: 'Product Designer', active: 28, conv: '8%', trend: '-1%' },
                                    { name: 'Marketing Manager', active: 15, conv: '22%', trend: '+5%' }
                                ].map((row, i) => (
                                    <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="py-4 font-bold text-slate-700 text-sm flex items-center gap-3">
                                            <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors">
                                                <Briefcase size={14} />
                                            </div>
                                            {row.name}
                                        </td>
                                        <td className="py-4 text-center font-black text-slate-900 text-xs">{row.active}</td>
                                        <td className="py-4 text-center">
                                            <span className="bg-emerald-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black">{row.conv}</span>
                                        </td>
                                        <td className="py-4 text-right text-[10px] font-black text-emerald-500">{row.trend}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-indigo-600 p-8 rounded-[3rem] shadow-xl text-white flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-white/10 rounded-[2rem] flex items-center justify-center mb-6">
                        <Users size={32} />
                    </div>
                    <h4 className="text-2xl font-black mb-2 uppercase tracking-tight">Talent Pool</h4>
                    <p className="text-indigo-100 text-xs font-bold mb-6">Bạn có 2,450 ứng viên tiềm năng trong kho dữ liệu</p>
                    <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                        Xem danh sách
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, trend, trendType, icon: Icon, color }: any) {
    const colorClasses: any = {
        emerald: "text-emerald-500 bg-emerald-50",
        blue: "text-blue-500 bg-blue-50",
        rose: "text-rose-500 bg-rose-50",
        amber: "text-amber-500 bg-amber-50"
    };

    return (
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${colorClasses[color]} group-hover:scale-110 transition-transform`}>
                    <Icon size={20} />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${trendType === 'positive' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {trend}
                </span>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
            <h4 className="text-2xl font-black text-slate-900 mt-1">{value}</h4>
        </div>
    );
}

function FunnelStep({ label, count, percent, color }: any) {
    const colorClasses: any = {
        blue: "bg-blue-500 shadow-blue-500/20",
        indigo: "bg-indigo-500 shadow-indigo-500/20",
        violet: "bg-purple-500 shadow-purple-500/20",
        emerald: "bg-emerald-500 shadow-emerald-500/20"
    };

    return (
        <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/50">
                <span>{label}</span>
                <span>{count}</span>
            </div>
            <div className="h-12 bg-white/5 rounded-2xl flex items-center px-4 relative overflow-hidden group">
                <div 
                    className={`absolute left-0 top-0 bottom-0 ${colorClasses[color]} transition-all duration-1000 shadow-lg`}
                    style={{ width: `${percent}%` }}
                ></div>
                <span className="relative z-10 text-[10px] font-black text-white">{percent}%</span>
            </div>
        </div>
    );
}

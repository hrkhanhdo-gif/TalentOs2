import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import { analyticsApi } from '@/lib/database';

export function CandidateFunnelCharts() {
  const [funnelData, setFunnelData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await analyticsApi.getFunnel();
        // The getFunnel returns {label, count, percent}. 
        // We need to map it to the visual structure with colors.
        const colors = [
          'bg-teal-400', 'bg-teal-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-purple-600'
        ];
        
        const mappedData = data.map((item, idx) => ({
          stage: item.label.toUpperCase(),
          count: item.count,
          rate: parseInt(item.percent),
          color: colors[idx % colors.length],
          // Calculate drop rates from API data
          drop: idx > 0 ? data[idx-1].count - item.count : 0
        }));
        
        setFunnelData(mappedData);
      } catch (error) {
        console.error("Error loading funnel data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center">Đang tải dữ liệu phễu...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="glass-card p-8">
        <h3 className="text-slate-800 font-bold mb-8 uppercase text-center text-lg tracking-tight">
          PHỄU CHUYỂN ĐỔI PIPELINE
        </h3>
        <div className="flex flex-col gap-[2px] items-center w-full relative">
          {funnelData.length > 0 ? funnelData.map((item, idx) => {
             const topWidthStr = `${100 - idx * 10}%`;
             return (
               <div key={item.stage} className="flex items-center w-full min-h-[60px] group">
                 <div className="flex-1 text-right pr-6 flex flex-col justify-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.stage}</span>
                    <span className="text-2xl font-black text-slate-800 leading-none my-1">{item.count}</span>
                    {item.drop > 0 && <span className="text-xs font-bold text-red-500">-{item.drop} loại</span>}
                 </div>
                 
                 <div className="w-[40%] flex justify-center">
                    <div 
                       className={`h-[60px] ${item.color} transition-all duration-300 group-hover:brightness-110`}
                       style={{ 
                         width: topWidthStr,
                         clipPath: 'polygon(0% 0%, 100% 0%, calc(100% - 5%) 100%, 5% 100%)'
                       }}
                    >
                    </div>
                 </div>

                 <div className="flex-1 pl-6 flex items-center">
                    <div className={`px-4 py-1 rounded-full border bg-white flex items-center gap-1 shadow-sm ${idx < 3 ? 'border-green-200' : idx < 5 ? 'border-blue-200' : 'border-purple-200'}`}>
                        <span className={`text-sm font-black ${idx < 3 ? 'text-green-600' : idx < 5 ? 'text-blue-600' : 'text-purple-600'}`}>{item.rate}%</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Rate</span>
                    </div>
                 </div>
               </div>
             )
          }) : (
            <div className="text-slate-400 italic py-20">Không có dữ liệu ứng viên</div>
          )}
        </div>
      </div>

      <div className="glass-card p-8">
        <h3 className="text-slate-800 font-bold mb-4 uppercase text-center text-lg tracking-tight">
          Phễu Thất Thoát (Drop-off Rate)
        </h3>
        <div className="chart-container-large h-full min-h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={funnelData}
              margin={{ top: 20, right: 30, left: 0, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#334155' }} angle={-25} textAnchor="end" />
              <YAxis domain={[0, 'dataMax + 10']} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{fill: '#f1f5f9'}} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="count" name="SL Tham Gia" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40}>
                <LabelList dataKey="count" position="top" fill="#64748b" fontSize={11} />
              </Bar>
              <Bar dataKey="drop" name="SL Bị Loại" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40}>
                <LabelList dataKey="drop" position="top" fill="#b91c1c" fontSize={11} fontWeight="bold" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}


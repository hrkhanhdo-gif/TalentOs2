'use client';

import React from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { WorkforcePlan } from '@/lib/types';
import { TrendingUp, Users, DollarSign, AlertTriangle } from 'lucide-react';

interface Props {
  plans: WorkforcePlan[];
}

export function WorkforceDashboard({ plans }: Props) {
  const months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
  
  // Aggregate data for charts
  const monthlyData = months.map((monthStr, mIdx) => {
    let totalPlanned = 0;
    let totalActual = 0;
    let totalCost = 0;
    let totalGap = 0;

    plans.forEach(p => {
      const planned = p.planned_headcount[mIdx] || 0;
      const actual = p.actual_headcount[mIdx] || 0;
      totalPlanned += planned;
      totalActual += actual;
      totalCost += planned * p.cost_per_head;
      
      const gap = planned - actual;
      if (gap > 0) totalGap += gap; // Missing headcount
    });

    return {
      month: monthStr,
      planned: totalPlanned,
      actual: totalActual,
      gap: totalGap,
      cost: totalCost
    };
  });

  const overallPlanned = monthlyData[11].planned;
  const overallActual = monthlyData[11].actual;
  const totalOpenGaps = monthlyData.reduce((acc, curr) => acc + curr.gap, 0); // Not purely accurate but simple indicator
  const avgMonthlyCost = monthlyData.reduce((acc, curr) => acc + curr.cost, 0) / 12;

  const formatCurrency = (value: number) => {
    if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)} Tỷ`;
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)} Tr`;
    return `${value}`;
  };

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Plan Tổng (T12)</p>
            <p className="text-2xl font-black text-slate-800">{overallPlanned} NS</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
             <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Thực tế (Hiện tại)</p>
            <p className="text-2xl font-black text-slate-800">{overallActual} NS</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
             <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gap Tuyển Dụng</p>
            <p className="text-2xl font-black text-red-600">{totalOpenGaps} Đơn vị</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
             <DollarSign size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quỹ Lương (Hàng Tháng)</p>
            <p className="text-2xl font-black text-emerald-600">{formatCurrency(avgMonthlyCost)}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Headcount Trend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase mb-6 flex items-center justify-between">
            Tăng trưởng Headcount
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded">Plan vs Actual</span>
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Legend iconType="circle" wrapperStyle={{fontSize: '12px'}} />
                <Line type="monotone" dataKey="planned" name="Tuyển dụng dự kiến (Plan)" stroke="#2563eb" strokeWidth={3} dot={{r: 4}} />
                <Line type="monotone" dataKey="actual" name="Nhân sự thực tế (Actual)" stroke="#475569" strokeWidth={3} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Gap Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase mb-6 flex items-center justify-between">
            Áp lực Tuyển dụng (Hiring Need)
            <span className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded">Gap &gt; 0</span>
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="gap" name="Nhu cầu tuyển dụng (NS)" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

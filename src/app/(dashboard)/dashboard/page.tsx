'use client';

import React from 'react';
import '@/app/(dashboard)/dashboard.css';
import { SummaryMetricsRow } from '@/components/dashboard/SummaryMetricsRow';
import { CandidateFunnelCharts } from '@/components/dashboard/CandidateFunnelCharts';
import { RecruitmentKPICharts } from '@/components/dashboard/RecruitmentKPICharts';
import { BranchStats } from '@/components/dashboard/BranchStats';
import { HiringPerformanceCharts } from '@/components/dashboard/HiringPerformanceCharts';
import { ProjectTimelineCharts } from '@/components/dashboard/ProjectTimelineCharts';
import { Download, Calendar } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="dashboard-container bg-slate-100 min-h-screen !max-w-full !p-8 rounded-[2rem] overflow-hidden">
      <div className="max-w-[1400px] mx-auto space-y-8 pb-20">
        <div className="flex justify-between items-end border-b-2 border-slate-200 pb-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight lowercase first-letter:uppercase">Dashboard</h1>
            <p className="text-slate-500 font-medium">Báo cáo real-time về hiệu quả và chi phí tuyển dụng trên toàn hệ thống.</p>
          </div>
          <div className="flex gap-4">
               <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
                  <Calendar size={14} /> Hôm nay
              </button>
              <button className="flex items-center gap-2 px-6 py-3 bg-[#1e5fa0] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/20 hover:opacity-90 active:scale-95 transition-all">
                  <Download size={14} /> Xuất báo cáo
              </button>
          </div>
        </div>

        <section>
          <h2 className="section-title text-slate-800 font-black">Tổng quan Chỉ số & Chi phí</h2>
          <SummaryMetricsRow />
        </section>

        <section className="mt-12">
          <h2 className="section-title text-slate-800 font-black">Phễu chuyển đổi Pipeline</h2>
          <CandidateFunnelCharts />
        </section>

        <section className="mt-12">
          <h2 className="section-title text-slate-800 font-black">Chỉ tiêu KPI & Phân bổ Theo Vị Trí</h2>
          <RecruitmentKPICharts />
        </section>

        <section className="mt-12">
          <h2 className="section-title text-slate-800 font-black">Thống kê Theo Chi nhánh</h2>
          <BranchStats />
        </section>

        <section className="mt-12">
          <h2 className="section-title text-slate-800 font-black">Hiệu quả Kênh nguồn & Recruiter</h2>
          <HiringPerformanceCharts />
        </section>

        <section className="mt-12 mb-12">
          <h2 className="section-title text-slate-800 font-black">Dự án & Tiến độ Timeline</h2>
          <ProjectTimelineCharts />
        </section>
      </div>
    </div>
  );
}

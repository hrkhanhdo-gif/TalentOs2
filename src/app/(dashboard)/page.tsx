'use client';

import React from 'react';
import '@/app/(dashboard)/dashboard.css';
import { SummaryMetricsRow } from '@/components/dashboard/SummaryMetricsRow';
import { CandidateFunnelCharts } from '@/components/dashboard/CandidateFunnelCharts';
import { RecruitmentKPICharts } from '@/components/dashboard/RecruitmentKPICharts';
import { BranchStats } from '@/components/dashboard/BranchStats';
import { HiringPerformanceCharts } from '@/components/dashboard/HiringPerformanceCharts';
import { ProjectTimelineCharts } from '@/components/dashboard/ProjectTimelineCharts';

export default function DashboardPage() {
  return (
    <div className="dashboard-container bg-slate-100 min-h-screen !max-w-full !p-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        <div className="flex justify-between items-end border-b-2 border-slate-200 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 uppercase">Dashboard Tuyển Dụng Tổng Hợp</h1>
            <p className="text-slate-500 mt-2">Báo cáo real-time về hiệu quả và chi phí tuyển dụng trên toàn hệ thống.</p>
          </div>
          <div className="text-sm font-semibold text-slate-500 bg-white px-4 py-2 rounded-md shadow-sm border border-slate-200">
            Dữ liệu gần nhất: Hôm nay
          </div>
        </div>

        <section>
          <h2 className="section-title">Tổng quan Chỉ số & Chi phí</h2>
          <SummaryMetricsRow />
        </section>

        <section className="mt-12">
          <h2 className="section-title">Phễu chuyển đổi Pipeline</h2>
          <CandidateFunnelCharts />
        </section>

        <section className="mt-12">
          <h2 className="section-title">Chỉ tiêu KPI & Phân bổ Theo Vị Trí</h2>
          <RecruitmentKPICharts />
        </section>

        <section className="mt-12">
          <h2 className="section-title">Thống kê Theo Chi nhánh</h2>
          <BranchStats />
        </section>

        <section className="mt-12">
          <h2 className="section-title">Hiệu quả Kênh nguồn & Recruiter</h2>
          <HiringPerformanceCharts />
        </section>

        <section className="mt-12 mb-12">
          <h2 className="section-title">Dự án & Tiến độ Timeline</h2>
          <ProjectTimelineCharts />
        </section>
      </div>
    </div>
  );
}

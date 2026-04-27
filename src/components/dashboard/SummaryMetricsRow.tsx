import React, { useEffect, useState } from 'react';
import { Users, UserCheck, Mic, Briefcase, CheckCircle, DollarSign, PieChart } from 'lucide-react';
import { analyticsApi } from '@/lib/database';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN').format(value);
};

export function SummaryMetricsRow() {
  const [metrics, setMetrics] = useState({
    applied: 0,
    screening: 0,
    interview: 0,
    offer: 0,
    hired: 0
  });
  const [summary, setSummary] = useState({ total: 0, offerRate: 0, totalCost: 0 });
  const [branchMetrics, setBranchMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [p, s, b] = await Promise.all([
          analyticsApi.getPipelineMetrics(),
          analyticsApi.getSummary(),
          analyticsApi.getBranchMetrics()
        ]);
        setMetrics(p);
        setSummary(s);
        setBranchMetrics(b);
      } catch (error) {
        console.error("Error loading summary metrics:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const cvConversion = metrics.applied > 0 ? ((metrics.screening / metrics.applied) * 100).toFixed(1) : "0";
  const interviewConversion = metrics.interview > 0 ? ((metrics.hired / metrics.interview) * 100).toFixed(1) : "0";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="metric-box">
          <span className="metric-label">HS ứng tuyển</span>
          <span className="metric-value">
            <Users />
            {loading ? '...' : metrics.applied}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">HS Sơ vấn</span>
          <span className="metric-value">
            <UserCheck />
            {loading ? '...' : metrics.screening}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Phỏng vấn</span>
          <span className="metric-value">
            <Mic />
            {loading ? '...' : metrics.interview}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">OFFER</span>
          <span className="metric-value">
            <Briefcase />
            {loading ? '...' : metrics.offer}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Đi làm</span>
          <span className="metric-value">
            <CheckCircle />
            {loading ? '...' : metrics.hired}
          </span>
        </div>
        <div className="metric-box bg-blue-600">
          <span className="metric-label">% chuyển đổi<br/>HS ứng tuyển</span>
          <span className="metric-value text-xl">
            <PieChart className="w-6 h-6" />
            {loading ? '...' : cvConversion}%
          </span>
        </div>
        <div className="metric-box bg-blue-600">
          <span className="metric-label">% chuyển đổi<br/>HS phỏng vấn</span>
          <span className="metric-value text-xl">
            <PieChart className="w-6 h-6" />
            {loading ? '...' : interviewConversion}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="metric-box light-blue">
          <span className="metric-label">TỔNG CHI PHÍ TUYỂN DỤNG</span>
          <span className="metric-value text-3xl">
            <DollarSign className="w-8 h-8 text-green-300" />
            {loading ? '...' : formatCurrency(summary.totalCost)} đ
          </span>
        </div>
        <div className="metric-box light-blue">
          <span className="metric-label">CHI PHÍ/ HS ỨNG TUYỂN</span>
          <span className="metric-value text-3xl">
            <DollarSign className="w-8 h-8 text-green-300" />
            {loading ? '...' : formatCurrency(metrics.applied > 0 ? Math.round(summary.totalCost / metrics.applied) : 0)} đ
          </span>
        </div>
        <div className="metric-box light-blue">
          <span className="metric-label">CHI PHÍ/ NV ĐI LÀM</span>
          <span className="metric-value text-3xl">
            <DollarSign className="w-8 h-8 text-green-300" />
            {loading ? '...' : formatCurrency(metrics.hired > 0 ? Math.round(summary.totalCost / metrics.hired) : 0)} đ
          </span>
        </div>
      </div>
      
      <div className="glass-card p-0 overflow-hidden rounded-2xl">
        <div className="bg-blue-600 text-white p-2 text-center font-bold text-sm uppercase">CHI PHÍ TUYỂN DỤNG THEO CHI NHÁNH CÔNG TY</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                {branchMetrics.length > 0 ? branchMetrics.map(b => (
                  <th key={b.branch} className="p-2 border-b whitespace-nowrap">{b.branch}</th>
                )) : (
                  <th className="p-2 border-b text-slate-400 italic">Không có dữ liệu chi nhánh</th>
                )}
              </tr>
            </thead>
            <tbody>
              <tr>
                {branchMetrics.length > 0 ? branchMetrics.map(b => (
                  <td key={b.branch} className="p-3 text-center border-b font-medium whitespace-nowrap">
                    {formatCurrency(b.totalCost)} đ
                  </td>
                )) : (
                  <td className="p-3 text-center border-b text-slate-400">0 đ</td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

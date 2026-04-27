import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import { analyticsApi } from '@/lib/database';

const renderCustomBarLabel = ({ x, y, width, height, value }: any) => {
  if (value === 0) return null;
  return (
    <text x={x + width / 2} y={y + 15} fill="#fff" textAnchor="middle" dominantBaseline="middle" fontSize={14} fontWeight="bold">
      {value}
    </text>
  );
};

export function BranchStats() {
  const [branchMetrics, setBranchMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await analyticsApi.getBranchMetrics();
        setBranchMetrics(data);
      } catch (error) {
        console.error("Error loading branch metrics:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center">Đang tải thống kê chi nhánh...</div>;

  // Transform data for the table
  const stages = ['ỨNG TUYỂN', 'SƠ TUYỂN', 'PV VÒNG 1', 'PV VÒNG 2', 'OFFER', 'ĐI LÀM'];
  const branches = branchMetrics.map(b => b.branch);
  
  const funnelRows = stages.map(stage => ({
    stage,
    counts: branchMetrics.map(b => b.stages[stage] || 0),
    total: branchMetrics.reduce((acc, b) => acc + (b.stages[stage] || 0), 0)
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          Báo cáo hồ sơ trúng tuyển theo chi nhánh công ty
        </h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={branchMetrics}
              margin={{ top: 20, right: 10, left: 10, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="branch" tick={{ fontSize: 11, fill: '#334155' }} interval={0} angle={-35} textAnchor="end" />
              <YAxis domain={[0, 'dataMax + 10']} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{fill: '#f1f5f9'}} />
              <Bar dataKey="count" fill="#1e5fa0" radius={[4, 4, 0, 0]} maxBarSize={60}>
                <LabelList dataKey="count" content={renderCustomBarLabel} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-0 overflow-hidden flex flex-col">
        <div className="bg-[#e97a3a] text-white p-3 text-center font-bold uppercase">
          Thống kê tình trạng tuyển dụng các vòng - Theo chi nhánh
        </div>
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-sm h-full table-custom">
            <thead>
              <tr>
                <th className="whitespace-nowrap">Các vòng</th>
                {branches.length > 0 ? branches.map(b => (
                  <th key={b} className="whitespace-nowrap">{b}</th>
                )) : <th className="whitespace-nowrap italic text-slate-400">Không có dữ liệu</th>}
                <th className="font-bold whitespace-nowrap">Tổng cộng</th>
              </tr>
            </thead>
            <tbody>
              {funnelRows.map((row, idx) => (
                <tr key={row.stage} className={row.stage === 'ĐI LÀM' ? 'text-red-500 font-bold' : ''}>
                  <td className={`text-left font-bold whitespace-nowrap ${row.stage === 'ĐI LÀM' ? 'text-red-500' : ''}`}>{row.stage}</td>
                  {row.counts.map((c, i) => (
                    <td key={i}>{c}</td>
                  ))}
                  <td className={`font-bold ${row.stage === 'ĐI LÀM' ? 'bg-orange-100 text-red-600' : 'bg-orange-50'}`}>{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

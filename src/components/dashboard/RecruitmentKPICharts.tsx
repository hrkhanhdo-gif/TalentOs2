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

export function RecruitmentKPICharts() {
  const [kpiData, setKpiData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await analyticsApi.getKPIMetrics();
        setKpiData(data);
      } catch (error) {
        console.error("Error loading KPI metrics:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center">Đang tải dữ liệu KPI...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          Báo cáo thực hiện KPI tuyển dụng theo vị trí
        </h3>
        <div className="chart-container-large">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={kpiData}
              margin={{ top: 20, right: 10, left: 0, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="role" tick={{ fontSize: 10, fill: '#334155' }} interval={0} angle={-35} textAnchor="end" />
              <YAxis domain={[0, 'dataMax + 5']} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{fill: '#f1f5f9'}} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="target" stackId="a" name="Kế hoạch" fill="#3b82f6" maxBarSize={40}>
                 <LabelList dataKey="target" position="center" fill="#fff" fontSize={11} />
              </Bar>
              <Bar dataKey="actual" stackId="a" name="Thực hiện" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={40}>
                 <LabelList dataKey="actual" position="top" fill="#ea580c" fontSize={11} fontWeight="bold" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          Báo cáo tỷ lệ hoàn thành KPI tuyển dụng theo vị trí
        </h3>
        <div className="chart-container-large">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={kpiData}
              margin={{ top: 30, right: 10, left: 0, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="role" tick={{ fontSize: 10, fill: '#334155' }} interval={0} angle={-35} textAnchor="end" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickFormatter={(val) => `${val}%`} />
              <Tooltip cursor={{fill: '#f1f5f9'}} formatter={(val) => `${val}%`} />
              <Bar dataKey="completion" fill="#60a5fa" radius={[4, 4, 0, 0]} maxBarSize={40}>
                <LabelList dataKey="completion" position="top" formatter={(val: number) => `${val}%`} fill="#3b82f6" fontSize={11} fontWeight="bold" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

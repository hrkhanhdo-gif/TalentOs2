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
  PieChart,
  Pie,
  Cell,
  LabelList
} from 'recharts';
import { analyticsApi } from '@/lib/database';

const COLORS = ['#4ade80', '#eab308', '#9ca3af', '#f97316', '#db2777', '#06b6d4', '#475569', '#60a5fa', '#a8a29e'];

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}Tr đ`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}k đ`;
  return `${value} đ`;
};

export function HiringPerformanceCharts() {
  const [positionData, setPositionData] = useState<any[]>([]);
  const [recruiterData, setRecruiterData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [pos, rec] = await Promise.all([
          analyticsApi.getStatusMetrics(), // We'll reuse status metrics as a proxy if position metrics aren't detailed
          analyticsApi.getRecruiterPerformance()
        ]);
        
        // Map status metrics to percentage for the pie chart
        const total = pos.reduce((acc, curr) => acc + curr.value, 0);
        const mappedPos = pos.map(p => ({
            name: p.name,
            value: total > 0 ? parseFloat(((p.value / total) * 100).toFixed(1)) : 0
        }));
        
        setPositionData(mappedPos);
        setRecruiterData(rec.map(r => ({
            name: r.name,
            applied: r.sourced,
            hired: r.hired
        })));
      } catch (error) {
        console.error("Error loading hiring performance data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center">Đang tải hiệu quả tuyển dụng...</div>;

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-4">
          <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
            Thống kê kết quả tuyển dụng theo trạng thái
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={positionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name} ${value}%`}
                  labelLine={true}
                  style={{ fontSize: '11px', fontWeight: 'bold' }}
                >
                  {positionData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-4">
          <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
            Báo cáo hiệu quả tuyển dụng theo chuyên viên
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={recruiterData}
                margin={{ top: 20, right: 10, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis domain={[0, 'dataMax + 5']} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{fill: '#f1f5f9'}} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="applied" name="ỨNG TUYỂN" fill="#3b82f6" maxBarSize={40}>
                   <LabelList dataKey="applied" position="top" fill="#1d4ed8" fontSize={11} fontWeight="bold" />
                </Bar>
                <Bar dataKey="hired" name="ĐI LÀM" fill="#f97316" maxBarSize={40}>
                   <LabelList dataKey="hired" position="top" fill="#ea580c" fontSize={11} fontWeight="bold" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          So sánh đơn giá tuyển dụng theo nguồn (Mock - No Cost Data)
        </h3>
        <div className="chart-container-large">
          <div className="h-full flex flex-col items-center justify-center text-slate-400 italic">
             Dữ liệu chi phí chưa được thiết lập trong hệ thống.
          </div>
        </div>
      </div>
    </div>
  );
}

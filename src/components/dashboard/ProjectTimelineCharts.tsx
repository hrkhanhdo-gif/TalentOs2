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
  LineChart,
  Line,
  LabelList
} from 'recharts';
import { projectApi, analyticsApi } from '@/lib/database';

export function ProjectTimelineCharts() {
  const [projectStats, setProjectStats] = useState<any[]>([]);
  const [timelineData, setTimelineData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [projects, timeToHire] = await Promise.all([
          projectApi.getAll(),
          analyticsApi.getTimeToHire()
        ]);
        
        // Map projects to the bar chart data
        // We'll need a way to get hired count per project. 
        // For now, let's use quota as targets and 0 as hired if not available.
        setProjectStats(projects.map((p: any) => ({
            project: p.name,
            targets: p.quota || 0,
            hired: 0 // Need hired per project analytics
        })));

        // Create a basic timeline with current month
        const now = new Date();
        const monthLabel = `T${now.getMonth() + 1}/${now.getFullYear()}`;
        setTimelineData([
            { month: monthLabel, timeToFill: timeToHire, applications: 0 }
        ]);

      } catch (error) {
        console.error("Error loading project timeline stats:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center">Đang tải tiến độ dự án...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          Kết quả tuyển dụng theo dự án
        </h3>
        <div className="chart-container-large">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={projectStats}
              margin={{ top: 20, right: 10, left: 0, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="project" tick={{ fontSize: 11, fill: '#334155' }} angle={-15} textAnchor="end" />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip cursor={{fill: '#f1f5f9'}} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="targets" name="Mục tiêu" fill="#94a3b8" maxBarSize={40}>
                <LabelList dataKey="targets" position="top" fill="#64748b" fontSize={11} />
              </Bar>
              <Bar dataKey="hired" name="Đã tuyển" fill="#10b981" maxBarSize={40} radius={[4, 4, 0, 0]}>
                <LabelList dataKey="hired" position="top" fill="#059669" fontSize={11} fontWeight="bold" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-4">
        <h3 className="text-orange-500 font-bold mb-4 uppercase text-center text-sm md:text-base">
          Timeline tuyển dụng (Time to fill)
        </h3>
        <div className="chart-container-large">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timelineData}
              margin={{ top: 20, right: 10, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#334155' }} />
              <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'Ngày', angle: -90, position: 'insideLeft', style: {fontSize: 12} }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Hồ sơ', angle: 90, position: 'insideRight', style: {fontSize: 12} }} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Line yAxisId="left" type="monotone" dataKey="timeToFill" name="Thời gian lấp đầy (Ngày)" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }}>
                 <LabelList position="top" fill="#ea580c" fontSize={11} fontWeight="bold" />
              </Line>
              <Line yAxisId="right" type="monotone" dataKey="applications" name="Lượng CV tiếp nhận" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }}>
                 <LabelList position="bottom" fill="#2563eb" fontSize={11} />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

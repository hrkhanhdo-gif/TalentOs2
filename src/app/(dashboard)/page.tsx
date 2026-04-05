'use client';

import React, { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ProgressRing } from '@/components/dashboard/ProgressRing';
import { AnalyticsChart } from '@/components/dashboard/AnalyticsChart';
import { AIUsagePieChart } from '@/components/dashboard/AIUsagePieChart';
import '@/app/(dashboard)/dashboard.css';

export default function DashboardPage() {
  const supabase = createClientComponentClient();
  const [overview, setOverview] = useState<any>(null);
  const [usage, setUsage] = useState<any>(null);
  const [team, setTeam] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      const orgId = user?.app_metadata?.org_id;
      if (!orgId) return;

      // Overview: total candidates, open positions, AI calls today
      const { data: candidates } = await supabase.from('candidates').select('id', { count: 'exact', head: true }).eq('org_id', orgId);
      const { data: positions } = await supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('org_id', orgId);
      const { data: usageLogs } = await supabase.from('usage_logs').select('feature_name, quantity, created_at').eq('org_id', orgId);

      const today = new Date().toDateString();
      const aiCallsToday = usageLogs?.filter((l: any) => new Date(l.created_at).toDateString() === today && l.feature_name === 'ai_calls').reduce((sum: number, l: any) => sum + l.quantity, 0) || 0;

      setOverview({ candidates: candidates?.length || 0, positions: positions?.length || 0, aiCallsToday });

      // Usage meters for CV parsing & JD generator
      const cvParsing = usageLogs?.filter((l: any) => l.feature_name === 'cv_parsing').reduce((sum: number, l: any) => sum + l.quantity, 0) || 0;
      const jdGenerator = usageLogs?.filter((l: any) => l.feature_name === 'jd_generator').reduce((sum: number, l: any) => sum + l.quantity, 0) || 0;
      setUsage({ cvParsing, jdGenerator });

      // Team stats (mock for now)
      const { data: members } = await supabase.from('org_members').select('id, full_name, role').eq('org_id', orgId);
      setTeam(members || []);

      // Fetch Subscription for trial banner
      const { data: sub } = await supabase.from('subscriptions').select('plan_id, is_trial, trial_ends_at').eq('org_id', orgId).single();
      setSubscription(sub || null);

      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {subscription && subscription.is_trial && new Date(subscription.trial_ends_at) > new Date() && (
        <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-700 p-4 mb-6 rounded-md shadow-sm">
          <strong>Thông báo:</strong> Bạn đang trong thời gian dùng thử (Trial) gói Pro. Hạn dùng thử đến {new Date(subscription.trial_ends_at).toLocaleDateString('vi-VN')}. Nâng cấp ngay để không gián đoạn dịch vụ.
        </div>
      )}
      
      <h1 className="dashboard-title">Bảng điều khiển tuyển dụng</h1>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard title="Ứng viên" value={overview.candidates} icon="👤" />
        <MetricCard title="Vị trí mở" value={overview.positions} icon="📂" />
        <MetricCard title="Lượt AI hôm nay" value={overview.aiCallsToday} icon="🤖" />
      </section>

      <section className="usage-section mt-8">
        <h2 className="section-title">Mức sử dụng AI</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MetricCard title="Quét CV" value={usage.cvParsing} icon="📄" />
          <MetricCard title="Tạo JD" value={usage.jdGenerator} icon="📝" />
        </div>
      </section>

      <section className="analytics-section mt-8">
        <h2 className="section-title">Phân tích chuyên sâu</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-2">Biến động ứng viên (6 tháng)</h3>
            <AnalyticsChart data={[
              { month: 'T10/25', candidates: 12 },
              { month: 'T11/25', candidates: 18 },
              { month: 'T12/25', candidates: 25 },
              { month: 'T01/26', candidates: 35 },
              { month: 'T02/26', candidates: 42 },
              { month: 'T03/26', candidates: Math.max(overview.candidates, 50) }
            ]} />
          </div>
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-2">Tỷ trọng lệnh gọi AI</h3>
            <AIUsagePieChart data={[
              { name: 'Phân tích CV', value: Math.max(usage.cvParsing, 10) },
              { name: 'Tạo JD', value: Math.max(usage.jdGenerator, 5) },
              { name: 'Phỏng vấn AI', value: Math.max(overview.aiCallsToday, 15) }
            ]} />
          </div>
        </div>
      </section>

      <section className="team-section mt-8">
        <h2 className="section-title">Thành viên đội ngũ</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map(member => (
            <div key={member.id} className="team-card glass-card">
              <div className="avatar">{member.full_name?.charAt(0) || 'U'}</div>
              <div className="info">
                <p className="name">{member.full_name}</p>
                <p className="role">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

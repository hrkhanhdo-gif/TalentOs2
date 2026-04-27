'use client';

import React, { useState, useEffect } from 'react';
import { Department, Position, WorkforcePlan } from '@/lib/types';
import { workforceApi } from '@/lib/workforceApi';
import { WorkforceDataGrid } from '@/components/workforce/WorkforceDataGrid';
import { WorkforceDashboard } from '@/components/workforce/WorkforceDashboard';
import { Download, RefreshCw, BarChart } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import FeatureGate from '@/components/common/FeatureGate';

export default function WorkforcePlanningPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [plans, setPlans] = useState<WorkforcePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useAppContext();
  
  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    scenario: 'Base' as 'Base' | 'Growth' | 'Aggressive'
  });

  const loadData = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const depts = await workforceApi.getDepartments();
      const pos = await workforceApi.getPositions();
      
      // Auto init scenario if missing
      await workforceApi.initScenario(filters.year, filters.scenario);
      const loadedPlans = await workforceApi.getPlans(filters.year, filters.scenario);
      
      setDepartments(depts);
      setPositions(pos);
      setPlans(loadedPlans);
    } catch (error) {
      console.error('Workforce Data Error', error);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleCreateTicketSuggestion = () => {
     alert('Dựa trên Gap hiện tại, hệ thống gợi ý tạo 3 ATS Tickets (Backend Engineer, Account Executive). Đã thêm chức năng này vào Roadmap!');
  };

  return (
    <FeatureGate featureKey="workforce_planning">
      <div className="max-w-[1600px] mx-auto space-y-6 pb-20 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-end border-b-2 border-slate-200 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <BarChart size={20} />
             </div>
             <h1 className="text-3xl font-black text-slate-900 tracking-tight">Định biên Nhân sự</h1>
          </div>
          <p className="text-slate-500 font-medium">Headcount Planning & Gap Analysis for strategic execution.</p>
        </div>
        <div className="flex gap-4">
            <div className="bg-white border border-slate-200 rounded-xl flex items-center p-1 shadow-sm">
               {['Base', 'Growth', 'Aggressive'].map(scenario => (
                  <button 
                    key={scenario}
                    onClick={() => setFilters({ ...filters, scenario: scenario as any })}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filters.scenario === scenario ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {scenario} Kịch bản
                  </button>
               ))}
            </div>

            <button 
              onClick={handleCreateTicketSuggestion}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-green-500/20 hover:opacity-90 transition-all">
                <RefreshCw size={14} /> Gợi ý Tuyển dụng
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-800/20 hover:opacity-90 transition-all">
                <Download size={14} /> Xuất File (Excel)
            </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          <WorkforceDashboard plans={plans} />
          
          <WorkforceDataGrid 
             departments={departments}
             positions={positions}
             plans={plans}
             onPlanUpdate={() => loadData(true)}
          />
        </>
      )}
    </div>
  );
}

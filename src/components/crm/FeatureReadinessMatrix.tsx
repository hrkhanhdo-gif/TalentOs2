'use client';

import React from 'react';
import { TALENTOS_FEATURES } from '@/lib/crm/types';
import { 
  CheckCircle, 
  Clock, 
  Construction, 
  AlertTriangle,
  Beaker,
  ShieldCheck,
  Rocket
} from 'lucide-react';

// Extended type for Readiness tracking (Internal)
const FEATURE_READINESS: Record<string, {
    status: 'Production' | 'Testing' | 'Development' | 'Placeholder';
    progress: number;
    lastAudit: string;
    owner: string;
}> = {
    'ats': { status: 'Production', progress: 100, lastAudit: '2024-04-10', owner: 'Team Core' },
    'job_posting': { status: 'Production', progress: 100, lastAudit: '2024-04-12', owner: 'Team Core' },
    'career_page': { status: 'Production', progress: 95, lastAudit: '2024-04-15', owner: 'Team Web' },
    'email_templates': { status: 'Testing', progress: 80, lastAudit: '2024-04-18', owner: 'Team Core' },
    'ai_cv_scorer': { status: 'Production', progress: 100, lastAudit: '2024-04-05', owner: 'Team AI' },
    'ai_interview': { status: 'Testing', progress: 75, lastAudit: '2024-04-18', owner: 'Team AI' },
    'ai_chat': { status: 'Development', progress: 40, lastAudit: '2024-04-19', owner: 'Team AI' },
    'test_center': { status: 'Production', progress: 100, lastAudit: '2024-04-01', owner: 'Team Advanced' },
    'workforce_planning': { status: 'Testing', progress: 90, lastAudit: '2024-04-17', owner: 'Team Headcount' },
    'onboarding': { status: 'Development', progress: 30, lastAudit: '2024-04-19', owner: 'Team HRIS' },
    'social_recruiting': { status: 'Testing', progress: 85, lastAudit: '2024-04-19', owner: 'Team Social' },
    'analytics': { status: 'Testing', progress: 80, lastAudit: '2024-04-19', owner: 'Team Core' },
};

export function FeatureReadinessMatrix() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Rocket className="w-6 h-6 text-blue-400" /> Feature Readiness Matrix
          </h2>
          <p className="text-slate-400 text-sm mt-1 uppercase tracking-widest font-medium">Bản kiểm thử nội bộ (Internal Audit v1.0)</p>
        </div>
        <div className="flex gap-3 relative z-10">
            <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-400">Security Audit Passed</span>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                <Beaker className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-blue-400">Canaries Active</span>
            </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-20 -mt-20"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TALENTOS_FEATURES.map((feature) => {
          const readiness = FEATURE_READINESS[feature.key] || { status: 'Placeholder', progress: 0, lastAudit: 'N/A', owner: 'Unassigned' };
          
          return (
            <div key={feature.key} className="bg-white border border-slate-200 rounded-3xl p-5 hover:border-blue-400/50 hover:shadow-xl hover:shadow-blue-500/5 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-2xl ${
                  readiness.status === 'Production' ? 'bg-emerald-50' : 
                  readiness.status === 'Testing' ? 'bg-blue-50' : 
                  readiness.status === 'Development' ? 'bg-amber-50' : 'bg-slate-50'
                }`}>
                    {renderStatusIcon(readiness.status)}
                </div>
                <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${
                  readiness.status === 'Production' ? 'bg-emerald-500 text-white' : 
                  readiness.status === 'Testing' ? 'bg-blue-500 text-white' : 
                  readiness.status === 'Development' ? 'bg-amber-500 text-white' : 'bg-slate-300 text-slate-700'
                }`}>
                  {readiness.status}
                </div>
              </div>

              <h3 className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{feature.label}</h3>
              <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 mb-4 leading-relaxed">{feature.description}</p>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-400 uppercase">TIẾN ĐỘ HOÀN THÀNH</span>
                    <span className="text-slate-900">{readiness.progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-1000 ${
                            readiness.status === 'Production' ? 'bg-emerald-500' : 
                            readiness.status === 'Testing' ? 'bg-blue-500' : 
                            readiness.status === 'Development' ? 'bg-amber-500' : 'bg-slate-300'
                        }`}
                        style={{ width: `${readiness.progress}%` }}
                    ></div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 pt-1">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {readiness.lastAudit}</span>
                    <span className="uppercase tracking-tighter">OWNER: {readiness.owner}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function renderStatusIcon(status: string) {
    switch (status) {
        case 'Production': return <CheckCircle className="w-5 h-5 text-emerald-600" />;
        case 'Testing': return <Clock className="w-5 h-5 text-blue-600" />;
        case 'Development': return <Construction className="w-5 h-5 text-amber-600" />;
        default: return <AlertTriangle className="w-5 h-5 text-slate-400" />;
    }
}

import { Department, Position, WorkforcePlan } from './types';
import { systemSettingsApi } from './database';

let plans: WorkforcePlan[] = [];
let departmentsPromise: Promise<Department[]> | null = null;
let positionsPromise: Promise<Position[]> | null = null;

// Helper to generate a default plan for a position
const createDefaultPlan = (position_id: string, year: number, scenario: 'Base'|'Growth'|'Aggressive' = 'Base'): WorkforcePlan => ({
    id: `wp_${Date.now()}_${Math.random()}`,
    position_id,
    year,
    scenario,
    planned_headcount: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
    actual_headcount:  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Gap will appear dynamically
    attrition_rate: 0.05,
    productivity_per_head: 1,
    cost_per_head: 15000000, 
    hiring_lead_time_days: 30,
    demand_driver: 'Business Needs',
});

export const workforceApi = {
  // --- Departments ---
  getDepartments: async (): Promise<Department[]> => {
    if (departmentsPromise) return departmentsPromise;
    
    departmentsPromise = (async () => {
      try {
        const depts = await systemSettingsApi.getByType('DEPARTMENT');
        if (depts && depts.length > 0) {
           return depts.map(d => ({
               id: d.id,
               name: d.key,
               parent_id: null
           }));
        }
      } catch {
        // ignore
      }
      // Fallback if empty database
      return [];
    })();
    return departmentsPromise;
  },

  // --- Positions ---
  getPositions: async (): Promise<Position[]> => {
    if (positionsPromise) return positionsPromise;
    
    positionsPromise = (async () => {
      try {
        const pos = await systemSettingsApi.getByType('POSITION');
        if (pos && pos.length > 0) {
           return pos.map(p => ({
               id: p.id,
               department_id: p.value?.deptId,
               name: p.key.includes(':') ? p.key.split(':')[1] : p.key,
               level: 'Nhân viên'
           }));
        }
      } catch {
        // ignore
      }
      // Fallback
      return [];
    })();
    return positionsPromise;
  },

  // --- Plans ---
  getPlans: async (year: number, scenario: string): Promise<WorkforcePlan[]> => {
    // First, ensure all current positions have a plan in memory for this year/scenario
    const positions = await workforceApi.getPositions();
    const currentPlans = plans.filter(p => p.year === year && p.scenario === scenario);
    
    let newPlansGenerated = false;
    positions.forEach(pos => {
       const existing = currentPlans.find(p => p.position_id === pos.id);
       if (!existing) {
          plans.push(createDefaultPlan(pos.id, year, scenario as any));
          newPlansGenerated = true;
       }
    });

    return plans.filter(p => p.year === year && p.scenario === scenario);
  },

  updatePlanHeadcount: async (planId: string, monthIndex: number, newCount: number): Promise<boolean> => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return false;
    plan.planned_headcount[monthIndex] = newCount;
    return true;
  },

  updatePlanActual: async (planId: string, monthIndex: number, newCount: number): Promise<boolean> => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return false;
    plan.actual_headcount[monthIndex] = newCount;
    return true;
  },

  // Auto-generate missing plans for a new scenario
  initScenario: async (year: number, scenario: 'Base' | 'Growth' | 'Aggressive'): Promise<boolean> => {
    const existing = plans.filter(p => p.year === year && p.scenario === scenario);
    if (existing.length > 0) return true;

    const basePlans = plans.filter(p => p.year === year && p.scenario === 'Base');
    if (basePlans.length > 0) {
      const cloned = basePlans.map(bp => ({
        ...bp,
        id: `wp_${Date.now()}_${Math.random()}`,
        scenario: scenario,
        planned_headcount: scenario === 'Aggressive' 
           ? bp.planned_headcount.map(h => Math.ceil(h * 1.2))
           : (scenario === 'Growth' ? bp.planned_headcount.map(h => Math.ceil(h * 1.1)) : [...bp.planned_headcount])
      }));
      plans = [...plans, ...cloned];
    }
    return true;
  }
};


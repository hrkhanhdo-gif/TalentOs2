'use client';

import React, { useState, useMemo } from 'react';
import { Department, Position, WorkforcePlan } from '@/lib/types';
import { ChevronDown, ChevronRight, Edit2, Trash2, Edit } from 'lucide-react';
import { workforceApi } from '@/lib/workforceApi';
import { toast } from 'react-hot-toast';

interface Props {
  departments: Department[];
  positions: Position[];
  plans: WorkforcePlan[];
  onPlanUpdate: () => void;
}

export function WorkforceDataGrid({ departments, positions, plans, onPlanUpdate }: Props) {
  const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>({});
  const [editingCell, setEditingCell] = useState<{planId: string, month: number} | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  
  // Lấy quý hiện tại hoặc một cấu hình nào đó, ở đây demo với 3 tháng (T4, T5, T6) 
  // theo screenshot, nhưng ta có thể hiển thị 12 tháng tùy logic. 
  // Để tối ưu hiển thị, ta chỉ lặp 6 tháng (T1->T6) để không bị quá dài, hoặc full 12 tháng.
  // Ở đây tôi hiển thị 12 tháng.
  const displayMonths = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const toggleDept = (deptId: string) => {
    setExpandedDepts(prev => ({ ...prev, [deptId]: !prev[deptId] }));
  };

  const handleEditStart = (planId: string, month: number, currentValue: number) => {
    setEditingCell({ planId, month });
    setEditValue(currentValue.toString());
  };

  const handleEditSave = async () => {
    if (!editingCell) return;
    const newVal = parseInt(editValue, 10);
    
    if (!isNaN(newVal) && newVal >= 0) {
      const plan = plans.find(p => p.id === editingCell.planId);
      const actualVal = plan?.actual_headcount[editingCell.month] || 0;
      
      await workforceApi.updatePlanHeadcount(editingCell.planId, editingCell.month, newVal);
      
      const newGap = newVal - actualVal;
      if (newGap > 0) {
        toast.error(
          `Cảnh báo Thiếu hụt Định biên: Vị trí có Cần tuyển = ${newGap}. Đã đến lúc lên kế hoạch tuyển dụng.`,
          {
            duration: 5000,
            icon: '⚠️',
          }
        );
      }
      
      onPlanUpdate();
    }
    setEditingCell(null);
  };

  const getPositionPlan = (posId: string) => plans.find(p => p.position_id === posId);

  React.useEffect(() => {
    const initialExp: Record<string, boolean> = {};
    departments.forEach(d => initialExp[d.id] = true);
    setExpandedDepts(initialExp);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departments.length]);

  return (
    <div className="bg-white border text-sm border-slate-200 mt-6 relative shadow-sm">
      <div className="overflow-x-auto w-full">
        {/* Style theo đúng screenshot: Tiêu đề màu trắng nền xám nhạt/cam, border nhẹ */}
        <table className="w-full text-center whitespace-nowrap border-collapse min-w-max">
          <thead>
            {/* Dòng Header Số 1 */}
            <tr>
              <th rowSpan={2} className="p-3 bg-white border border-slate-200 text-left min-w-[300px] text-slate-700">Phòng ban</th>
              <th rowSpan={2} className="p-3 bg-white border border-slate-200 text-slate-700 min-w-[120px]">SL Hiện tại</th>
              
              {displayMonths.map(m => (
                  <th colSpan={3} key={m} className={`p-2 border border-slate-200 text-slate-700 bg-slate-50`}>
                    Tháng {m + 1}
                  </th>
              ))}
            </tr>
            {/* Dòng Header Số 2 */}
            <tr>
              {displayMonths.map(m => (
                  <React.Fragment key={`sub-${m}`}>
                    <th className={`p-2 font-medium border border-slate-200 bg-slate-50`}>Actual Headcount</th>
                    <th className={`p-2 font-medium border border-slate-200 bg-slate-50`}>Định biên</th>
                    <th className={`p-2 font-medium border border-slate-200 bg-slate-50`}>Cần tuyển</th>
                  </React.Fragment>
              ))}
            </tr>
          </thead>
          
          <tbody>
            {departments.filter(d => !d.parent_id).map((dept, index) => {
              const deptFiltered = [dept, ...departments.filter(child => child.parent_id === dept.id)];
              
              return deptFiltered.map(currentDept => {
                 const deptPositions = positions.filter(p => p.department_id === currentDept.id);
                 if (deptPositions.length === 0 && departments.filter(d => d.parent_id === currentDept.id).length === 0) return null;
                 
                 const isExpanded = expandedDepts[currentDept.id];
                 const isSub = !!currentDept.parent_id;
                 
                 const deptPlans = deptPositions.map(pos => getPositionPlan(pos.id)).filter(Boolean) as WorkforcePlan[];
                 const deptTotalActualCurrent = deptPlans.reduce((sum, p) => sum + (p.actual_headcount[0] || 0), 0);
                 
                 // We will memoize month totals for this dept inline:
                 const deptTotalsByMonth = displayMonths.reduce((acc, m) => {
                     const actual = deptPlans.reduce((sum, p) => sum + (p.actual_headcount[m] || 0), 0);
                     const planned = deptPlans.reduce((sum, p) => sum + (p.planned_headcount[m] || 0), 0);
                     acc[m] = { actual, planned, gap: planned - actual };
                     return acc;
                 }, {} as Record<number, {actual: number, planned: number, gap: number}>);
                 
                 return (
                   <React.Fragment key={currentDept.id}>
                     {/* Row Phòng Ban */}
                     <tr className="bg-slate-50 border border-slate-200 hover:bg-slate-100 cursor-pointer" onClick={() => toggleDept(currentDept.id)}>
                       <td className={`p-3 text-left font-bold text-slate-800 border-r border-slate-200 flex items-center gap-2 ${isSub ? 'pl-8 text-sm' : ''}`}>
                         {isExpanded ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
                         {currentDept.name.toUpperCase()}
                       </td>
                       <td className="border border-slate-200 bg-slate-100 font-bold text-slate-800">{deptTotalActualCurrent > 0 ? deptTotalActualCurrent : 0}</td>
                       {displayMonths.map(m => {
                          const stats = deptTotalsByMonth[m];
                          
                          let gapContent = <span className="text-slate-400">0</span>;
                          if (stats.gap > 0) {
                            gapContent = <span className="text-red-600 font-bold">{stats.gap}</span>;
                          } else if (stats.gap < 0) {
                            gapContent = <span className="text-green-600 font-bold">{Math.abs(stats.gap)}</span>;
                          }

                          return (
                            <React.Fragment key={`dept-m-${m}`}>
                              <td className={`border border-slate-200 font-bold text-slate-700`}>{stats.actual > 0 ? stats.actual : 0}</td>
                              <td className={`border border-slate-200 font-bold text-slate-700`}>{stats.planned > 0 ? stats.planned : 0}</td>
                              <td className={`border border-slate-200`}>{gapContent}</td>
                            </React.Fragment>
                          )
                       })}
                     </tr>
                     
                     {/* Row Vị Trí Của Phòng Ban */}
                     {isExpanded && deptPositions.map((pos, posIdx) => {
                       const plan = getPositionPlan(pos.id);
                       if (!plan) return null;
                       
                       const currentActual = plan.actual_headcount[0] || 0;
                       
                       return (
                         <tr key={pos.id} className="bg-white border-b border-slate-200 hover:bg-slate-50 transition-colors">
                           
                           {/* Cột Tên - kèm Icon Hành Động bám sát bên phải */}
                           <td className={`p-2 pl-12 text-left border-r border-slate-200 flex justify-between items-center group`}>
                             <span>{posIdx + 1}. {pos.name}</span>
                             <div className="flex gap-1">
                               <button className="p-1 rounded text-blue-500 hover:bg-blue-100 border border-blue-500">
                                 <Edit size={12} strokeWidth={3} />
                               </button>
                               <button className="p-1 rounded text-red-500 hover:bg-red-100 border border-red-500">
                                 <Trash2 size={12} strokeWidth={3} />
                               </button>
                             </div>
                           </td>
                           
                           {/* SL Hiện Tại */}
                           <td className="p-2 border border-slate-200 font-medium bg-slate-100/50 text-slate-800">
                             {currentActual}
                           </td>
                           
                           {/* Dữ liệu các tháng */}
                           {displayMonths.map(m => {
                             const bgClass = 'bg-white';
                             
                             const actual = plan.actual_headcount[m] || 0;
                             const planned = plan.planned_headcount[m] || 0;
                             const gap = planned - actual;
                             
                             // Style cho cột Cần Tuyển
                             let gapContent = <span className="text-slate-400">0</span>;
                             if (gap > 0) {
                               gapContent = <span className="inline-flex w-5 h-5 items-center justify-center bg-red-600 text-white rounded-full text-[10px] font-bold">{gap}</span>;
                             } else if (gap < 0) {
                               gapContent = <span className="inline-flex w-5 h-5 items-center justify-center bg-green-600 text-white rounded-full text-[10px] font-bold">{Math.abs(gap)}</span>;
                             }

                             return (
                               <React.Fragment key={`data-m-${m}`}>
                                 {/* Actual Headcount (Thực tế) */}
                                 <td className={`p-2 border border-slate-200 text-slate-700 ${bgClass}`}>
                                   {actual}
                                 </td>
                                 
                                 {/* Định biên (Kế hoạch) - Edit in place */}
                                 <td 
                                  className={`p-0 border border-slate-200 font-bold hover:brightness-95 cursor-text min-w-[3rem] ${bgClass}`}
                                  onClick={() => {
                                      if (editingCell?.planId !== plan.id || editingCell?.month !== m) {
                                          handleEditStart(plan.id, m, planned);
                                      }
                                  }}
                                 >
                                    {editingCell?.planId === plan.id && editingCell.month === m ? (
                                      <input 
                                        autoFocus
                                        type="number" 
                                        className="w-full h-full text-center p-1 outline-none font-bold text-blue-600 bg-white ring-2 ring-blue-500"
                                        value={editValue}
                                        onClick={e => e.stopPropagation()}
                                        onChange={e => setEditValue(e.target.value)}
                                        onBlur={handleEditSave}
                                        onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()}
                                      />
                                    ) : (
                                      <div className="w-full h-full p-2">{planned}</div>
                                    )}
                                 </td>
                                 
                                 {/* Cần tuyển (Gap) */}
                                 <td className={`p-2 border border-slate-200 ${bgClass}`}>
                                   {gapContent}
                                 </td>
                               </React.Fragment>
                             )
                           })}
                         </tr>
                       )
                     })}
                   </React.Fragment>
                 )
              })
            })}
            
            {/* Total Company Row */}
            <tr className="bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 transition-colors">
               <td className="p-3 text-left font-black uppercase tracking-widest border-r border-blue-700">TỔNG CÔNG TY</td>
               <td className="border border-blue-700 font-black text-white bg-blue-800/20">
                 {positions.map(p => getPositionPlan(p.id)).filter(Boolean).reduce((sum, p) => sum + (p!.actual_headcount[0] || 0), 0)}
               </td>
               
               {displayMonths.map(m => {
                  const allPlans = positions.map(p => getPositionPlan(p.id)).filter(Boolean) as WorkforcePlan[];
                  const totalActual = allPlans.reduce((sum, p) => sum + (p.actual_headcount[m] || 0), 0);
                  const totalPlanned = allPlans.reduce((sum, p) => sum + (p.planned_headcount[m] || 0), 0);
                  const totalGap = totalPlanned - totalActual;
                  
                  let gapContent = <span className="text-slate-400">0</span>;
                  if (totalGap > 0) {
                    gapContent = <span className="text-red-400 font-black">{totalGap}</span>;
                  } else if (totalGap < 0) {
                    gapContent = <span className="text-green-400 font-black">{Math.abs(totalGap)}</span>;
                  }

                  return (
                    <React.Fragment key={`total-m-${m}`}>
                      <td className="border border-blue-700 font-black px-2 py-3 bg-blue-700/50">{totalActual}</td>
                      <td className="border border-blue-700 font-black px-2 py-3 bg-blue-600">{totalPlanned}</td>
                      <td className="border border-blue-700 font-black px-2 py-3 bg-blue-700/50">{gapContent}</td>
                    </React.Fragment>
                  )
               })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

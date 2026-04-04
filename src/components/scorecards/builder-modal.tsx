'use client';

import { useState } from 'react';
import { X, Save, Plus, GripVertical, Trash2, AlignLeft, Star, Target } from 'lucide-react';

interface ScorecardItem {
     id: string;
     title: string;
     type: 'rating' | 'boolean' | 'text';
     description: string;
     weight: number; 
}

export function ScorecardBuilderModal({ isOpen, onClose, onRefresh }: { isOpen: boolean, onClose: () => void, onRefresh: () => void }) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('Technical');
    const [items, setItems] = useState<ScorecardItem[]>([
         { id: '1', title: 'Kiến thức Chuyên môn', type: 'rating', description: 'Nắm vững lý thuyết cơ bản', weight: 1.0 }
    ]);

    if (!isOpen) return null;

    const addItem = () => {
         setItems([...items, {
              id: Date.now().toString(),
              title: 'Tiêu chí mới',
              type: 'rating',
              description: '',
              weight: 1.0
         }]);
    }

    const updateItem = (index: number, field: keyof ScorecardItem, value: any) => {
         const newItems = [...items];
         newItems[index] = { ...newItems[index], [field]: value };
         setItems(newItems);
    }

    const removeItem = (index: number) => {
         setItems(items.filter((_, i) => i !== index));
    }

    const handleSave = () => {
         // Mock Save
         console.log({ name, category, items });
         alert("Đã lưu Mẫu Đánh Giá thành công!");
         onRefresh();
         onClose();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                 {/* Header */}
                 <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/90 backdrop-blur-md z-20">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                             <Target className="w-5 h-5" />
                         </div>
                         <div>
                             <h2 className="text-xl font-bold text-slate-900 leading-tight">Dynamic Scorecard Builder</h2>
                             <p className="text-xs font-medium text-slate-500">Kéo thả và chỉnh sửa linh hoạt Tiêu chí Form Đánh Giá.</p>
                         </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-700">
                        <X size={20} />
                    </button>
                 </div>

                 {/* Content */}
                 <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                          <div className="space-y-1">
                               <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">Tên Form Bảng Điểm <span className="text-rose-500">*</span></label>
                               <input 
                                   type="text" 
                                   placeholder="Ví dụ: Đánh giá Năng lực Kỹ thuật L2" 
                                   value={name}
                                   onChange={e => setName(e.target.value)}
                                   className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm font-bold text-slate-800"
                               />
                          </div>
                          <div className="space-y-1">
                               <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">Phân loại (Category)</label>
                               <select 
                                   value={category}
                                   onChange={e => setCategory(e.target.value)}
                                   className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm text-slate-700"
                               >
                                    <option value="Technical">Technical (Kỹ thuật/Chuyên môn)</option>
                                    <option value="Soft Skills">Soft Skills (Kỹ năng mềm)</option>
                                    <option value="Culture Fit">Culture Fit (Phù hợp văn hóa)</option>
                                    <option value="Interview">Interview (Phỏng vấn chung)</option>
                                    <option value="Assessment">Assessment (Bài Test năng lực)</option>
                               </select>
                          </div>
                     </div>

                     <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-4">
                         <div className="bg-indigo-50/50 border-b border-slate-200 p-4 flex justify-between items-center">
                              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                                  <AlignLeft className="w-4 h-4 text-indigo-500" /> Cấu trúc Tiêu chí Đánh giá
                              </h3>
                              <button onClick={addItem} className="text-xs font-bold text-indigo-600 bg-indigo-100 hover:bg-indigo-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm">
                                   <Plus size={14} /> Thêm Tiêu chí
                              </button>
                         </div>

                         <div className="p-4 space-y-3">
                              {items.map((item, idx) => (
                                  <div key={item.id} className="group relative bg-white border border-slate-200 rounded-xl p-4 flex gap-4 hover:border-indigo-300 transition-all shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                                       <div className="flex-shrink-0 cursor-grab mt-2 text-slate-300 hover:text-indigo-500 active:cursor-grabbing">
                                            <GripVertical size={18} />
                                       </div>
                                       
                                       <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4">
                                            <div className="md:col-span-5 space-y-3">
                                                <input 
                                                    type="text" 
                                                    value={item.title}
                                                    onChange={e => updateItem(idx, 'title', e.target.value)}
                                                    placeholder="Tên tiêu chí (Vd: Khả năng làm việc nhóm)"
                                                    className="w-full text-sm font-bold text-slate-800 border-none outline-none focus:ring-0 p-0 bg-transparent placeholder-slate-300"
                                                />
                                                <input 
                                                    type="text" 
                                                    value={item.description}
                                                    onChange={e => updateItem(idx, 'description', e.target.value)}
                                                    placeholder="Mô tả cho người phỏng vấn dễ chấm..."
                                                    className="w-full text-[13px] text-slate-500 border-none outline-none focus:ring-0 p-0 bg-transparent placeholder-slate-300 font-medium"
                                                />
                                            </div>

                                            <div className="md:col-span-3">
                                                 <select
                                                     value={item.type}
                                                     onChange={e => updateItem(idx, 'type', e.target.value)}
                                                     className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-600 outline-none"
                                                 >
                                                      <option value="rating">Đánh giá Sao (1-5)</option>
                                                      <option value="boolean">Đạt / Không đạt</option>
                                                      <option value="text">Nhận xét Text tự do</option>
                                                 </select>
                                            </div>

                                            <div className="md:col-span-3 flex items-start gap-2">
                                                 <span className="text-[10px] uppercase font-bold text-slate-400 mt-2 tracking-wider">Hệ số</span>
                                                 <input 
                                                     type="number"
                                                     step="0.1"
                                                     min="0.1"
                                                     max="10"
                                                     value={item.weight}
                                                     onChange={e => updateItem(idx, 'weight', parseFloat(e.target.value) || 1)}
                                                     className="w-16 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-sm font-mono font-bold text-indigo-700 text-center focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                 />
                                            </div>

                                            <div className="md:col-span-1 flex justify-end">
                                                 <button onClick={() => removeItem(idx)} className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-colors">
                                                      <Trash2 size={14} />
                                                 </button>
                                            </div>
                                       </div>
                                  </div>
                              ))}

                              {items.length === 0 && (
                                  <div className="text-center py-12 bg-slate-50/50 rounded-xl border-2 border-dashed border-slate-200">
                                      <Star className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                                      <p className="text-slate-500 font-medium text-sm">Chưa có tiêu chí nào. Bấm "Thêm Tiêu chí" để bắt đầu thiết kế Form.</p>
                                  </div>
                              )}
                         </div>
                     </div>
                 </div>

                 {/* Footer */}
                 <div className="p-6 border-t border-slate-100 bg-white flex justify-between items-center sticky bottom-0 z-20">
                     <div className="text-xs font-medium text-slate-400">
                         Tổng số: <strong className="text-slate-700">{items.length}</strong> Tiêu chí
                     </div>
                     <div className="flex gap-3">
                        <button onClick={onClose} className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                            Hủy bỏ
                        </button>
                        <button onClick={handleSave} className="bg-indigo-500 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-600 active:scale-95 transition-all flex items-center gap-2">
                            <Save className="w-4 h-4" /> Lưu Bảng Đánh Giá Mẫu
                        </button>
                     </div>
                 </div>
            </div>
        </div>
    );
}


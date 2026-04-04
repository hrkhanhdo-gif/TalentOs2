'use client';

import { useState } from 'react';
import { 
    ClipboardList, 
    Plus, 
    Search, 
    Filter, 
    MoreHorizontal, 
    Star, 
    Settings2, 
    Copy, 
    Trash2,
    CheckCircle2
} from 'lucide-react';
import { ScorecardBuilderModal } from '@/components/scorecards/builder-modal';

export default function ScorecardPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [templates] = useState([
        { id: '1', name: 'Đánh giá Kỹ năng Frontend (React)', category: 'Technical', itemsCount: 8, usedCount: 45, status: 'Active' },
        { id: '2', name: 'Đánh giá Văn hóa Công ty (Culture Fit)', category: 'Soft Skills', itemsCount: 5, usedCount: 128, status: 'Active' },
        { id: '3', name: 'Sơ vấn Chuyên viên Tuyển dụng (HR)', category: 'Interview', itemsCount: 10, usedCount: 22, status: 'Draft' },
        { id: '4', name: 'Bài Test Tư duy Logic', category: 'Assessment', itemsCount: 15, usedCount: 89, status: 'Active' }
    ]);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dynamic Scorecard Builder</h1>
                    <p className="text-slate-500">Hệ thống tạo Form tiêu chí đánh giá động cho từng Vị trí tuyển dụng.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:opacity-90 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                >
                    <Plus className="w-5 h-5" /> Tạo Scorecard mới
                </button>
            </div>

            <ScorecardBuilderModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onRefresh={() => console.log('Refresh List')} 
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-primary/10 p-6 rounded-2xl border border-primary/20 flex flex-col justify-between">
                    <div>
                        <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Tổng số Mẫu</p>
                        <p className="text-3xl font-extrabold text-primary">24</p>
                    </div>
                </div>
                <div className="bg-primary/10 p-6 rounded-2xl border border-primary/20 flex flex-col justify-between">
                    <div>
                        <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Đang áp dụng</p>
                        <p className="text-3xl font-extrabold text-primary">18</p>
                    </div>
                </div>
                <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex flex-col justify-between col-span-2">
                     <div className="flex gap-4 items-center h-full">
                         <div className="w-12 h-12 bg-amber-200 rounded-full flex items-center justify-center text-amber-600">
                              <Star className="w-6 h-6" />
                         </div>
                         <div>
                             <h3 className="font-bold text-amber-900">Data-driven Hiring</h3>
                             <p className="text-sm text-amber-700/80 font-medium leading-tight">Số hóa tiêu chuẩn tuyển dụng thành các thang điểm định lượng giúp báo cáo chuẩn xác hơn.</p>
                         </div>
                     </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between bg-white">
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl w-full md:w-80 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                        <Search className="w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm mẫu đánh giá..."
                            className="bg-transparent border-none outline-none text-sm w-full"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-colors">
                            <Settings2 className="w-4 h-4" /> Danh mục (Category)
                        </button>
                        <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-colors">
                            <Filter className="w-4 h-4" /> Lọc
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4 whitespace-nowrap">Tên Form Đánh giá</th>
                                <th className="px-6 py-4 whitespace-nowrap">Phân loại</th>
                                <th className="px-6 py-4 text-center whitespace-nowrap">Số tiêu chí</th>
                                <th className="px-6 py-4 text-center whitespace-nowrap">Lượt sử dụng</th>
                                <th className="px-6 py-4 text-center whitespace-nowrap">Trạng thái</th>
                                <th className="px-6 py-4 text-right whitespace-nowrap">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {templates.map((tpl) => (
                                <tr key={tpl.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                                <ClipboardList className="w-4 h-4" />
                                            </div>
                                            <span className="font-bold text-slate-800 text-sm">{tpl.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                         <span className="px-2.5 py-1 text-[10px] font-bold bg-slate-100 text-slate-600 rounded-md tracking-wider">
                                            {tpl.category}
                                         </span>
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono font-bold text-slate-600 text-sm">
                                        {tpl.itemsCount}
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono font-bold text-primary text-sm">
                                        {tpl.usedCount}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                       {tpl.status === 'Active' ? (
                                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase tracking-widest">
                                               <CheckCircle2 size={12}/> Đang áp dụng
                                           </span>
                                       ) : (
                                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase tracking-widest">
                                               Bản nháp
                                           </span>
                                       )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                             <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Chỉnh sửa/Builder">
                                                 <Settings2 size={16} />
                                             </button>
                                             <button className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors" title="Nhân bản">
                                                 <Copy size={16} />
                                             </button>
                                             <button className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Xóa">
                                                 <Trash2 size={16} />
                                             </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

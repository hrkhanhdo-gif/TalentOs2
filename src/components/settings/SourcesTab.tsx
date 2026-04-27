'use client';

import React, { useState, useEffect } from 'react';
import { BriefcaseBusiness, Search, PlusCircle, PenSquare, Trash2, Mail, Loader2, Link2, CheckCircle2, Network, Plus, BarChart2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { systemSettingsApi, recruiterApi, sourcesApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { SystemSetting } from '@/lib/types';

export function SourcesTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [sources, setSources] = useState<any[]>([]);
    const [newSourceName, setNewSourceName] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        loadSources();
    }, []);

    const loadSources = async () => {
        try {
            setIsLoading(true);
            // Đợi Auth sẵn sàng (tránh lỗi 400 do org_id="")
            const orgId = await waitForAuth();
            if (!orgId) {
                console.warn("Auth timeout: No Org ID found");
                return;
            }
            
            const data = await sourcesApi.getAll();
            setSources(data || []);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải danh sách Nguồn.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newSourceName.trim()) return;
        setIsSaving(true);
        try {
            const newItem = await sourcesApi.create(newSourceName.trim());
            if (newItem) {
                setSources([...sources, newItem]);
                setNewSourceName('');
                setIsAdding(false);
                toast.success("Đã thêm nguồn mới!");
            }
        } catch (error) {
            toast.error("Lỗi khi thêm nguồn.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdate = async (id: string, oldName: string) => {
        const newName = prompt("Sửa tên Nguồn:", oldName);
        if (!newName || newName === oldName) return;

        try {
            const updated = await sourcesApi.update(id, newName);
            if (updated) {
                setSources(sources.map(s => s.id === id ? updated : s));
                toast.success("Đã cập nhật!");
            }
        } catch (error) {
            toast.error("Lỗi khi cập nhật.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Xóa nguồn này khỏi hệ thống?")) return;
        try {
            await sourcesApi.delete(id);
            setSources(sources.filter(s => s.id !== id));
            toast.success("Đã xóa.");
        } catch (error) {
            toast.error("Lỗi khi xóa.");
        }
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-fuchsia-500" />
        </div>
    );

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-fuchsia-100 text-fuchsia-600 rounded-2xl flex items-center justify-center">
                         <Network size={24} />
                    </div>
                    <div>
                       <h2 className="text-lg font-black text-slate-800">Quản trị Nguồn Ứng viên (Sources)</h2>
                       <p className="text-sm font-medium text-slate-500 mt-1">Danh mục Tracking các kênh Thu hút nhân tài (LinkedIn, Facebook, Webform...).</p>
                    </div>
                </div>
                {!isAdding ? (
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="bg-fuchsia-500 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-fuchsia-600 transition-all shadow-md flex items-center gap-2"
                    >
                        <Plus size={16} /> Thêm Kênh Nguồn
                    </button>
                ) : (
                    <div className="flex gap-2 animate-in slide-in-from-right-4 duration-300">
                        <input 
                            autoFocus
                            value={newSourceName}
                            onChange={e => setNewSourceName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                            placeholder="Nhập tên nguồn..."
                            className="w-64 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-fuchsia-500/20 outline-none"
                        />
                        <button 
                            onClick={handleAdd}
                            disabled={isSaving || !newSourceName}
                            className="bg-fuchsia-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-fuchsia-500/20"
                        >
                            Lưu
                        </button>
                        <button onClick={() => setIsAdding(false)} className="bg-slate-100 text-slate-400 px-4 py-2 rounded-xl text-xs font-black">Hủy</button>
                    </div>
                )}
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4">Tên Nguồn / Kênh tuyển dụng</th>
                                <th className="px-6 py-4 text-center">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sources.map(source => (
                                <tr key={source.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-fuchsia-500 group-hover:bg-fuchsia-50 transition-colors">
                                                <Link2 size={16} />
                                            </div>
                                            <span className="font-bold text-slate-800 text-sm">{source.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                         <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-widest">Hoạt động</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                         <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                             <button 
                                                onClick={() => handleUpdate(source.id, source.name)}
                                                className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-sky-500 hover:border-sky-200 transition-colors shadow-sm"
                                             >
                                                  <Edit2 size={14} />
                                             </button>
                                             <button 
                                                onClick={() => handleDelete(source.id)}
                                                className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-200 transition-colors shadow-sm"
                                             >
                                                  <Trash2 size={14} />
                                             </button>
                                         </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="mt-4 p-4 bg-fuchsia-50 rounded-2xl border border-dashed border-fuchsia-200 flex gap-4">
                 <div className="mt-1">
                     <Network className="text-fuchsia-400" size={20} />
                 </div>
                 <div className="text-sm font-medium text-fuchsia-800 leading-relaxed">
                     Danh sách <strong>Nguồn ứng viên</strong> được sử dụng để HR gắn thẻ (Tag) lúc thêm hồ sơ ứng viên bằng tay, hoặc gắn UTM Parameter vào Job Link để bộ đếm tự động bắt nguồn khi có ứng viên apply lên Webform.
                 </div>
            </div>
        </div>
    );
}

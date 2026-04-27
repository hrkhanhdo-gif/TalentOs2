'use client';

import React, { useState, useEffect } from 'react';
import { Building2, Plus, Trash2, Loader2, Briefcase, PlusCircle, PenSquare, X, Save } from 'lucide-react';
import { systemSettingsApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { SystemSetting } from '@/lib/types';
import toast from 'react-hot-toast';

export function DepartmentTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [departments, setDepartments] = useState<SystemSetting[]>([]);
    const [positions, setPositions] = useState<SystemSetting[]>([]);
    const [newDeptName, setNewDeptName] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const [deptData, posData] = await Promise.all([
                systemSettingsApi.getByType('DEPARTMENT'),
                systemSettingsApi.getByType('POSITION')
            ]);
            setDepartments(deptData || []);
            setPositions(posData || []);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải danh sách dữ liệu.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddDepartment = async () => {
        if (!newDeptName.trim()) return;
        setIsSaving(true);
        try {
            const newItem = await systemSettingsApi.create({
                type: 'DEPARTMENT',
                key: newDeptName.trim(),
                is_active: true
            });
            if (newItem) {
                setDepartments(prev => [...prev, newItem as SystemSetting]);
                setNewDeptName('');
                toast.success("Đã thêm Phòng ban!");
            } else {
                toast.error("Lỗi: Không thể thêm phòng ban.");
            }
        } catch (error) {
            toast.error("Lỗi: Tên phòng ban đã tồn tại.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddPosition = async (deptId: string, posName: string) => {
        if (!posName.trim()) return;
        setIsSaving(true);
        try {
            // Định dạng Key để đảm bảo tính duy nhất: [deptId]:[name]
            const keyFormat = `${deptId}:${posName.trim()}`;
            const newItem = await systemSettingsApi.create({
                type: 'POSITION',
                key: keyFormat,
                value: { deptId }, // Lưu tham chiếu cha
                is_active: true
            });
            if (newItem) {
                setPositions(prev => [...prev, newItem as SystemSetting]);
                toast.success("Đã thêm Vị trí!");
            } else {
                toast.error("Lỗi: Không thể thêm vị trí.");
            }
        } catch (error) {
            toast.error("Vị trí này đã tồn tại trong hệ thống.");
        } finally {
            setIsSaving(false);
        }
    };

    const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
    const [editingPosId, setEditingPosId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');

    const handleEditDepartment = async (id: string, newName: string) => {
        if (!newName || newName.trim() === '') return;
        setIsSaving(true);
        try {
            const updated = await systemSettingsApi.update(id, { key: newName.trim() });
            if (updated) {
                setDepartments(departments.map(d => d.id === id ? updated : d));
                setEditingDeptId(null);
                toast.success("Đã cập nhật tên phòng ban!");
            }
        } catch (error) {
            toast.error("Lỗi khi cập nhật phòng ban.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleEditPosition = async (id: string, deptPart: string, newName: string) => {
        if (!newName || newName.trim() === '') return;
        setIsSaving(true);
        try {
            const newKey = deptPart ? `${deptPart}:${newName.trim()}` : newName.trim();
            const updated = await systemSettingsApi.update(id, { key: newKey });
            if (updated) {
                setPositions(positions.map(p => p.id === id ? updated : p));
                setEditingPosId(null);
                toast.success("Đã cập nhật tên vị trí!");
            }
        } catch (error) {
            toast.error("Lỗi khi cập nhật vị trí.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string, type: 'DEPARTMENT' | 'POSITION') => {
        if (!confirm(`Bạn có chắc muốn xóa ${type === 'DEPARTMENT' ? 'Phòng ban này và các vị trí bên trong?' : 'vị trí này?'}`)) return;
        try {
            await systemSettingsApi.delete(id);
            if (type === 'DEPARTMENT') {
                setDepartments(departments.filter(d => d.id !== id));
                // Tùy chọn: Xóa luôn các vị trí thuộc phòng ban này (Cleanup)
                const linkedPos = positions.filter(p => p.value?.deptId === id);
                for (const p of linkedPos) {
                    await systemSettingsApi.delete(p.id);
                }
                setPositions(positions.filter(p => p.value?.deptId !== id));
            } else {
                setPositions(positions.filter(p => p.id !== id));
            }
            toast.success("Đã xóa!");
        } catch (error) {
            toast.error("Lỗi khi xóa dữ liệu.");
        }
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-emerald-500 w-10 h-10" /></div>;

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Add Department */}
            <div className="flex justify-between items-center bg-emerald-50/50 p-8 rounded-[2.5rem] border border-emerald-100">
                <div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Cấu trúc Tổ chức</h2>
                    <p className="text-sm font-bold text-slate-500 mt-1">Quản lý sơ đồ Phòng ban và các Vị trí công việc tương ứng.</p>
                </div>
                <div className="flex gap-3">
                    <input 
                        value={newDeptName} 
                        onChange={e => setNewDeptName(e.target.value)}
                        placeholder="Nhập tên phòng ban mới..." 
                        className="w-64 bg-white border border-slate-200 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
                    />
                    <button 
                        onClick={handleAddDepartment}
                        disabled={isSaving || !newDeptName}
                        className="bg-emerald-500 text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-emerald-600 disabled:opacity-50 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                    >
                        <PlusCircle size={18} /> Thêm Phòng ban
                    </button>
                </div>
            </div>

            {/* Grid of Departments */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {departments.map(dept => (
                    <DepartmentCard 
                        key={dept.id}
                        dept={dept}
                        positions={positions.filter(p => p.value?.deptId === dept.id)}
                        onAddPos={handleAddPosition}
                        onEditDept={handleEditDepartment}
                        onEditPos={handleEditPosition}
                        onDelete={handleDelete}
                        isSaving={isSaving}
                    />
                ))}
            </div>

            {departments.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-[3rem]">
                    <Building2 className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Chưa có phòng ban nào được tạo</p>
                </div>
            )}
        </div>
    );
}

function DepartmentCard({ dept, positions, onAddPos, onEditDept, onEditPos, onDelete, isSaving }: any) {
    const [newPos, setNewPos] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');

    const handleAdd = async () => {
        if (!newPos.trim()) return;
        await onAddPos(dept.id, newPos);
        setNewPos('');
        setIsAdding(false);
    };

    const handleStartEdit = (id: string, value: string) => {
        setEditingId(id);
        setEditValue(value.includes(':') ? value.split(':')[1] : value);
    };

    const handleSaveEdit = async (id: string, isDept: boolean) => {
        if (isDept) {
            await onEditDept(id, editValue);
        } else {
            const deptPart = dept.id; // Corrected: use dept.id as prefix
            await onEditPos(id, deptPart, editValue);
        }
        setEditingId(null);
    };

    return (
        <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col group hover:border-emerald-200 transition-all">
            {/* Dept Header */}
            <div className={`p-6 flex flex-col transition-all border-b border-white/10 ${editingId === dept.id ? 'bg-white border-emerald-200' : 'bg-emerald-500 text-white'}`}>
                {editingId === dept.id ? (
                    <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                        <div className="flex items-center gap-2 text-emerald-600 mb-1">
                            <Building2 size={16} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Sửa tên phòng ban</span>
                        </div>
                        <input 
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(dept.id, true)}
                            className="w-full bg-white border border-emerald-100 rounded-xl px-4 py-2.5 text-sm font-black text-slate-800 outline-none ring-4 ring-emerald-500/10"
                        />
                        <div className="flex gap-2 justify-end">
                            <button onClick={() => setEditingId(null)} className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase hover:bg-slate-200 transition-colors">Hủy</button>
                            <button onClick={() => handleSaveEdit(dept.id, true)} className="px-5 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all">Lưu thay đổi</button>
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-between items-center w-full">
                        <div className="flex items-center gap-3 min-w-0 pr-2">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                <Building2 size={20} />
                            </div>
                            <span className="font-black text-sm uppercase tracking-wider break-words leading-tight" title={dept.key}>{dept.key}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 bg-white/10 p-1 rounded-xl">
                            <button onClick={() => handleStartEdit(dept.id, dept.key)} className="p-2 hover:bg-white/20 rounded-lg text-white transition-colors" title="Sửa"><PenSquare size={16}/></button>
                            <button onClick={() => onDelete(dept.id, 'DEPARTMENT')} className="p-2 hover:bg-rose-500 rounded-lg text-white transition-colors" title="Xóa"><Trash2 size={16}/></button>
                        </div>
                    </div>
                )}
            </div>

            {/* Positions List */}
            <div className="flex-1 p-6 space-y-3 min-h-[150px]">
                {positions.length === 0 && !isAdding && (
                    <div className="flex flex-col items-center justify-center text-slate-300 gap-2 opacity-100 py-4">
                        <Briefcase size={20} />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Trống</span>
                    </div>
                )}
                
                {positions.map((p: any) => (
                    <div key={p.id} className="animate-in fade-in duration-300">
                        {editingId === p.id ? (
                            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3 shadow-sm border-2">
                                <div className="flex items-center gap-2 text-emerald-600">
                                    <PenSquare size={14} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Sửa vị trí</span>
                                </div>
                                <input 
                                    autoFocus
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(p.id, false)}
                                    className="w-full bg-white border border-emerald-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none ring-4 ring-emerald-500/5 focus:border-emerald-400"
                                    placeholder="Tên vị trí..."
                                />
                                <div className="flex gap-2 justify-end">
                                    <button onClick={() => setEditingId(null)} className="px-4 py-2 bg-white border border-slate-200 text-slate-500 rounded-xl text-[10px] font-black uppercase hover:bg-slate-50 transition-colors">Hủy</button>
                                    <button onClick={() => handleSaveEdit(p.id, false)} className="px-5 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-emerald-600 shadow-md transition-all">Lưu</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center bg-slate-50 p-4 rounded-2xl group/pos hover:bg-emerald-50 transition-all border border-transparent hover:border-emerald-100 hover:shadow-sm">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
                                        <span className="text-sm font-bold text-slate-600 break-words leading-snug">
                                            {p.key.includes(':') ? p.key.split(':')[1] : p.key}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-1 shrink-0 ml-3 bg-white/50 p-1.5 rounded-xl opacity-0 group-hover/pos:opacity-100 transition-all scale-95 group-hover/pos:scale-100">
                                    <button 
                                        onClick={() => handleStartEdit(p.id, p.key)}
                                        className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-100 rounded-lg transition-colors"
                                    >
                                        <PenSquare size={16} />
                                    </button>
                                    <button 
                                        onClick={() => onDelete(p.id, 'POSITION')}
                                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-100 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {isAdding ? (
                    <div className="flex flex-col gap-2 p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100 animate-in slide-in-from-top-2 duration-200">
                        <input 
                            autoFocus
                            value={newPos}
                            onChange={e => setNewPos(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                            placeholder="Tên vị trí..." 
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none"
                        />
                        <div className="flex gap-2 justify-end">
                            <button onClick={() => setIsAdding(false)} className="bg-slate-100 text-slate-400 px-3 py-2 rounded-lg hover:bg-slate-200 text-[10px] font-black uppercase">Hủy</button>
                            <button onClick={handleAdd} disabled={isSaving || !newPos} className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 text-[10px] font-black uppercase shadow-sm">Thêm</button>
                        </div>
                    </div>
                ) : (
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="w-full py-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                        <Plus size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Thêm vị trí mới</span>
                    </button>
                )}
            </div>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { 
    X, 
    Briefcase, 
    Users, 
    Target,
    CheckCircle2,
    Loader2,
    DollarSign,
    ClipboardList,
    TrendingUp,
    FileText,
    Calendar,
    ChevronRight
} from 'lucide-react';
import { projectApi, ticketApi } from '@/lib/database';
import { Project, Ticket } from '@/lib/types';

interface ProjectDetailModalProps {
    project: Project | null;
    isOpen: boolean;
    onClose: () => void;
}

export function ProjectDetailModal({ project, isOpen, onClose }: ProjectDetailModalProps) {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && project) {
            loadTickets();
        }
    }, [isOpen, project]);

    const loadTickets = async () => {
        if (!project) return;
        setLoading(true);
        try {
            const data = await ticketApi.getByProject(project.id);
            setTickets(data);
        } catch (error) {
            console.error("Lỗi khi tải danh sách vị trí:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !project) return null;

    const totalRequired = tickets.reduce((sum, t) => sum + t.quantity, 0);
    // Giả định chưa có cách đếm ứng viên đã tuyển từ Ticket, 
    // chúng ta sẽ cần join thêm bảng candidates/applications. 
    // Để cho giống UI cũ, ta sẽ tạm thời để là 0 hoặc cần logic đếm thực tế.
    const hiredCount = 0; 
    const totalCost = 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
                
                {/* Header Teal - Đồng bộ thiết kế cũ */}
                <div className="bg-teal-500 p-4 flex justify-between items-center text-white sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-white" />
                        <h2 className="text-sm font-bold tracking-wide text-white uppercase">Thiết lập Dự án Tuyển dụng</h2>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 hover:bg-teal-600 rounded-full transition-colors text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6 custom-scrollbar">
                    
                    {/* Stats Blocks - Đồng bộ thiết kế cũ */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="bg-sky-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-sky-200">
                            <p className="text-[10px] font-black text-sky-600 uppercase tracking-widest mb-1">Số lượng Ticket</p>
                            <p className="text-2xl font-black text-sky-900">{tickets.length}</p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-orange-100">
                            <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Tổng SL Cần</p>
                            <p className="text-2xl font-black text-orange-900">{totalRequired || project.quota}</p>
                        </div>
                        <div className="bg-emerald-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-emerald-100">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Tổng đã tuyển</p>
                            <p className="text-2xl font-black text-emerald-900">{hiredCount}</p>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-purple-100">
                            <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1">Tổng chi phí</p>
                            <p className="text-2xl font-black text-purple-900">{totalCost.toLocaleString()} đ</p>
                        </div>
                    </div>

                    {/* Ticket List Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-slate-50 px-5 py-3 border-b flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-teal-600 uppercase tracking-widest flex items-center gap-2">
                                <ClipboardList className="w-4 h-4" /> Chi tiết các Ticket trong Dự án
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <tr>
                                        <th className="px-5 py-4">Vị trí</th>
                                        <th className="px-5 py-4 text-center">Số lượng</th>
                                        <th className="px-5 py-4 text-center">Đã tuyển</th>
                                        <th className="px-5 py-4">Deadline</th>
                                        <th className="px-5 py-4 text-right">Chi phí</th>
                                        <th className="px-5 py-4 text-center">Trạng thái</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="py-20 text-center">
                                                <Loader2 className="w-8 h-8 text-teal-500 animate-spin mx-auto mb-2" />
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải...</p>
                                            </td>
                                        </tr>
                                    ) : tickets.length > 0 ? (
                                        tickets.map((ticket) => (
                                            <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black text-slate-800">{ticket.position}</span>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase">{ticket.department}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className="text-sm font-black text-slate-700">{ticket.quantity}</span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className="text-sm font-black text-blue-600">0</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-xs font-bold text-slate-500">{ticket.deadline ? new Date(ticket.deadline).toLocaleDateString('en-GB') : '-'}</span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <span className="text-sm font-bold text-slate-700">0 đ</span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                                                        ticket.status === 'Approved' ? 'bg-emerald-50 text-blue-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                                                    }`}>
                                                        {ticket.status === 'Approved' ? 'Approved' : 'Pending'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="py-10 text-center text-slate-300 italic text-sm">Chưa có ticket nào được gán vào dự án này.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Project Basic Info Edit View */}
                    <div className="bg-white border text-sm font-medium border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                         <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Tên Dự án <span className="text-rose-500">*</span></label>
                                <input 
                                    readOnly
                                    value={project.name}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Mã Dự án</label>
                                <input 
                                    readOnly
                                    value={project.code || `PROJ_${project.id.slice(0, 8)}`}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-400 outline-none"
                                />
                            </div>
                        </div>

                         <div className="grid grid-cols-4 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngày bắt đầu</label>
                                <input 
                                    type="date"
                                    readOnly
                                    value={project.start_date?.split('T')[0] || ''}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngày kết thúc</label>
                                <input 
                                    type="date"
                                    readOnly
                                    value={project.end_date?.split('T')[0] || ''}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Chỉ tiêu (Người)</label>
                                <input 
                                    readOnly
                                    value={project.quota}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngân sách (VNĐ)</label>
                                <input 
                                    readOnly
                                    value={project.budget?.toLocaleString() || '0'}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 sticky bottom-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="py-2.5 px-10 bg-white hover:bg-slate-100 text-slate-600 rounded-xl text-sm font-bold border border-slate-200 transition-all active:scale-95"
                    >
                        Đóng
                    </button>
                    <button
                        className="py-2.5 px-10 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        Lưu Dự án
                    </button>
                </div>
            </div>
        </div>
    );
}

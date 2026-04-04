'use client';

import { useState, useEffect } from 'react';
import { 
    FileText, 
    Plus, 
    Search, 
    Filter, 
    MoreVertical, 
    CheckCircle2, 
    XCircle, 
    Clock,
    Building2,
    Users,
    Calendar
} from 'lucide-react';
import { ticketApi } from '@/lib/database';
import { Ticket } from '@/lib/types';
import { AddTicketModal } from '@/components/tickets/add-ticket-modal';
import { approveTicket, rejectTicket } from '@/app/actions/ticket';
import toast from 'react-hot-toast';

export default function TicketsPage() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [filter, setFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

    const loadTickets = async () => {
        setIsLoading(true);
        try {
            const data = await ticketApi.getAll();
            setTickets(data);
        } catch (error) {
            console.error('Failed to load tickets:', error);
            toast.error('Không thể tải danh sách ticket');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadTickets();
    }, []);

    const handleApprove = async (id: string) => {
        if (!confirm('Anh có chắc muốn phê duyệt đề xuất này rùi tạo Dự án mới không ạ?')) return;
        const loadingToast = toast.loading('Đang phê duyệt...');
        try {
            const res = await approveTicket(id);
            if (res.success) {
                toast.success(res.message, { id: loadingToast });
                loadTickets();
            } else {
                toast.error(res.message, { id: loadingToast });
            }
        } catch (error) {
            console.error('Failed to approve ticket:', error);
            toast.error('Có lỗi xảy ra', { id: loadingToast });
        }
    };

    const handleReject = async (id: string) => {
        if (!confirm('Anh có chắc muốn từ chối đề xuất này không?')) return;
        const loadingToast = toast.loading('Đang xử lý...');
        try {
            const res = await rejectTicket(id);
            if (res.success) {
                toast.success(res.message, { id: loadingToast });
                loadTickets();
            } else {
                toast.error(res.message, { id: loadingToast });
            }
        } catch (error) {
            console.error('Failed to reject ticket:', error);
            toast.error('Có lỗi xảy ra', { id: loadingToast });
        }
    };

    const filteredTickets = tickets.filter(t => filter === 'All' || t.status === filter);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Approved': return 'bg-primary/10 text-primary border-primary/10';
            case 'Rejected': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-amber-50 text-amber-600 border-amber-100';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Approved': return <CheckCircle2 className="w-3.5 h-3.5" />;
            case 'Rejected': return <XCircle className="w-3.5 h-3.5" />;
            default: return <Clock className="w-3.5 h-3.5" />;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/10">
                        <FileText className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Phiếu yêu cầu tuyển dụng (Tickets)</h1>
                        <p className="text-slate-500 text-sm">Quản lý và phê duyệt các đề xuất vị trí tuyển dụng mới.</p>
                    </div>
                </div>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-200 active:scale-95 text-sm"
                >
                    <Plus className="w-4 h-4" /> Tạo yêu cầu mới
                </button>
            </div>

            {/* Quick Stats & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                        <FileText className="text-slate-500 w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tổng cộng</p>
                        <p className="text-xl font-bold text-slate-900">{tickets.length}</p>
                    </div>
                </div>
                {/* ... filters ... */}
                <div className="md:col-span-3 bg-white p-2 rounded-2xl border border-slate-200 flex items-center gap-2 overflow-x-auto">
                    {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                filter === s 
                                ? 'bg-primary/10 text-primary border border-primary/20' 
                                : 'text-slate-500 hover:bg-slate-50 border border-transparent'
                            }`}
                        >
                            {s === 'All' ? 'Tất cả' : s === 'Pending' ? 'Đang chờ' : s === 'Approved' ? 'Đã duyệt' : 'Từ chối'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tickets Table/Grid */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
                {isLoading ? (
                    <div className="p-20 flex flex-col items-center justify-center gap-4">
                        <div className="w-10 h-10 border-4 border-slate-100 border-t-primary rounded-full animate-spin"></div>
                        <p className="text-slate-400 text-sm font-medium italic">Đang tải danh sách đề xuất...</p>
                    </div>
                ) : filteredTickets.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vị trí & Phòng ban</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Số lượng</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Công khai</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Trạng thái</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hạn chót</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredTickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{ticket.position}</span>
                                                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                                    <Building2 className="w-3 h-3" /> {ticket.department}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-slate-600 text-[11px] font-bold">
                                                <Users className="w-3 h-3" /> {ticket.quantity}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${ticket.is_public ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
                                                {ticket.is_public ? 'Công khai' : 'Nội bộ'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-center">
                                                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${getStatusStyle(ticket.status)}`}>
                                                    {getStatusIcon(ticket.status)}
                                                    {ticket.status === 'Pending' ? 'Đang chờ' : ticket.status === 'Approved' ? 'Đã duyệt' : 'Từ chối'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5 text-primary" />
                                                {ticket.deadline ? new Date(ticket.deadline).toLocaleDateString('vi-VN') : 'Không giới hạn'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center justify-end gap-2">
                                                {ticket.status === 'Pending' ? (
                                                    <>
                                                        <button 
                                                            onClick={() => handleReject(ticket.id)}
                                                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-95 border border-transparent hover:border-rose-100"
                                                            title="Từ chối"
                                                        >
                                                            <XCircle className="w-5 h-5" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleApprove(ticket.id)}
                                                            className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all active:scale-95 border border-transparent hover:border-primary/20 shadow-sm"
                                                            title="Phê duyệt"
                                                        >
                                                            <CheckCircle2 className="w-5 h-5" />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
                                                        <MoreVertical className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-20 flex flex-col items-center justify-center gap-4 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                            <FileText className="text-slate-200 w-10 h-10" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Chưa có đề xuất nào</h3>
                        <p className="text-slate-500 text-sm max-w-xs mx-auto italic">Khi có đề xuất tuyển dụng mới từ các phòng ban, chúng sẽ xuất hiện tại đây rùi ạ.</p>
                        <button 
                            onClick={() => setIsAddModalOpen(true)}
                            className="text-primary font-bold text-sm mt-4 hover:underline flex items-center gap-1"
                        >
                            <Plus className="w-4 h-4" /> Tạo đề xuất đầu tiên
                        </button>
                    </div>
                )}
            </div>

            <AddTicketModal 
                isOpen={isAddModalOpen} 
                onClose={() => setIsAddModalOpen(false)} 
                onSuccess={loadTickets} 
            />
        </div>
    );
}

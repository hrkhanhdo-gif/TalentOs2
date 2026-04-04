'use client';

import React, { useState } from 'react';
import { Ticket } from '@/lib/types';
import { 
    X, 
    Briefcase, 
    Users, 
    DollarSign, 
    Calendar, 
    CheckCircle2, 
    XCircle,
    FileText,
    Building2,
    Target,
    Clock,
    UserCircle,
    MapPin,
    GraduationCap,
    Heart,
    Rocket
} from 'lucide-react';

interface TicketDetailModalProps {
    ticket: Ticket | null;
    isOpen: boolean;
    onClose: () => void;
    onApprove?: (id: string) => void;
    onReject?: (id: string) => void;
}

export function TicketDetailModal({ 
    ticket, 
    isOpen, 
    onClose, 
    onApprove, 
    onReject 
}: TicketDetailModalProps) {
    const [activeTab, setActiveTab] = useState<'info' | 'jd'>('info');

    if (!isOpen || !ticket) return null;

    const ticketCode = `TICK_${ticket.id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
    const statusColor = {
        'Pending': 'bg-amber-100 text-amber-600 border-amber-200',
        'Approved': 'bg-emerald-100 text-emerald-600 border-emerald-200',
        'Rejected': 'bg-rose-100 text-rose-600 border-rose-200'
    }[ticket.status];

    const isPending = ticket.status === 'Pending';
    
    const cleanPosition = ticket.position.includes(':') ? ticket.position.split(':').pop() || ticket.position : ticket.position;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
                
                {/* Header Teal - Styled like AddTicketModal */}
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5" />
                        <h2 className="text-sm font-bold tracking-wide">Chi tiết Phiếu yêu cầu Tuyển dụng</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-blue-700 rounded-full transition-colors text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6 custom-scrollbar">
                    
                    {/* Báo Cáo Nhanh (Stats Cards) - Identical to AddTicketModal */}
                    <div className="grid grid-cols-4 gap-4">
                        <StatCard label="SỐ LƯỢNG TUYỂN" value={`0/${ticket.quantity}`} color="bg-sky-50 text-sky-600" />
                        <StatCard label="CHI PHÍ ĐÃ CHI" value="0 đ" color="bg-blue-50 text-blue-600" />
                        <StatCard label="DEADLINE" sub="Ngày nữa" value={ticket.deadline ? Math.max(0, Math.ceil((new Date(ticket.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24))).toString() : '-'} color="bg-amber-50 text-amber-600" />
                        <StatCard label="HIỆU QUẢ (%)" sub="(Đúng hạn/Yêu cầu)" value="0.0%" color="bg-fuchsia-50 text-fuchsia-600" />
                    </div>

                    {/* Quick Profile Summary */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-5">
                         <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 flex-shrink-0">
                             <Briefcase className="w-8 h-8" />
                         </div>
                         <div className="flex-1">
                             <div className="flex items-center gap-3 mb-1">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{ticketCode}</span>
                                 <span className={`text-[10px] font-black px-2.5 py-0.5 rounded border uppercase tracking-wider ${statusColor}`}>
                                     {ticket.status === 'Pending' ? 'ĐANG CHỜ DUYỆT' : ticket.status === 'Approved' ? 'ĐÃ PHÊ DUYỆT' : 'TỪ CHỐI'}
                                 </span>
                             </div>
                             <h2 className="text-2xl font-black text-slate-900 leading-tight mb-1">{cleanPosition}</h2>
                             <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                                 <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-slate-300" /> {ticket.department}</span>
                                 <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                 <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-300" /> {ticket.deadline ? new Date(ticket.deadline).toLocaleDateString('vi-VN') : 'Không thời hạn'}</span>
                             </div>
                         </div>
                    </div>

                    {/* Phê duyệt Block (If Pending) */}
                    {ticket.status === 'Pending' && (onApprove || onReject) && (
                        <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 shadow-sm space-y-4">
                            <h3 className="text-xs font-bold text-sky-800 uppercase tracking-widest flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" /> Phê duyệt Ticket (Admin Only)
                            </h3>
                            <div className="flex items-end gap-4">
                                 <div className="flex-1 space-y-1.5">
                                     <label className="text-[10px] font-bold text-sky-700 uppercase tracking-wider">Trạng thái hiện tại</label>
                                     <div className="bg-white border border-sky-200 rounded-xl px-4 py-2.5 text-sm font-bold text-sky-900 shadow-sm">
                                         Đang chờ xử lý...
                                     </div>
                                 </div>
                                 <button onClick={() => onApprove?.(ticket.id)} className="bg-blue-600 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition-colors">Duyệt</button>
                                 <button onClick={() => onReject?.(ticket.id)} className="bg-rose-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-rose-600 transition-colors">Từ chối</button>
                            </div>
                        </div>
                    )}

                    {/* Tabs Box - Identical to AddTicketModal */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex-1">
                        <div className="flex border-b border-slate-200">
                            <button 
                                onClick={() => setActiveTab('info')}
                                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${activeTab === 'info' ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                            >
                                <div className={`w-3 h-3 rounded-full ${activeTab === 'info' ? 'bg-blue-600' : 'bg-slate-300'}`}></div> Thông tin yêu cầu
                            </button>
                            <button 
                                onClick={() => setActiveTab('jd')}
                                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${activeTab === 'jd' ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                            >
                                <Briefcase className={`w-4 h-4 ${activeTab === 'jd' ? 'text-blue-600' : 'text-slate-400'}`} /> Thông tin tuyển dụng (JD)
                            </button>
                        </div>

                        <div className="p-6">
                            {activeTab === 'info' ? (
                                <div className="space-y-6">
                                    {/* Hàng 1: Cơ bản */}
                                    <div className="grid grid-cols-3 gap-6">
                                        <InfoItem label="Dự án liên kết" value={ticket.project_id ? 'Đã liên kết Dự án' : 'Vãng lai'} icon={Rocket} />
                                        <InfoItem label="Vị trí/Chức danh" value={cleanPosition} icon={Target} />
                                        <InfoItem label="Số lượng cần tuyển" value={ticket.quantity?.toString() || '0'} icon={Users} />
                                    </div>

                                    {/* Hàng 2: Phòng ban & Làm việc */}
                                    <div className="grid grid-cols-3 gap-6">
                                        <InfoItem label="Phòng ban" value={ticket.department || 'Chưa xác định'} icon={Building2} />
                                        <InfoItem label="Hình thức LV" value={ticket.work_type || 'Toàn thời gian'} icon={Clock} />
                                        <InfoItem label="Văn phòng LV" value={ticket.office || 'Chưa cập nhật'} icon={MapPin} />
                                    </div>

                                    <div className="pt-4 border-t border-slate-100">
                                         <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-4">Yêu cầu sơ bộ ứng viên</h4>
                                         <div className="grid grid-cols-3 gap-6">
                                             <InfoItem label="Giới tính" value={ticket.gender || 'Không yêu cầu'} icon={Heart} />
                                             <InfoItem label="Độ tuổi" value={ticket.age || 'Không yêu cầu'} icon={UserCircle} />
                                             <InfoItem label="Trình độ" value={ticket.education || 'Đại học'} icon={GraduationCap} />
                                             <div className="col-span-2">
                                                 <InfoItem label="Chuyên ngành" value={ticket.major || 'Đúng chuyên ngành'} icon={Briefcase} />
                                             </div>
                                             <InfoItem label="Kinh nghiệm" value={ticket.experience || 'Theo JD'} icon={Clock} />
                                         </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100">
                                         <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-4">Thời gian & Quản lý</h4>
                                         <div className="grid grid-cols-3 gap-6">
                                             <InfoItem label="Mức lương đề xuất" value={ticket.salary_range || 'Thỏa thuận'} icon={DollarSign} />
                                             <InfoItem label="Ngày cần NS" value={ticket.date_needed ? new Date(ticket.date_needed).toLocaleDateString('vi-VN') : 'Sớm nhất'} icon={Calendar} />
                                             <InfoItem label="Hạn định tuyển" value={ticket.deadline ? new Date(ticket.deadline).toLocaleDateString('vi-VN') : 'Không thời hạn'} icon={Calendar} />
                                         </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                     <div className="space-y-4">
                                         <div className="space-y-1.5">
                                             <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Tiêu đề tin tuyển dụng</label>
                                             <div className="bg-slate-50 border border-blue-100 rounded-xl px-4 py-3 font-bold text-slate-800">
                                                 {ticket.jd_title || cleanPosition}
                                             </div>
                                         </div>
                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Mô tả công việc</label>
                                                <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs font-medium text-slate-600 leading-relaxed min-h-[150px] whitespace-pre-line">
                                                    {ticket.jd_description || 'Chưa cung cấp mô tả.'}
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Yêu cầu công việc</label>
                                                <div className="bg-rose-50/20 border border-rose-100 rounded-xl p-4 text-xs font-medium text-slate-600 leading-relaxed min-h-[150px] whitespace-pre-line">
                                                    {ticket.requirements || 'Chưa cung cấp yêu cầu.'}
                                                </div>
                                            </div>
                                         </div>
                                         <div className="space-y-1.5">
                                             <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Quyền lợi ứng viên</label>
                                             <div className="bg-blue-50/20 border border-blue-100 rounded-xl p-4 text-xs font-medium text-slate-600 leading-relaxed whitespace-pre-line">
                                                 {ticket.jd_benefits || 'Chưa cung cấp quyền lợi.'}
                                             </div>
                                         </div>
                                     </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* Footer Submit */}
                <div className="p-5 border-t border-slate-100 bg-white flex justify-center gap-3 sticky bottom-0 z-20">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-black transition-all"
                    >
                        Đóng cửa sổ
                    </button>
                    {isPending && onApprove && (
                        <button
                            onClick={() => onApprove?.(ticket.id)}
                            className="flex-[2] py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-black shadow-lg shadow-blue-100 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Phê duyệt Ticket
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, sub, value, color }: { label: string, sub?: string, value: string, color: string }) {
    return (
        <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center ${color} border-current/20 shadow-sm shadow-current/5`}>
             <p className="text-[9px] uppercase font-black tracking-widest opacity-80 mb-1">{label}</p>
             <p className="text-2xl font-black tracking-tight">{value}</p>
             {sub && <p className="text-[9px] font-bold mt-1 opacity-70">{sub}</p>}
        </div>
    )
}

function InfoItem({ label, value, icon: Icon, color = "text-slate-800" }: { label: string, value: string, icon: any, color?: string }) {
    return (
        <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                <Icon className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                <p className={`text-sm font-black ${color}`}>{value}</p>
            </div>
        </div>
    )
}

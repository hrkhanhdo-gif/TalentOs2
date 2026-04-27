'use client';

import React, { useState } from 'react';
import { 
    Search, X, ExternalLink, Calendar, 
    CheckCircle2, Circle, Clock, Mail, 
    Phone, ChevronRight, AlertCircle, Info
} from 'lucide-react';
import { careersApi } from '@/lib/database';
import { lookupApplicationsAction } from '@/app/actions/careers';
import { Application } from '@/lib/types';
import toast from 'react-hot-toast';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    orgId: string;
}

export default function ApplicationLookupModal({ isOpen, onClose, orgId }: Props) {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<Application[] | null>(null);
    const [selectedApp, setSelectedApp] = useState<Application | null>(null);

    async function handleSearch() {
        if (!email.trim() && !phone.trim()) {
            toast.error("Vui lòng nhập Email hoặc Số điện thoại để tra cứu.");
            return;
        }

        setIsLoading(true);
        try {
            const result = await lookupApplicationsAction(email, phone, orgId);
            
            if (result.success) {
                const data = result.data || [];
                setResults(data);
                if (data.length > 0) {
                    setSelectedApp(data[0]);
                } else {
                    setSelectedApp(null);
                }
            } else {
                toast.error(result.message || "Đã có lỗi xảy ra.");
            }
        } catch (error) {
            console.error("Lỗi tra cứu hồ sơ:", error);
            // Chỉ báo lỗi nếu có lỗi hệ thống thật sự (vd: mất mạng, lỗi server)
            toast.error("Không thể kết nối với máy chủ. Vui lòng thử lại sau.");
        } finally {
            setIsLoading(false);
        }
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center font-sans">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div className="relative bg-white w-full max-w-5xl h-[85vh] rounded-[2.5rem] shadow-2xl flex overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Left Sidebar: Form & List */}
                <div className="w-1/3 border-r border-slate-100 flex flex-col bg-slate-50/50">
                    <div className="p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-800 tracking-tight">Tra cứu hồ sơ</h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="Email của bạn"
                                    className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20 outline-none transition-all shadow-sm"
                                />
                            </div>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input 
                                    type="tel" 
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    placeholder="Số điện thoại"
                                    className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20 outline-none transition-all shadow-sm"
                                />
                            </div>
                            <button 
                                onClick={handleSearch}
                                disabled={isLoading}
                                className="w-full py-4 bg-blue-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isLoading ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <Search size={16} />}
                                Tìm kiếm
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Lịch sử ứng tuyển</h3>
                        
                        {!results && !isLoading && (
                            <div className="py-12 text-center space-y-4 px-4 bg-white/50 border border-dashed border-slate-200 rounded-3xl">
                                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                                    <Info size={24} />
                                </div>
                                <p className="text-xs font-bold text-slate-400 leading-relaxed italic">Nhập thông tin để xem trạng thái hồ sơ của bạn.</p>
                            </div>
                        )}

                        {results && results.length === 0 && (
                            <div className="py-12 text-center space-y-4 bg-amber-50 border border-amber-100 rounded-3xl px-6 animate-in fade-in zoom-in duration-300">
                                <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
                                    <AlertCircle size={24} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Không có dữ liệu</p>
                                    <p className="text-xs font-bold text-amber-700/70 leading-relaxed italic">
                                        Không tìm thấy hồ sơ ứng viên với thông tin trên. Vui lòng kiểm tra lại Email/SĐT trước khi nhập lại.
                                    </p>
                                </div>
                            </div>
                        )}

                        {results && results.map((app) => (
                            <button
                                key={app.id}
                                onClick={() => setSelectedApp(app)}
                                className={`w-full p-6 rounded-[2rem] border transition-all text-left animate-in fade-in slide-in-from-left-4 ${
                                    selectedApp?.id === app.id 
                                    ? 'bg-white border-blue-500 shadow-xl shadow-blue-500/5 ring-1 ring-blue-500' 
                                    : 'bg-white border-slate-100 hover:border-blue-200'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className={`p-1.5 rounded-lg ${app.status === 'Rejected' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>
                                        <Clock size={12} />
                                    </div>
                                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{new Date(app.applied_at).toLocaleDateString()}</span>
                                </div>
                                <h4 className="text-sm font-black text-slate-800 line-clamp-2 mb-1">{app.ticket?.position}</h4>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black uppercase italic ${app.status === 'Rejected' ? 'text-rose-400' : 'text-blue-500'}`}>
                                        {app.status === 'Rejected' ? 'Dừng hồ sơ' : app.stage?.name || 'Mới nhận'}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Content: Details & Stepper */}
                <div className="flex-1 bg-white relative overflow-hidden flex flex-col">
                    {/* Background abstract decoration */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-[100px] opacity-20 -mr-48 -mt-48"></div>
                    
                    {!selectedApp ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-20 space-y-6 relative z-10">
                            <div className="w-32 h-32 bg-slate-50 rounded-[3rem] border border-slate-100 flex items-center justify-center text-slate-200">
                                <Search size={64} />
                            </div>
                            <h3 className="text-2xl font-black text-slate-300 tracking-tight uppercase italic">Xem chi tiết hành trình</h3>
                            <p className="text-sm font-bold text-slate-400 max-w-sm leading-relaxed px-8">
                                Chọn một đơn ứng tuyển từ danh sách bên trái để xem tiến độ và thông báo cụ thể từ bộ phận tuyển dụng.
                            </p>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col relative z-10">
                            {/* App Header */}
                            <div className="p-10 border-b border-slate-50 flex items-start justify-between">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-blue-100 italic">
                                            Chi tiết đơn ứng tuyển
                                        </span>
                                        {selectedApp.ticket_id && (
                                            <a 
                                                href={`/careers/${selectedApp.ticket_id}`} 
                                                target="_blank"
                                                className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-blue-500 transition-colors"
                                            >
                                                Xem JD <ExternalLink size={12} />
                                            </a>
                                        )}
                                    </div>
                                    <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">
                                        {selectedApp.ticket?.position}
                                    </h2>
                                    <div className="flex items-center gap-6 pt-2">
                                        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                                            <Calendar size={14} />
                                            Ngày nộp: {new Date(selectedApp.applied_at).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                                            <Clock size={14} />
                                            ID: #{selectedApp.id.substring(0, 8)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 p-10 flex gap-16 overflow-y-auto">
                                {/* Message & Info */}
                                <div className="flex-1 space-y-10">
                                    <div className={`p-10 rounded-[2.5rem] border animate-in slide-in-from-bottom-4 duration-500 ${selectedApp.status === 'Rejected' ? 'bg-rose-50/50 border-rose-100' : 'bg-blue-50/50 border-blue-100'}`}>
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-xl ${selectedApp.status === 'Rejected' ? 'bg-rose-500 text-white shadow-rose-500/20' : 'bg-blue-500 text-white shadow-blue-500/20'}`}>
                                            {selectedApp.status === 'Rejected' ? <AlertCircle size={28} /> : <Clock size={28} />}
                                        </div>
                                        <h3 className="text-xl font-black text-slate-800 tracking-tight mb-4 uppercase italic">Thông báo từ hệ thống</h3>
                                        <p className="text-sm font-bold text-slate-500 leading-relaxed italic">
                                            {selectedApp.status === 'Rejected' ? (
                                                "Hồ sơ của bạn chưa phù hợp với công ty lúc này, bạn hoàn toàn có thể ứng tuyển lại trong thời gian khác."
                                            ) : (
                                                "Chào bạn, hồ sơ của bạn đã được tiếp nhận thành công. Công ty cần tối đa 7 ngày để xử lý hồ sơ vui lòng chờ đợi hoặc liên hệ đến bộ phận tuyển dụng để được hỗ trợ."
                                            )}
                                        </p>
                                        
                                        {!selectedApp.status.includes('Rejected') && (
                                            <div className="mt-8 pt-8 border-t border-blue-100 flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                                                    <Info size={18} />
                                                </div>
                                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-relaxed">Bộ phận HR đang thẩm định <br /> học vấn & kinh nghiệm của bạn</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="bg-white p-8 rounded-3xl border border-slate-50 shadow-sm space-y-4">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hỗ trợ tuyển dụng</h4>
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
                                                    <Mail size={18} />
                                                </div>
                                                <div className="text-xs font-bold text-slate-700">jobs@company.vn</div>
                                            </div>
                                        </div>
                                        <div className="bg-white p-8 rounded-3xl border border-slate-50 shadow-sm space-y-4">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian làm việc</h4>
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
                                                    <Clock size={18} />
                                                </div>
                                                <div className="text-xs font-bold text-slate-700">T2 - T6 | 08:30 - 17:30</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Vertical Stepper */}
                                <div className="w-64 flex flex-col pt-4">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 text-center">Tiến độ hồ sơ</h3>
                                    
                                    <div className="relative space-y-12 pl-12">
                                        {/* Connector Line */}
                                        <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

                                        {/* Stages */}
                                        {['Hồ sơ mới', 'Sơ loại', 'Phỏng vấn', 'Đề nghị', 'Trúng tuyển'].map((step, idx) => {
                                            const isActive = !selectedApp.status.includes('Rejected') && idx <= 1; // Logic placeholder
                                            const isDone = !selectedApp.status.includes('Rejected') && idx < 1; // Logic placeholder
                                            const isCurrent = !selectedApp.status.includes('Rejected') && idx === 1; // Logic placeholder
                                            const isFailed = selectedApp.status === 'Rejected' && idx === 1;

                                            return (
                                                <div key={idx} className="relative group">
                                                    {/* Node */}
                                                    <div className={`absolute -left-12 top-0.5 w-9 h-9 rounded-xl flex items-center justify-center border-4 border-white shadow-lg transition-all z-10 ${
                                                        isFailed ? 'bg-rose-500 text-white' :
                                                        isDone ? 'bg-emerald-500 text-white' :
                                                        isCurrent ? 'bg-blue-500 text-white scale-125' :
                                                        'bg-slate-100 text-slate-300'
                                                    }`}>
                                                        {isDone ? <CheckCircle2 size={16} /> : isFailed ? <X size={16} /> : <Circle size={8} fill="currentColor" />}
                                                    </div>

                                                    {/* Content */}
                                                    <div className="space-y-1">
                                                        <h4 className={`text-xs font-black uppercase tracking-widest ${isCurrent ? 'text-blue-500' : isFailed ? 'text-rose-500' : 'text-slate-400'}`}>
                                                            {step}
                                                        </h4>
                                                        <p className="text-[10px] font-bold text-slate-400 italic">
                                                            {isDone ? "Đã hoàn thành" : isCurrent ? "Đang xử lý" : isFailed ? "Dừng tại đây" : "Chờ thực hiện"}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

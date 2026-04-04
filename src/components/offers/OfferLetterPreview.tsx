'use client';

import React from 'react';
import { 
    FileText, CheckCircle2, 
    Calendar, MapPin, Briefcase, 
    User, DollarSign, Award,
    XCircle, Clock
} from 'lucide-react';

interface OfferLetterPreviewProps {
    offer: any;
    candidate: any;
    onClose?: () => void;
}

export default function OfferLetterPreview({ offer, candidate, onClose }: OfferLetterPreviewProps) {
    if (!offer) return null;

    const statusColors = {
        'Draft': 'bg-slate-100 text-slate-400 border-slate-200',
        'Pending Approval': 'bg-amber-100 text-amber-600 border-amber-200',
        'Approved': 'bg-emerald-100 text-emerald-600 border-emerald-200',
        'Rejected': 'bg-rose-100 text-rose-600 border-rose-200',
        'Sent': 'bg-blue-100 text-blue-600 border-blue-200'
    };

    const statusIcons = {
        'Draft': <Clock size={16} />,
        'Pending Approval': <Clock size={16} />,
        'Approved': <CheckCircle2 size={16} />,
        'Rejected': <XCircle size={16} />,
        'Sent': <CheckCircle2 size={16} />
    };

    return (
        <div className="bg-slate-100/50 p-8 rounded-[3rem] border-4 border-white shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
            {/* Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 pointer-events-none opacity-[0.03] select-none">
                <h1 className="text-[15rem] font-black uppercase tracking-widest whitespace-nowrap">
                    {offer.status}
                </h1>
            </div>

            {/* Document Header */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-12 space-y-12 relative z-10 border border-slate-100">
                <div className="flex justify-between items-start">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                                <Award size={24} />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">THƯ MỜI NHẬN VIỆC</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border flex items-center gap-2 ${statusColors[offer.status as keyof typeof statusColors]}`}>
                                {statusIcons[offer.status as keyof typeof statusIcons]}
                                {offer.status}
                            </span>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã hiệu Offer</p>
                        <p className="text-sm font-bold text-slate-900">#OFF-{offer.id?.substring(0, 8).toUpperCase()}</p>
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* Salutation */}
                <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-600">Thân gửi <span className="text-slate-900 font-black">{candidate.name}</span>,</p>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">
                        Chúng tôi vô cùng ấn tượng với năng lực và những chia sẻ của bạn trong quá trình phỏng vấn. Thay mặt ban lãnh đạo công ty, tôi rất hân hạnh gửi đến bạn lời mời gia nhập đội ngũ của chúng tôi với các điều khoản chi tiết như sau:
                    </p>
                </div>

                {/* Offer Details Grid */}
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <DetailItem icon={<Briefcase size={16} />} label="Vị trí đảm nhiệm" value={offer.position || 'N/A'} />
                        <DetailItem icon={<DollarSign size={16} />} label="Lương Gross" value={`${offer.basic_salary?.toLocaleString()} VNĐ`} />
                        <DetailItem icon={<Calendar size={16} />} label="Ngày nhận việc" value={new Date(offer.onboarding_date).toLocaleDateString('vi-VN')} />
                    </div>
                    <div className="space-y-6">
                        <DetailItem icon={<Clock size={16} />} label="Thời gian thử việc" value={`${offer.probation_months} Tháng`} />
                        <DetailItem icon={<Award size={16} />} label="Lương thử việc" value={`${offer.probation_salary_percent}% Lương chính thức`} />
                        <DetailItem icon={<MapPin size={16} />} label="Địa điểm làm việc" value="Văn phòng chính (TP.HCM)" />
                    </div>
                </div>

                {/* Benefits Section */}
                <div className="bg-slate-50 rounded-3xl p-8 space-y-4 border border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-500" /> Chế độ đãi ngộ & Phúc lợi
                    </h4>
                    <ul className="grid grid-cols-2 gap-3">
                        {['Bảo hiểm full lương', '14 ngày phép năm', 'Lương tháng 13', 'Thưởng performance', 'Review lương 2 lần/năm', 'Trang thiết bị Macbook Pro'].map((b, i) => (
                            <li key={i} className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> {b}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Signatories */}
                <div className="flex justify-between items-end pt-8">
                    <div className="space-y-12">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Người gửi</p>
                            <p className="text-sm font-black text-slate-900 underline decoration-blue-500/30 decoration-4">Bộ phận Tuyển dụng</p>
                        </div>
                    </div>
                    <div className="text-right space-y-12">
                        <div className="space-y-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phê duyệt bởi</p>
                            {offer.status === 'Approved' ? (
                                <div className="flex flex-col items-end gap-2">
                                    <div className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-xl text-[10px] font-black uppercase flex items-center gap-2">
                                        <CheckCircle2 size={14} /> Đã ký điện tử
                                    </div>
                                    <p className="text-sm font-black text-slate-900">Ban Giám Đốc</p>
                                </div>
                            ) : (
                                <p className="text-sm font-bold text-slate-300 italic">Đang chờ phê duyệt...</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            
            <p className="text-center mt-8 text-[9px] font-bold text-slate-300 uppercase tracking-[0.3em]">
                Bản quyền tài liệu thuộc về TalentOS Recruitment Platform
            </p>
        </div>
    );
}

function DetailItem({ icon, label, value }: { icon: any, label: string, value: string }) {
    return (
        <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                {icon}
            </div>
            <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                <p className="text-sm font-black text-slate-800 tracking-tight">{value}</p>
            </div>
        </div>
    );
}

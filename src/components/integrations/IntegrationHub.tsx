'use client';

import React, { useState } from 'react';
import { 
    Linkedin, Globe, Mail, 
    CheckCircle2, AlertCircle, 
    ArrowRight, Settings2, Plus,
    Loader2, Share2, Zap,
    Calendar, Layers
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function IntegrationHub() {
    const [connectedApps, setConnectedApps] = useState<string[]>(['Gmail']);
    const [isConnecting, setIsConnecting] = useState<string | null>(null);

    const handleConnect = (appName: string) => {
        setIsConnecting(appName);
        // Simulate OAuth Flow
        setTimeout(() => {
            setConnectedApps(prev => [...prev, appName]);
            setIsConnecting(null);
            toast.success(`Đã kết nối thành công với ${appName}!`);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] p-10 font-sans">
            {/* Header */}
            <div className="max-w-6xl mx-auto mb-12 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                        <Layers size={14} /> Hệ sinh thái TalentOS
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-amber-100">
                        <Zap size={12} className="fill-amber-600" /> Sandbox Mode
                    </div>
                </div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">TRUNG TÂM KẾT NỐI</h1>
                <p className="text-slate-500 font-medium max-w-2xl underline decoration-blue-500/10 underline-offset-8 decoration-4">
                    Kết nối TalentOS với các nền tảng yêu thích của bạn. Hiện đang ở chế độ **Mô phỏng (Sandbox)** nhằm trình diễn khả năng đồng bộ dữ liệu doanh nghiệp.
                </p>
                
                <div className="p-4 bg-slate-900 rounded-3xl text-white/80 text-[10px] font-bold border border-white/10 flex items-center justify-between group shadow-xl max-w-2xl">
                    <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center text-blue-400">
                            <AlertCircle size={16} />
                         </div>
                         <span>Lưu ý: Để vận hành thực tế, bạn cần cung cấp **Client ID & Client Secret** từ các nền tảng (LinkedIn, Gmail API).</span>
                    </div>
                    <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all">Xem HD</button>
                </div>
            </div>

            {/* Grid */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* LinkedIn Card */}
                <IntegrationCard 
                    title="LinkedIn"
                    description="Đồng bộ hồ sơ ứng viên, kỹ năng và kinh nghiệm làm việc trực tiếp từ mạng lưới chuyên nghiệp nhất thế giới."
                    icon={<Linkedin size={32} />}
                    color="bg-[#0A66C2]"
                    isConnected={connectedApps.includes('LinkedIn')}
                    isConnecting={isConnecting === 'LinkedIn'}
                    onConnect={() => handleConnect('LinkedIn')}
                    features={['Nhập Profile 1-click', 'Đồng bộ kỹ năng', 'Đăng tin tuyển dụng']}
                />

                {/* Indeed Card */}
                <IntegrationCard 
                    title="Indeed"
                    description="Tự động thu thập hồ sơ từ đợt tuyển dụng trên Indeed về pipeline của TalentOS."
                    icon={<Globe size={32} />}
                    color="bg-[#2164f3]"
                    isConnected={connectedApps.includes('Indeed')}
                    isConnecting={isConnecting === 'Indeed'}
                    onConnect={() => handleConnect('Indeed')}
                    features={['Import hồ sơ tự động', 'Theo dõi nguồn ứng viên']}
                />

                {/* Gmail Card (Already Connected) */}
                <IntegrationCard 
                    title="Gmail"
                    description="Quản lý hội thoại, đặt lịch phỏng vấn và gửi mail cá nhân hóa ngay tại TalentOS."
                    icon={<Mail size={32} />}
                    color="bg-[#EA4335]"
                    isConnected={connectedApps.includes('Gmail')}
                    isConnecting={isConnecting === 'Gmail'}
                    onConnect={() => handleConnect('Gmail')}
                    features={['Phủ sóng Gmail UI', 'Đồng bộ Inbox']}
                />

                {/* Google Calendar Card */}
                <IntegrationCard 
                    title="Google Calendar"
                    description="Tự động đặt lịch phỏng vấn, kiểm tra thời gian trống của Manager và gửi lời mời Meet."
                    icon={<Calendar size={32} />}
                    color="bg-[#4285F4]"
                    isConnected={connectedApps.includes('Google Calendar')}
                    isConnecting={isConnecting === 'Google Calendar'}
                    onConnect={() => handleConnect('Google Calendar')}
                    features={['Tự động đặt lịch', 'Đồng bộ Google Meet']}
                />

                {/* Slack Card */}
                <IntegrationCard 
                    title="Slack"
                    description="Nhận thông báo tức thì về ứng viên mới, lịch phỏng vấn và phê duyệt Offer qua Slack."
                    icon={<Zap size={32} />}
                    color="bg-[#4A154B]"
                    isConnected={connectedApps.includes('Slack')}
                    isConnecting={isConnecting === 'Slack'}
                    onConnect={() => handleConnect('Slack')}
                    features={['Thông báo tức thì', 'Phê duyệt nhanh']}
                />

                {/* Partner Placeholder */}
                <div className="bg-slate-100 rounded-[2.5rem] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center p-10 text-center space-y-4 group hover:border-blue-200 transition-all">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all shadow-sm">
                        <Plus size={32} />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-sm font-black text-slate-400 group-hover:text-slate-600 transition-colors">Thêm đối tác mới</h3>
                        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Sắp ra mắt trong 2027</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function IntegrationCard({ title, description, icon, color, isConnected, isConnecting, onConnect, features }: any) {
    return (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40 border border-slate-50 flex flex-col h-full group hover:shadow-2xl hover:translate-y-[-8px] transition-all duration-500 relative overflow-hidden">
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-[0.03] rounded-bl-[5rem] -mr-8 -mt-8`}></div>

            <div className="space-y-6 flex-1 relative z-10">
                <div className="flex justify-between items-start">
                    <div className={`w-16 h-16 ${color} text-white rounded-[1.5rem] flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-500`}>
                        {icon}
                    </div>
                    {isConnected ? (
                        <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 border border-emerald-100">
                            <CheckCircle2 size={12} /> Đã kết nối
                        </span>
                    ) : (
                        <span className="px-4 py-1.5 bg-slate-100 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-widest">
                            Chưa kết nối
                        </span>
                    )}
                </div>

                <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-all">{title}</h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-3">
                        {description}
                    </p>
                </div>

                <ul className="space-y-2">
                    {features.map((f: string, i: number) => (
                        <li key={i} className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full opacity-50" /> {f}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="pt-8 mt-auto border-t border-slate-50 relative z-10">
                {isConnected ? (
                    <button className="w-full py-4 text-xs font-black uppercase text-slate-400 hover:text-rose-500 transition-all flex items-center justify-center gap-2">
                        <Settings2 size={16} /> Gỡ kết nối
                    </button>
                ) : (
                    <button 
                        onClick={onConnect}
                        disabled={isConnecting}
                        className={`w-full py-5 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 ${
                            isConnecting 
                            ? 'bg-slate-100 text-slate-300' 
                            : `${color} text-white hover:opacity-90 shadow-blue-200`
                        }`}
                    >
                        {isConnecting ? (
                            <Loader2 className="animate-spin" size={16} />
                        ) : (
                            <><Zap size={16} /> Kết nối ngay <ArrowRight size={16} /></>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}

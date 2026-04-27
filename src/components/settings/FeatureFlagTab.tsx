'use client';

import React, { useState, useEffect } from 'react';
import { 
    Zap, Brain, FileText, Mail, 
    CheckCircle2, XCircle, Loader2, Info
} from 'lucide-react';
import { featureApi } from '@/lib/feature';
import { waitForAuth } from '@/lib/supabase';
import toast from 'react-hot-toast';

const FEATURE_METADATA = [
    { 
        id: 'cv_parsing', 
        name: 'Quét CV (CV Parsing)', 
        desc: 'Tự động trích xuất thông tin từ file PDF/Docx của ứng viên.', 
        icon: FileText, 
        color: 'text-indigo-500', 
        bg: 'bg-indigo-50' 
    },
    { 
        id: 'jd_generator', 
        name: 'Tạo JD (JD Generator)', 
        desc: 'Sử dụng AI để soạn thảo mô tả công việc chuyên nghiệp.', 
        icon: Brain, 
        color: 'text-amber-500', 
        bg: 'bg-amber-50' 
    },
    { 
        id: 'interview_coach', 
        name: 'Gợi ý phỏng vấn (Coach)', 
        desc: 'Người thông thái ảo gợi ý câu hỏi và đánh giá ứng viên.', 
        icon: Zap, 
        color: 'text-rose-500', 
        bg: 'bg-rose-50' 
    },
    { 
        id: 'email_outreach', 
        name: 'Soạn Email AI (Outreach)', 
        desc: 'Viết lời mời phỏng vấn hoặc thư từ chối tự động bằng AI.', 
        icon: Mail, 
        color: 'text-emerald-500', 
        bg: 'bg-emerald-50' 
    }
];

export function FeatureFlagTab() {
    const [isLoading, setIsLoading] = useState(true);
    const [flags, setFlags] = useState<any[]>([]);
    const [isUpdating, setIsUpdating] = useState<string | null>(null);

    useEffect(() => {
        loadFlags();
    }, []);

    const loadFlags = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const data = await featureApi.getAll();
            setFlags(data || []);
        } catch (error) {
            console.error("Lỗi khi tải feature flags:", error);
            toast.error("Không thể tải cấu hình tính năng.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle = async (featureName: string, currentlyEnabled: boolean) => {
        setIsUpdating(featureName);
        try {
            await featureApi.setEnabled(featureName, !currentlyEnabled);
            toast.success(`${currentlyEnabled ? 'Đã tắt' : 'Đã bật'} tính năng thành công!`);
            loadFlags();
        } catch (error) {
            toast.error("Lỗi khi cập nhật tính năng.");
        } finally {
            setIsUpdating(null);
        }
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic mb-2">Tính năng AI (Premium)</h2>
                <p className="text-sm font-bold text-slate-400 italic">Bật hoặc tắt các module trí tuệ nhân tạo riêng lẻ cho tổ chức của bạn.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {FEATURE_METADATA.map((f) => {
                    const flag = flags.find(fl => fl.feature_name === f.id);
                    const isEnabled = flag?.enabled !== false; // Mặc định là true nếu chưa set

                    return (
                        <div key={f.id} className="group bg-white border border-slate-100 p-6 rounded-[32px] hover:shadow-xl hover:shadow-indigo-500/5 transition-all relative overflow-hidden">
                            <div className="flex items-start justify-between relative z-10">
                                <div className="flex gap-4">
                                    <div className={`${f.bg} ${f.color} p-4 rounded-2xl`}>
                                        <f.icon size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-black text-slate-800 tracking-tight">{f.name}</h4>
                                        <p className="text-[10px] font-bold text-slate-400 max-w-[200px] leading-relaxed italic">{f.desc}</p>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => handleToggle(f.id, isEnabled)}
                                    disabled={isUpdating === f.id}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ring-offset-2 ring-2 ring-transparent focus:ring-primary/20 ${isEnabled ? 'bg-primary' : 'bg-slate-200'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                                    {isUpdating === f.id && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-full">
                                            <Loader2 size={10} className="animate-spin text-primary" />
                                        </div>
                                    )}
                                </button>
                            </div>

                            <div className="mt-6 flex items-center gap-2 relative z-10">
                                {isEnabled ? (
                                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-500 italic">
                                        <CheckCircle2 size={12} /> Đang hoạt động
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 italic">
                                        <XCircle size={12} /> Chờ kích hoạt
                                    </span>
                                )}
                            </div>

                            {/* Background decoration */}
                            <div className={`absolute -right-8 -bottom-8 w-24 h-24 ${isEnabled ? 'bg-primary/5' : 'bg-slate-50'} rounded-full blur-2xl group-hover:scale-110 transition-all`}></div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-amber-50 border border-amber-100 p-6 rounded-[24px] flex gap-4 animate-pulse">
                <Info className="text-amber-500 shrink-0" size={24} />
                <div className="space-y-1">
                    <p className="text-xs font-black text-amber-800 uppercase tracking-widest leading-none">Mẹo SaaS</p>
                    <p className="text-[10px] font-bold text-amber-600/80 italic">Việc tắt một module sẽ ẩn tính năng đó khỏi tất cả các trang cho toàn bộ thành viên trong tổ chức. Bạn chỉ có thể bật lại nếu gói đăng ký còn hiệu lực.</p>
                </div>
            </div>
        </div>
    );
}

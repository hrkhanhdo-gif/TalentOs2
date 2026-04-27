'use client';

import React from 'react';
import { Lock, Sparkles, ArrowUpCircle } from 'lucide-react';
import { useFeatureContext } from '@/context/FeatureContext';

interface FeatureGateProps {
    featureKey: string;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export default function FeatureGate({ featureKey, children, fallback }: FeatureGateProps) {
    const { isFeatureEnabled, isLoading } = useFeatureContext();

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center min-h-[200px]">
                <div className="w-6 h-6 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!isFeatureEnabled(featureKey)) {
        if (fallback !== undefined) return <>{fallback}</>;

        return (
            <div 
                data-feature-key={featureKey}
                data-feature-status={isLoading ? 'loading' : 'locked'}
                className="relative w-full h-full min-h-[400px] flex items-center justify-center p-8 overflow-hidden rounded-[2.5rem] bg-slate-50 border border-slate-200 shadow-inner"
            >
                {/* Background Decorations */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
                    <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400 blur-[100px] rounded-full" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-400 blur-[100px] rounded-full" />
                </div>

                <div className="relative z-10 max-w-md text-center">
                    <div className="mb-8 relative inline-block">
                        <div className="w-24 h-24 bg-white rounded-[2rem] shadow-2xl flex items-center justify-center text-slate-900 border border-slate-100 mx-auto transform -rotate-6">
                            <Lock size={40} className="text-slate-400" />
                        </div>
                        <div className="absolute -top-3 -right-3 w-12 h-12 bg-blue-500 rounded-2xl shadow-lg flex items-center justify-center text-white transform rotate-12">
                            <Sparkles size={20} />
                        </div>
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight leading-tight">
                        Tính năng này yêu cầu <br/> <span className="text-blue-600">Nâng cấp gói dịch vụ</span>
                    </h2>
                    
                    <p className="text-sm text-slate-500 font-medium mb-8 leading-relaxed">
                        Chào bạn! Tài khoản của bạn hiện đang ở gói cần cấu hình thêm để sử dụng tính năng này. Hãy liên hệ bộ phận quản lý để mở khóa và trải nghiệm trọn bộ công cụ AI cao cấp từ TalentOS.
                    </p>

                    <div className="flex flex-col gap-3">
                        <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                            <ArrowUpCircle size={18} />
                            Liên hệ quản trị viên
                        </button>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                            Powered by TalentOS Security
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}

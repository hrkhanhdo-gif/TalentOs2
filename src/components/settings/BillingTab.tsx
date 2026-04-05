'use client';

import React, { useState, useEffect } from 'react';
import { 
    CreditCard, Zap, Check, 
    ArrowUpRight, Clock, Shield,
    CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import toast from 'react-hot-toast';

const PLANS = [
    {
        id: 'free',
        name: 'Cá nhân (Free)',
        price: '0đ',
        period: '/mãi mãi',
        desc: 'Hoàn hảo để trải nghiệm các tính năng cốt lõi.',
        features: ['2 lượt quét CV / ngày', 'Tạo JD cơ bản', 'Quản lý 1 dự án', 'Hỗ trợ cộng đồng'],
        button: 'Đang sử dụng',
        current: true,
        color: 'bg-slate-900'
    },
    {
        id: 'pro',
        name: 'Chuyên nghiệp (Pro)',
        price: '499.000đ',
        period: '/tháng',
        desc: 'Mở khóa sức mạnh AI không giới hạn.',
        features: ['Quét CV không giới hạn', 'Phỏng vấn AI Coach', 'Tự động hóa Email', 'Phân tích JD nâng cao'],
        button: 'Nâng cấp ngay',
        current: false,
        color: 'bg-primary',
        premium: true
    },
    {
        id: 'enterprise',
        name: 'Doanh nghiệp',
        price: 'Liên hệ',
        period: '',
        desc: 'Giải pháp tùy chỉnh cho quy mô lớn.',
        features: ['Tích hợp API riêng', 'Phân quyền nâng cao (SSO)', 'Tài khoản Manager không giới hạn', 'Hỗ trợ 24/7'],
        button: 'Liên hệ sales',
        current: false,
        color: 'bg-indigo-600'
    }
];

export function BillingTab() {
    const { t } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [subscription, setSubscription] = useState<any>(null);

    useEffect(() => {
        // Giả định fetch từ /api/billing/subscription
        setTimeout(() => {
            setSubscription({
                plan: 'free',
                status: 'active',
                usage: {
                    cv_parsing: 12,
                    cv_limit: 50,
                    ai_calls: 5,
                    ai_limit: 10
                }
            });
            setIsLoading(false);
        }, 1000);
    }, []);

    const handleUpgrade = async (planId: string) => {
        if (planId === 'free') return;
        toast.loading("Đang khởi tạo thanh toán...");
        // Redirect to /api/billing/checkout?plan=planId
        window.location.href = `/api/billing/checkout?plan=${planId}`;
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic mb-2">Gói cước & Thanh toán</h2>
                <p className="text-sm font-bold text-slate-400 italic">Quản lý đăng ký của bạn và theo dõi mức độ sử dụng tài nguyên AI.</p>
            </div>

            {/* Current Status Banner */}
            <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="flex items-center gap-6 relative z-10">
                    <div className="bg-primary/10 p-5 rounded-3xl">
                        <Shield className="text-primary" size={32} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">Gói {subscription.plan === 'free' ? 'Khởi đầu' : 'Chuyên nghiệp'}</h3>
                            <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">ĐANG HOẠT ĐỘNG</span>
                        </div>
                        <p className="text-xs font-bold text-slate-400">Ngày gia hạn tiếp theo: <span className="text-slate-600">30/04/2026</span></p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 relative z-10">
                    <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black shadow-lg shadow-black/20 hover:scale-105 transition-all">Quản lý trên Stripe</button>
                    <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100">
                        <CreditCard size={18} />
                    </button>
                </div>

                {/* Decorative Pattern */}
                <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none">
                    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
                        <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="20" />
                    </svg>
                </div>
            </div>

            {/* Usage Meters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 border border-slate-100 p-8 rounded-[32px] space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileText className="text-indigo-500" size={18} />
                            <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Lượt Quét CV</span>
                        </div>
                        <span className="text-xs font-black text-slate-400 tracking-tight">{subscription.usage.cv_parsing}/{subscription.usage.cv_limit}</span>
                    </div>
                    <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-indigo-500 rounded-full" 
                            style={{ width: `${(subscription.usage.cv_parsing / subscription.usage.cv_limit) * 100}%` }}
                        />
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 italic">Hạn mức sẽ được làm mới vào ngày 1 hàng tháng.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-8 rounded-[32px] space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Zap className="text-amber-500" size={18} />
                            <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Giao tiếp AI</span>
                        </div>
                        <span className="text-xs font-black text-slate-400 tracking-tight">{subscription.usage.ai_calls}/{subscription.usage.ai_limit}</span>
                    </div>
                    <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-amber-500 rounded-full" 
                            style={{ width: `${(subscription.usage.ai_calls / subscription.usage.ai_limit) * 100}%` }}
                        />
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 italic">Mỗi lượt phỏng vấn AI được tính là 1 đơn vị.</p>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {PLANS.map((plan) => (
                    <div 
                        key={plan.id}
                        className={`group p-8 rounded-[40px] border transition-all flex flex-col relative ${
                            plan.current 
                            ? 'bg-white border-slate-200 shadow-sm' 
                            : 'bg-white border-slate-100 hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-2'
                        }`}
                    >
                        {plan.premium && (
                            <div className="absolute top-6 right-6">
                                <span className="bg-amber-400 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase shadow-lg shadow-amber-400/30">PHỔ BIẾN NHẤT</span>
                            </div>
                        )}
                        
                        <div className="mb-8">
                            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{plan.name}</h4>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-black text-slate-900 tracking-tighter">{plan.price}</span>
                                <span className="text-xs font-bold text-slate-400">{plan.period}</span>
                            </div>
                            <p className="text-[11px] font-bold text-slate-400 mt-4 leading-relaxed">{plan.desc}</p>
                        </div>

                        <div className="flex-1 space-y-4 mb-8">
                            {plan.features.map((feat, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="mt-0.5 bg-emerald-50 text-emerald-500 p-1 rounded-lg">
                                        <Check size={10} strokeWidth={4} />
                                    </div>
                                    <span className="text-[11px] font-bold text-slate-600 leading-tight">{feat}</span>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handleUpgrade(plan.id)}
                            disabled={plan.current}
                            className={`w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                                plan.current 
                                ? 'bg-slate-50 text-slate-400 cursor-not-allowed' 
                                : `${plan.color} text-white shadow-xl shadow-indigo-500/10 active:scale-95`
                            }`}
                        >
                            {plan.button}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function FileText(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>; }

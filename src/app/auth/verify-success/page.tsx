'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import Link from 'next/link';
import { CheckCircle2, FileText, Brain, MessageSquare, ArrowRight } from 'lucide-react';

export default function VerifySuccessPage() {
    const [name, setName] = useState('');
    const supabase = createClientComponentClient();

    useEffect(() => {
        async function getProfile() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Khách hàng');
            }
        }
        getProfile();
    }, [supabase]);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 antialiased font-sans text-left">
            <div className="max-w-4xl w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
                <div className="p-12 md:p-16 space-y-12">
                    {/* Header */}
                    <div className="space-y-4 text-center">
                        <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce-slow">
                            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                            Chúc mừng {name},
                        </h1>
                        <p className="text-xl text-slate-500 font-medium">
                            Bạn đã xác thực email thành công. Chào mừng bạn gia nhập TalentOS!
                        </p>
                    </div>

                    {/* Action Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* CV Card */}
                        <Link 
                            href="/dashboard/candidate"
                            className="group bg-white border-2 border-slate-100 rounded-[2.5rem] p-8 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
                        >
                            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <FileText className="w-8 h-8 text-blue-600 group-hover:text-white" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-3 uppercase tracking-tight">Tính năng về CV</h3>
                            <p className="text-slate-500 font-medium mb-6">Xây dựng CV chuyên nghiệp, phân tích độ phù hợp với JD và quản lý hồ sơ thông minh với AI.</p>
                            <div className="flex items-center gap-2 font-black text-emerald-600 text-sm uppercase tracking-widest">
                                Khám phá ngay <ArrowRight className="w-4 h-4" />
                            </div>
                        </Link>

                        {/* AI Interview Card */}
                        <Link 
                            href="/candidate/ai-interview"
                            className="group bg-white border-2 border-slate-100 rounded-[2.5rem] p-8 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
                        >
                            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <Brain className="w-8 h-8 text-indigo-600 group-hover:text-white" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-3 uppercase tracking-tight">AI Interview</h3>
                            <p className="text-slate-500 font-medium mb-6">Luyện tập phỏng vấn với trợ lý AI, nhận phản hồi tức thì và nâng cao kỹ năng trả lời phỏng vấn.</p>
                            <div className="flex items-center gap-2 font-black text-emerald-600 text-sm uppercase tracking-widest">
                                Bắt đầu luyện tập <ArrowRight className="w-4 h-4" />
                            </div>
                        </Link>
                    </div>

                    {/* Support Footer */}
                    <div className="pt-8 border-t border-slate-50 text-center">
                        <p className="text-slate-400 font-bold text-sm">
                            Mọi thắc mắc vui lòng liên hệ bộ phận CSKH của TalentOS: 
                            <span className="text-emerald-600 ml-2">(024) 6680 5588</span>
                        </p>
                    </div>

                    <div className="flex justify-center">
                        <Link 
                            href="/welcome"
                            className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-emerald-600 transition-colors shadow-lg shadow-slate-200 uppercase tracking-widest"
                        >
                            Tiếp tục
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/layout/Logo';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
            });

            if (resetError) {
                setError(resetError.message);
            } else {
                setSent(true);
            }
        } catch (err) {
            setError('Đã xảy ra lỗi hệ thống, vui lòng thử lại sau.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-500">
                <div className="bg-white rounded-3xl shadow-xl p-10">
                    <div className="flex flex-col items-center mb-8">
                        <Logo className="mb-5" />
                        {sent ? (
                            <>
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                <h1 className="text-2xl font-extrabold text-slate-900 text-center">Kiểm tra email của bạn!</h1>
                                <p className="text-slate-500 text-sm text-center mt-2">
                                    Chúng tôi đã gửi link đặt lại mật khẩu đến <strong>{email}</strong>
                                </p>
                                <Link href="/login" className="mt-6 inline-flex items-center gap-2 text-sm text-blue-600 font-semibold hover:text-blue-700">
                                    <ArrowLeft className="w-4 h-4" /> Quay lại đăng nhập
                                </Link>
                            </>
                        ) : (
                            <>
                                <h1 className="text-2xl font-extrabold text-slate-900">Quên mật khẩu?</h1>
                                <p className="text-slate-400 text-sm text-center mt-2">
                                    Nhập email của bạn, chúng tôi sẽ gửi link đặt lại mật khẩu ngay.
                                </p>
                            </>
                        )}
                    </div>

                    {!sent && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="email@example.com"
                                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition"
                                    />
                                </div>
                            </div>
                            
                            {error && <div className="text-sm text-red-600 font-bold px-2 py-1 bg-red-50 rounded-lg">{error}</div>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition flex items-center justify-center gap-2"
                            >
                                {loading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : null}
                                {loading ? 'Đang gửi...' : 'Gửi link đặt lại mật khẩu'}
                            </button>
                            <div className="text-center">
                                <Link href="/login" className="text-sm text-slate-400 hover:text-slate-600 inline-flex items-center gap-1">
                                    <ArrowLeft className="w-3.5 h-3.5" /> Quay lại đăng nhập
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

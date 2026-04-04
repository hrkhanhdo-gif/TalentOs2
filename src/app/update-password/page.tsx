'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/layout/Logo';
import { Lock, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function UpdatePasswordPage() {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        if (password !== confirm) {
            setError('Mật khẩu xác nhận không khớp.');
            setLoading(false);
            return;
        }

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password: password
            });

            if (updateError) {
                setError(updateError.message);
            } else {
                setSuccess(true);
                // Force logout after password change for security, or just redirect to login
                await supabase.auth.signOut();
                setTimeout(() => {
                    router.push('/login');
                }, 2000);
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
                        {success ? (
                            <>
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                <h1 className="text-2xl font-extrabold text-slate-900 text-center">Đổi mật khẩu thành công!</h1>
                                <p className="text-slate-500 text-sm text-center mt-2">
                                    Vui lòng đăng nhập lại với mật khẩu mới. Đang chuyển hướng...
                                </p>
                            </>
                        ) : (
                            <>
                                <h1 className="text-2xl font-extrabold text-slate-900">Tạo mật khẩu mới</h1>
                                <p className="text-slate-400 text-sm text-center mt-2">
                                    Vui lòng nhập mật khẩu mới cho tài khoản của bạn.
                                </p>
                            </>
                        )}
                    </div>

                    {!success && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">Mật khẩu mới</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="password"
                                        required
                                        minLength={8}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Tối thiểu 8 ký tự"
                                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">Xác nhận mật khẩu</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="password"
                                        required
                                        minLength={8}
                                        value={confirm}
                                        onChange={e => setConfirm(e.target.value)}
                                        placeholder="Nhập lại mật khẩu"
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
                                {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [role, setRole] = useState<'candidate' | 'employer'>('candidate');
    const [success, setSuccess] = useState(false);
    
    const router = useRouter();
    const supabase = createClientComponentClient();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (password !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp.');
            setLoading(false);
            return;
        }

        if (!termsAccepted) {
            setError('Bạn cần đồng ý với điều khoản dịch vụ và chính sách bảo mật.');
            setLoading(false);
            return;
        }

        try {
            const { error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { 
                        full_name: name, 
                        role: role,
                    },
                },
            });

            if (signUpError) {
                setError(signUpError.message);
            } else {
                setSuccess(true);
                setTimeout(() => router.push('/login'), 2000);
            }
        } catch (err: any) {
            console.error("Register Error Catch:", err);
            setError(`Đã có lỗi hệ thống: ${err.message || "Không xác định"}`);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-landing-surface flex items-center justify-center p-4 antialiased font-body relative overflow-hidden text-left">
                <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px] -ml-96 -mt-96"></div>
                <div className="bg-white rounded-[3rem] shadow-2xl p-12 max-w-md w-full text-center border border-landing-outline-variant/10 relative z-10">
                    <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner shadow-emerald-500/10">
                        <span className="material-symbols-outlined text-emerald-600 text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                    </div>
                    <h2 className="text-3xl font-black text-landing-on-surface mb-3 font-headline tracking-tighter">Đăng ký thành công!</h2>
                    <p className="text-landing-on-surface-variant font-medium leading-relaxed">Vui lòng kiểm tra email để xác nhận tài khoản. Đang chuyển hướng bạn đến trang đăng nhập...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-landing-surface font-body text-landing-on-surface min-h-screen flex flex-col antialiased text-left relative overflow-hidden">
            <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-landing-primary/5 rounded-full blur-[140px] -ml-96 -mt-96 animate-pulse-slow"></div>
            <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-landing-primary/10 rounded-full blur-[140px] -mr-96 -mb-96 animate-pulse-slow"></div>

            <main className="flex-grow flex flex-col items-center justify-center px-4 py-16 relative z-10 w-full overflow-x-hidden">
                <div className="w-full max-w-2xl px-2">
                    <div className="text-center mb-10 mt-8">
                        <Link href="/" className="font-headline text-5xl font-black tracking-tighter text-landing-primary hover:opacity-80 transition-opacity">TalentOS</Link>
                    </div>
                    <div className="bg-white rounded-[3rem] shadow-[0_64px_120px_-24px_rgba(19,27,46,0.1)] p-8 sm:p-12 md:p-16 border border-landing-outline-variant/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-landing-primary/5 rounded-full blur-3xl -mr-24 -mt-24 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="text-center mb-10">
                            <h1 className="font-headline text-4xl sm:text-5xl font-black text-landing-on-surface tracking-tighter mb-4">Mở khóa tiềm năng</h1>
                            <p className="text-landing-on-surface-variant font-bold text-lg opacity-70 mb-8">Tạo tài khoản miễn phí để tối ưu hóa sự nghiệp của bạn.</p>
                            
                            {/* Role Selection */}
                            <div className="flex bg-landing-surface-container p-1.5 rounded-2xl mb-8 max-w-sm mx-auto shadow-inner">
                                <button 
                                    type="button"
                                    onClick={() => setRole('candidate')}
                                    className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${role === 'candidate' ? 'bg-white text-landing-primary shadow-sm' : 'text-landing-on-surface-variant/60 hover:text-landing-on-surface-variant'}`}
                                >
                                    Ứng viên
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setRole('employer')}
                                    className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${role === 'employer' ? 'bg-white text-landing-primary shadow-sm' : 'text-landing-on-surface-variant/60 hover:text-landing-on-surface-variant'}`}
                                >
                                    Doanh nghiệp
                                </button>
                            </div>
                        </div>
                        <form className="space-y-8" onSubmit={handleRegister}>
                            <div className="space-y-4">
                                <label className="block text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em] ml-2">Họ và tên</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-landing-on-surface-variant/40 group-focus-within/input:text-landing-primary transition-colors">
                                        <span className="material-symbols-outlined text-[24px]">person</span>
                                    </div>
                                    <input 
                                      className="w-full pl-16 pr-6 py-5 sm:py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all outline-none text-landing-on-surface placeholder:text-landing-on-surface-variant/20 font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      placeholder="Nguyễn Văn A" 
                                      type="text" 
                                      value={name} 
                                      onChange={e => setName(e.target.value)} 
                                      required 
                                    />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="block text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em] ml-2">Email</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-landing-on-surface-variant/40 group-focus-within/input:text-landing-primary transition-colors">
                                        <span className="material-symbols-outlined text-[24px]">alternate_email</span>
                                    </div>
                                    <input 
                                      className="w-full pl-16 pr-6 py-5 sm:py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all outline-none text-landing-on-surface placeholder:text-landing-on-surface-variant/20 font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      placeholder="example@email.com" 
                                      type="email" 
                                      value={email} 
                                      onChange={e => setEmail(e.target.value)} 
                                      required 
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <label className="block text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em] ml-2">Mật khẩu</label>
                                    <input 
                                      className="w-full px-6 py-5 sm:py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all outline-none text-landing-on-surface placeholder:text-landing-on-surface-variant/20 font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      placeholder="••••••••" 
                                      type="password" 
                                      minLength={8} 
                                      value={password} 
                                      onChange={e => setPassword(e.target.value)} 
                                      required 
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em] ml-2">Xác nhận MK</label>
                                    <input 
                                      className="w-full px-6 py-5 sm:py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all outline-none text-landing-on-surface placeholder:text-landing-on-surface-variant/20 font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      placeholder="••••••••" 
                                      type="password" 
                                      value={confirmPassword} 
                                      onChange={e => setConfirmPassword(e.target.value)} 
                                      required 
                                    />
                                </div>
                            </div>
                            
                            {error && <div className="text-sm text-landing-error font-extrabold pt-1 px-2 bg-landing-error-container/10 p-4 rounded-xl">{error}</div>}

                            <div className="flex items-start gap-4 pt-2">
                                <div className="flex items-center h-6 mt-1">
                                    <div className="relative flex items-center">
                                        <input className="peer w-6 h-6 text-landing-primary focus:ring-2 focus:ring-landing-primary/20 border-landing-outline-variant/20 rounded-lg cursor-pointer transition-all bg-landing-surface-container appearance-none checked:bg-landing-primary checked:border-landing-primary" type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} id="terms" />
                                        <span className="material-symbols-outlined absolute text-white text-lg opacity-0 peer-checked:opacity-100 pointer-events-none left-[3px]">check</span>
                                    </div>
                                </div>
                                <label className="text-base text-landing-on-surface-variant font-bold leading-relaxed cursor-pointer opacity-80" htmlFor="terms">
                                    Tôi đồng ý với các <Link className="text-landing-primary hover:underline transition-opacity" href="#">điều khoản</Link> và <Link className="text-landing-primary hover:underline transition-opacity" href="#">chính sách bảo mật</Link>.
                                </label>
                            </div>
                            <button disabled={loading} className="w-full py-5 sm:py-6 bg-landing-primary text-landing-on-primary font-headline font-black rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(0,88,190,0.25)] hover:shadow-landing-primary/40 transform active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-4 text-xl sm:text-2xl uppercase tracking-wider" type="submit">
                                {loading ? <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span> : "Đăng ký ngay"}
                            </button>
                        </form>
                        
                        <div className="relative my-10 sm:my-14">
                            <div className="absolute inset-0 flex items-center text-center">
                                <div className="w-full border-t border-landing-outline-variant/10"></div>
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.4em] font-black">
                                <span className="px-6 bg-white text-landing-on-surface-variant/40">Hoặc đăng ký với</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:gap-6">
                            <button className="flex items-center justify-center gap-3 sm:gap-4 py-4 sm:py-5 border border-landing-outline-variant/10 rounded-2xl hover:bg-landing-surface-container transition-all active:scale-95 shadow-sm group/btn bg-white">
                                <img alt="Google" className="w-5 h-5 sm:w-6 sm:h-6 group-hover/btn:scale-110 transition-transform" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBt7Gy8ECHsBoXQRMPXEEKsuwnFfakhKto1S9CRPVpC4VqicJxKDoIVO2IWEME5tydSBstbHYsEefq6m_8dGsUmuTZo4_VeFuLvarJeF3gwDKvr9XXDGPhIP1ZUAnSfaS2Puqb5QxV3lBZIzZ7_VaUq0SRxPCczY9ETUHyHaqXBnOyYs2PhPwcSrGIFOplqVu-e57AZzhZLa_C1MBDb0z95Pclu0z6j3QCFXT3YyoLhkhCRAcLxGJ0fcQmIS8YEVew5AYbk3SW85zIZ" />
                                <span className="text-xs sm:text-sm font-black text-landing-on-surface opacity-80 uppercase tracking-widest">Google</span>
                            </button>
                            <button className="flex items-center justify-center gap-3 sm:gap-4 py-4 sm:py-5 border border-landing-outline-variant/10 rounded-2xl hover:bg-landing-surface-container transition-all active:scale-95 shadow-sm group/btn bg-white">
                                <img alt="LinkedIn" className="w-5 h-5 sm:w-6 sm:h-6 group-hover/btn:scale-110 transition-transform" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4CIrwaPKSMbbLLUGEysNajMDtyC7AK2HkFgKb9nEbcLekzhMMQzmdDb16dt1YVknPD7gT2haqJfD5L6ioVtZDQDlXoblthvCRBazffyUkknw1oEdsPnfuyow8uDKLQA8Y8XwqezfMA0Y9tyk9nN4bWDnc8EO0iX8GYEvDF7xhj0HFVEANzU9bsql1LWnhf37-0uOiT4Ks9VStGqu5nMXqxz3j1mcR8y6pIH5MjDsjaP-i6zCTTX6jGLQS_smemv95GKqwAbsk1mK7" />
                                <span className="text-xs sm:text-sm font-black text-landing-on-surface opacity-80 uppercase tracking-widest">LinkedIn</span>
                            </button>
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-landing-outline-variant/10">
                        <p className="text-landing-on-surface-variant font-bold text-lg tracking-tight opacity-80 mb-4">
                            Đã có tài khoản? 
                            <Link className="text-landing-primary font-black hover:underline ml-3 inline-block transition-opacity" href="/login">Đăng nhập</Link>
                        </p>
                    </div>
                </div>
            </main>
            
            <footer className="w-full py-8 border-t border-landing-outline-variant/5 relative z-10 bg-white/50 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-landing-on-surface-variant/40 text-center sm:text-left">
                    <p>© 2024 TalentOS. All rights reserved.</p>
                    <div className="flex gap-6 sm:gap-12 font-black">
                        <Link className="hover:text-landing-primary transition-colors" href="#">Privacy</Link>
                        <Link className="hover:text-landing-primary transition-colors" href="#">Terms</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
    const [loginType, setLoginType] = useState<'candidate' | 'company'>('candidate');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClientComponentClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) {
                setError(authError.message);
                return;
            }

            // Chuyển sang dùng user_metadata.role để tránh phụ thuộc bảng profiles cũ
            const role = authData.user.user_metadata?.role || 'candidate';
            const userEmail = authData.user.email;

            // ĐẶC QUYỀN OWNER: Luôn cho phép vào bất kể loginType
            if (userEmail === 'hr.khanhdo@gmail.com') {
                router.refresh();
                if (loginType === 'company') {
                    // Đảm bảo role là employer để dashboard hoạt động đúng
                    if (role.toLowerCase() !== 'employer' && role.toLowerCase() !== 'admin') {
                        await supabase.auth.updateUser({ data: { role: 'employer' } });
                    }
                    router.push('/dashboard');
                } else {
                    // Chuyển về dashboard candidate
                    router.push('/dashboard/candidate');
                }
                return;
            }

            if (loginType === 'company') {
                const normalizedRole = role.toLowerCase();
                if (normalizedRole !== 'employer' && normalizedRole !== 'companyadmin' && normalizedRole !== 'recruiter' && normalizedRole !== 'admin') {
                    setError('Tài khoản của bạn không có quyền truy cập Doanh nghiệp.');
                    await supabase.auth.signOut();
                    return;
                }
                router.refresh();
                router.push('/dashboard');
            } else {
                if (role.toLowerCase() !== 'candidate') {
                    setError('Tài khoản của bạn là tài khoản Doanh nghiệp. Vui lòng chọn thẻ đăng nhập Doanh nghiệp.');
                    await supabase.auth.signOut();
                    return;
                }
                router.refresh();
                router.push('/dashboard/candidate');
            }
        } catch (err: any) {
            console.error("Login Error Catch:", err);
            setError(`Đã có lỗi kết nối/hệ thống: ${err.message || "Không xác định"}`);
        } finally {
            setLoading(false);
        }
    };

    if (loginType === 'company') {
        return (
            <div className="bg-landing-surface text-landing-on-surface min-h-screen flex flex-col font-body antialiased">
                <main className="flex-grow flex flex-col md:flex-row min-h-screen">
                    {/* Left Section: Branding & Graphics */}
                    <section className="hidden md:flex md:w-1/2 lg:w-3/5 bg-landing-primary relative overflow-hidden items-center justify-center p-12 lg:p-24 text-left">
                        <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-landing-primary-container rounded-full opacity-20 blur-3xl"></div>
                        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-landing-primary-fixed rounded-full opacity-30 blur-3xl"></div>
                        <div className="relative z-10 flex flex-col items-start max-w-xl">
                            <div className="mb-12">
                                <Link href="/" className="text-landing-on-primary font-headline text-4xl font-black tracking-tighter transition-opacity hover:opacity-80">TalentOS</Link>
                            </div>
                            <div className="mb-12 w-full">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img 
                                  alt="Dashboard Preview" 
                                  className="rounded-[3rem] shadow-2xl object-cover w-full aspect-video border border-white/20 shadow-[0_48px_80px_-16px_rgba(0,0,0,0.3)] transition-transform hover:scale-[1.02] duration-700" 
                                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCvpH8Lo8DrHYrHbWrroe6WmBju4NkH0Xi5lx6Jxh9zNxugS-GCeYuBdhxIF4qOq-YpJi1J2YzXcQsGzHkggTYZJ2ZncSMoGMwNZkdKmwIbBRaqDBpMRqt4gKZFCuvOrc8ib9X5OJ8J0daCvwNw9YiYwZGP_OxqIPiR3rOeaE9ITEvXR-_3VLBt02q84i6ikDCHwGOzXdTPswLSFL5tdjDAkYzm4DzMwlhlWsnKNZLweMvi8nrdYPGj6_eJZqOjdiAkbJx9DCaMLKZR" 
                                />
                            </div>
                            <blockquote className="space-y-8">
                                <h2 className="text-4xl lg:text-5xl font-headline font-black text-landing-on-primary leading-[1.15] tracking-tight">
                                    "Nâng tầm quản trị nhân tài với sức mạnh từ AI"
                                </h2>
                                <div className="flex items-center gap-6">
                                    <div className="h-1.5 w-16 bg-landing-on-primary/30 rounded-full"></div>
                                    <p className="text-landing-on-primary opacity-60 font-black uppercase tracking-[0.3em] text-xs">Nền tảng Tuyển dụng Thông minh</p>
                                </div>
                            </blockquote>
                            <div className="mt-16 bg-white/10 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-white/10 w-full shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
                                <div className="flex items-center gap-4 mb-6 relative z-10">
                                    <div className="w-12 h-12 bg-landing-primary-container/20 rounded-2xl flex items-center justify-center text-landing-primary-container">
                                        <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                                    </div>
                                    <span className="text-white font-black text-xl tracking-tight">Gợi ý từ AI hôm nay</span>
                                </div>
                                <p className="text-white/80 leading-relaxed font-bold text-lg relative z-10">
                                    Tỉ lệ phản hồi ứng viên của doanh nghiệp bạn cao hơn 24% so with bình quân ngành. Tiếp tục duy trì phong độ này!
                                </p>
                            </div>
                        </div>
                    </section>
                    {/* Right Section: Login Form */}
                    <section className="w-full md:w-1/2 lg:w-2/5 flex flex-col items-center justify-center bg-landing-surface p-8 lg:p-16 text-left relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-landing-primary/5 rounded-full blur-[120px] -mr-40 -mt-40"></div>
                        <div className="w-full max-w-md relative z-10">
                            <div className="md:hidden mb-12 text-center">
                                <Link href="/" className="text-landing-primary font-headline text-4xl font-black tracking-tighter">TalentOS</Link>
                            </div>
                            <div className="bg-white rounded-[3.5rem] p-12 lg:p-14 shadow-[0_48px_100px_-16px_rgba(0,88,190,0.1)] border border-landing-outline-variant/10">
                                <header className="mb-12">
                                    <h1 className="text-4xl font-headline font-black text-landing-on-surface mb-4 tracking-tighter">Đăng nhập Doanh nghiệp</h1>
                                    <p className="text-landing-on-surface-variant font-bold opacity-70">Truy cập vào hệ thống quản trị tuyển dụng thông minh.</p>
                                </header>
                                <form className="space-y-8" onSubmit={handleLogin}>
                                    <div className="space-y-3">
                                        <label className="block text-xs font-black text-landing-on-surface-variant ml-1 uppercase tracking-[0.2em]" htmlFor="email">Email công ty</label>
                                        <input 
                                          className="w-full px-6 py-5 rounded-2xl border-none bg-landing-surface-container text-landing-on-surface focus:ring-2 focus:ring-landing-primary shadow-sm transition-all placeholder:text-landing-on-surface-variant/30 outline-none font-bold text-lg" 
                                          id="email" 
                                          name="email" 
                                          placeholder="name@company.com" 
                                          type="email" 
                                          value={email} 
                                          onChange={(e) => setEmail(e.target.value)} 
                                          required 
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="block text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em]" htmlFor="password">Mật khẩu</label>
                                            <Link className="text-[10px] font-black text-landing-primary hover:opacity-80 transition-opacity uppercase tracking-widest" href="/forgot-password">Quên mật khẩu?</Link>
                                        </div>
                                        <input 
                                          className="w-full px-6 py-5 rounded-2xl border-none bg-landing-surface-container text-landing-on-surface focus:ring-2 focus:ring-landing-primary shadow-sm transition-all placeholder:text-landing-on-surface-variant/30 outline-none font-bold text-lg" 
                                          id="password" 
                                          name="password" 
                                          placeholder="••••••••" 
                                          type="password" 
                                          value={password} 
                                          onChange={(e) => setPassword(e.target.value)} 
                                          required 
                                        />
                                    </div>

                                    {error && <div className="text-sm text-landing-error font-extrabold mt-2 px-1 bg-landing-error-container/10 p-4 rounded-xl">{error}</div>}

                                    <button disabled={loading} className="w-full py-5 bg-landing-primary text-landing-on-primary font-black rounded-2xl shadow-2xl shadow-landing-primary/30 hover:shadow-landing-primary/40 active:scale-95 transition-all flex justify-center items-center text-xl uppercase tracking-widest" type="submit">
                                        {loading ? <span className="material-symbols-outlined animate-spin text-2xl">progress_activity</span> : "Đăng nhập ngay"}
                                    </button>
                                </form>
                                <div className="relative my-12">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-landing-outline-variant/10"></div>
                                    </div>
                                    <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-black">
                                        <span className="bg-white px-6 text-landing-on-surface-variant/60">Hoặc đăng nhập với</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-5">
                                    <button className="flex items-center justify-center gap-4 py-4 px-4 rounded-2xl border border-landing-outline-variant/10 hover:bg-landing-surface-container transition-all active:scale-95 shadow-sm bg-white" type="button">
                                        <img alt="Google" className="w-6 h-6" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaD6CC0kALGCmnE4JVWryLpkYo-ks6-VefpBhXWsn8Rf7GZZFD5q-Wf3_mTiFky1AwSrzNVByYIXIDayba4IYJ3WEa7C7_c36yrfBAAv2kvGWRKyPOR7ci-rfUyOzrsgNZ1uYmA50CMXJfv3nJtXP4E1Rd5lh7o8mwglgqABhsWGTdfPNOBStgYS56dwaVLvutHXvQ5N1pRh4esr3TfgAZi29jiNo5jdSu60fR55_opODmZEKYAbsE4yyVyXVJQJEMTybKvGmqtoNk" />
                                        <span className="text-xs font-black text-landing-on-surface-variant uppercase tracking-widest">Google</span>
                                    </button>
                                    <button className="flex items-center justify-center gap-4 py-4 px-4 rounded-2xl border border-landing-outline-variant/10 hover:bg-landing-surface-container transition-all active:scale-95 shadow-sm bg-white" type="button">
                                        <img alt="LinkedIn" className="w-6 h-6" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4CIrwaPKSMbbLLUGEysNajMDtyC7AK2HkFgKb9nEbcLekzhMMQzmdDb16dt1YVknPD7gT2haqJfD5L6ioVtZDQDlXoblthvCRBazffyUkknw1oEdsPnfuyow8uDKLQA8Y8XwqezfMA0Y9tyk9nN4bWDnc8EO0iX8GYEvDF7xhj0HFVEANzU9bsql1LWnhf37-0uOiT4Ks9VStGqu5nMXqxz3j1mcR8y6pIH5MjDsjaP-i6zCTTX6jGLQS_smemv95GKqwAbsk1mK7" />
                                        <span className="text-xs font-black text-landing-on-surface-variant uppercase tracking-widest">LinkedIn</span>
                                    </button>
                                </div>
                                <footer className="mt-12 pt-10 border-t border-landing-outline-variant/10 flex flex-col items-center gap-6">
                                    <p className="text-landing-on-surface-variant font-bold text-lg">
                                        Chưa có tài khoản? 
                                        <Link className="text-landing-primary font-black ml-2 hover:underline" href="/register">Đăng ký Demo ngay</Link>
                                    </p>
                                    <button onClick={() => setLoginType('candidate')} className="group inline-flex items-center gap-4 text-[10px] font-black text-landing-tertiary bg-landing-tertiary-container/10 px-8 py-4 rounded-full hover:bg-landing-tertiary-container/20 transition-all uppercase tracking-[0.2em]">
                                        <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">person</span>
                                        Bạn là ứng viên? Đăng nhập tại đây
                                    </button>
                                </footer>
                            </div>
                        </div>
                        <div className="mt-auto py-10 text-[10px] font-black uppercase tracking-[0.4em] text-landing-on-surface-variant/30 flex justify-center gap-10">
                            <Link href="#" className="hover:text-landing-primary transition-colors">Chính sách bảo mật</Link>
                            <Link href="#" className="hover:text-landing-primary transition-colors">Điều khoản sử dụng</Link>
                            <Link href="#" className="hover:text-landing-primary transition-colors">Trung tâm hỗ trợ</Link>
                        </div>
                    </section>
                </main>
            </div>
        );
    }

    // Candidate Login View
    return (
        <div className="font-body text-landing-on-surface min-h-screen flex flex-col antialiased text-left bg-landing-surface relative overflow-hidden">
            <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-landing-primary/5 rounded-full blur-[140px] -ml-96 -mt-96 animate-pulse-slow"></div>
            <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-landing-primary/10 rounded-full blur-[140px] -mr-96 -mb-96 animate-pulse-slow"></div>
            
            <main className="flex-grow flex flex-col items-center justify-center px-4 py-20 relative z-10">
                <div className="w-full max-w-[560px]">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2rem] bg-white shadow-[0_32px_64px_-16px_rgba(0,88,190,0.15)] border border-landing-outline-variant/10 mb-10 transform hover:scale-110 hover:rotate-6 transition-all duration-500">
                            <span className="material-symbols-outlined text-landing-primary text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                        </div>
                        <h1 className="font-headline text-5xl font-black tracking-tighter text-landing-on-surface mb-4">
                            Chào mừng bạn trở lại!
                        </h1>
                        <p className="text-landing-on-surface-variant font-bold text-xl tracking-tight opacity-70">
                            Đăng nhập để bứt phá sự nghiệp cùng AI
                        </p>
                    </div>
                    <div className="bg-white rounded-[4rem] p-12 md:p-16 shadow-[0_64px_120px_-24px_rgba(0,88,190,0.1)] border border-landing-outline-variant/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-landing-primary/5 rounded-full blur-3xl -mr-24 -mt-24 transition-opacity group-hover:opacity-100 opacity-0"></div>
                        <form className="space-y-10" onSubmit={handleLogin}>
                            <div className="space-y-4">
                                <label className="text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em] px-2 block" htmlFor="identifier">Email hoặc Số điện thoại</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-landing-on-surface-variant/40 group-focus-within/input:text-landing-primary transition-colors">
                                        <span className="material-symbols-outlined text-2xl">person</span>
                                    </div>
                                    <input 
                                      className="block w-full pl-16 pr-6 py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all text-landing-on-surface placeholder:text-landing-on-surface-variant/30 outline-none font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      id="identifier" 
                                      name="identifier" 
                                      placeholder="name@example.com" 
                                      type="text" 
                                      value={email} 
                                      onChange={(e) => setEmail(e.target.value)} 
                                      required 
                                    />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center px-2">
                                    <label className="text-xs font-black text-landing-on-surface-variant uppercase tracking-[0.2em]" htmlFor="password">Mật khẩu</label>
                                    <Link className="text-[10px] font-black text-landing-primary hover:opacity-80 transition-opacity uppercase tracking-widest" href="/forgot-password">Quên mật khẩu?</Link>
                                </div>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-landing-on-surface-variant/40 group-focus-within/input:text-landing-primary transition-colors">
                                        <span className="material-symbols-outlined text-2xl">lock</span>
                                    </div>
                                    <input 
                                      className="block w-full pl-16 pr-14 py-6 bg-landing-surface-container border-none ring-1 ring-landing-outline-variant/5 rounded-2xl focus:ring-4 focus:ring-landing-primary/10 focus:bg-white transition-all text-landing-on-surface placeholder:text-landing-on-surface-variant/30 outline-none font-bold text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]" 
                                      id="password" 
                                      name="password" 
                                      placeholder="••••••••" 
                                      type="password" 
                                      value={password} 
                                      onChange={(e) => setPassword(e.target.value)} 
                                      required 
                                    />
                                    <button type="button" className="absolute inset-y-0 right-0 pr-6 flex items-center text-landing-on-surface-variant/40 hover:text-landing-on-surface transition-colors">
                                        <span className="material-symbols-outlined text-2xl">visibility</span>
                                    </button>
                                </div>
                            </div>

                            {error && <div className="text-sm text-landing-error font-extrabold px-2 bg-landing-error-container/10 p-4 rounded-xl">{error}</div>}

                            <div className="flex items-center px-2">
                                <div className="relative flex items-center">
                                    <input className="peer w-6 h-6 text-landing-primary focus:ring-2 focus:ring-landing-primary/20 border-landing-outline-variant/20 rounded-lg cursor-pointer transition-all bg-landing-surface-container appearance-none checked:bg-landing-primary checked:border-landing-primary" id="remember-me" name="remember-me" type="checkbox" />
                                    <span className="material-symbols-outlined absolute text-white text-lg opacity-0 peer-checked:opacity-100 pointer-events-none left-[3px]">check</span>
                                </div>
                                <label className="ml-4 block text-base text-landing-on-surface-variant font-bold cursor-pointer opacity-80" htmlFor="remember-me">
                                    Ghi nhớ đăng nhập
                                </label>
                            </div>
                            
                            <button disabled={loading} className="w-full flex justify-center py-6 px-4 border border-transparent rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,88,190,0.25)] text-2xl font-black text-white bg-landing-primary hover:shadow-landing-primary/40 transform active:scale-[0.98] transition-all duration-300 items-center gap-4 uppercase tracking-wider" type="submit">
                                {loading ? <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span> : "Đăng nhập"}
                            </button>

                            <div className="relative py-6 text-center">
                                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-landing-outline-variant/10"></div>
                                </div>
                                <div className="relative flex justify-center text-[10px] uppercase tracking-[0.4em] font-black">
                                    <span className="px-10 bg-white text-landing-on-surface-variant/40">Hoặc sử dụng mạng xã hội</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <button className="flex w-full items-center justify-center gap-4 px-6 py-5 bg-white ring-1 ring-landing-outline-variant/10 rounded-2xl hover:bg-landing-surface-container transition-all transform active:scale-95 duration-200 shadow-sm group/btn" type="button">
                                    <img alt="Google" className="w-6 h-6 group-hover/btn:scale-110 transition-transform" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDQ8OZCI0KDyouhbdx09oZBYSsx0cxJsFUnpmAXssooVPZOxhpoHi-gpNCg1kvMqlYqu9Xj_xM4010O3_oWdglg4RCRN_I-LvhHB-5VV9YnhxAIjjhAoUvpW8V-G8uGrT7Ka_crYqYY16h_5hAiSCCCtD3-3kBXTOrV42ayOBGJxW1Ma-N8luL1hWGkSk_IxuFRkn0-cttmuYH7dzXkrJ4ye_bhUatjkBpHsrYSz0u3-svqwxNkRWJLg_OVDt2H4kzt2FAUKYDvT3Wj" />
                                    <span className="text-sm font-black text-landing-on-surface opacity-80 uppercase tracking-widest">Google</span>
                                </button>
                                <button className="flex w-full items-center justify-center gap-4 px-6 py-5 bg-white ring-1 ring-landing-outline-variant/10 rounded-2xl hover:bg-landing-surface-container transition-all transform active:scale-95 duration-200 shadow-sm group/btn" type="button">
                                    <img alt="Facebook" className="w-7 h-7 group-hover/btn:scale-110 transition-transform" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAy9sK8-N-a7647V_sP0-cInI-8-C_O-Z12oI-S8a5eI9gP8_9l5gP_8-8-8-8-8-8-8-8-8-8-8-8-8-8-8-8-8-8" />
                                    <span className="text-sm font-black text-landing-on-surface opacity-80 uppercase tracking-widest">Facebook</span>
                                </button>
                            </div>
                        </form>
                        <div className="mt-14 text-center pt-10 border-t border-landing-outline-variant/10">
                            <p className="text-landing-on-surface-variant font-bold text-xl tracking-tight opacity-80">
                                Mới biết đến TalentOS? 
                                <Link className="text-landing-primary font-black hover:underline ml-3 transition-opacity" href="/register">Tạo tài khoản miễn phí</Link>
                            </p>
                        </div>
                    </div>
                    <div className="mt-12 text-center">
                        <button onClick={() => setLoginType('company')} className="group inline-flex items-center gap-4 px-10 py-5 rounded-full bg-landing-primary/10 text-landing-primary font-black text-xs hover:bg-landing-primary/20 transition-all uppercase tracking-[0.2em] shadow-sm transform active:scale-95 border border-landing-primary/10">
                            <span className="material-symbols-outlined text-xl group-hover:scale-110 transition-transform">business_center</span>
                            Dành cho nhà tuyển dụng? Truy cập cổng Doanh nghiệp
                        </button>
                    </div>
                </div>
            </main>
            
            <footer className="w-full bg-white/50 backdrop-blur-md relative z-10 border-t border-landing-outline-variant/5">
                <div className="max-w-7xl mx-auto px-8 py-10 flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0 text-[10px] font-black uppercase tracking-[0.4em] text-landing-on-surface-variant/40">
                    <div>© 2024 TalentOS. Bản Canvas Thông Minh cho Tuyển dụng AI.</div>
                    <div className="flex gap-12 font-black">
                        <Link className="hover:text-landing-primary transition-colors" href="#">Chính sách bảo mật</Link>
                        <Link className="hover:text-landing-primary transition-colors" href="#">Điều khoản sử dụng</Link>
                        <Link className="hover:text-landing-primary transition-colors" href="#">Trung tâm hỗ trợ</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

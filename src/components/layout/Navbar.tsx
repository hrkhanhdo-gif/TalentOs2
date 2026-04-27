'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, User, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { UserMenu } from '@/components/candidate/UserMenu';

const navLinks = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Doanh nghiệp', href: '/business' },
    { label: 'Ứng viên', href: '/candidate' },
    { label: 'Công cụ', href: '/tools' },
    { label: 'Blog', href: '/blog' },
    { label: 'Liên hệ', href: '/contact' },
];

export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [balance, setBalance] = useState(0);
    const pathname = usePathname();
    const supabase = createClientComponentClient();

    useEffect(() => {
        async function getSession() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                // Lấy số dư ví nếu là candidate
                if (user.user_metadata?.role === 'candidate' || !user.user_metadata?.role) {
                    const { data: extra } = await supabase
                        .from('crm_b2c_extra')
                        .select('wallet_balance')
                        .eq('candidate_id', user.id)
                        .single();
                    if (extra) setBalance(extra.wallet_balance);
                }
            }
        }
        getSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex-shrink-0">
                        <Logo />
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                        isActive
                                            ? 'text-blue-600 bg-blue-50'
                                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Auth Buttons / User Menu */}
                    <div className="hidden md:flex items-center gap-3">
                        {user ? (
                            <UserMenu profile={user.user_metadata} balance={balance} />
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all"
                                >
                                    Đăng nhập
                                </Link>
                                <Link
                                    href="/candidate"
                                    className="text-sm font-semibold bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-200"
                                >
                                    Bắt đầu ngay
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="block px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition"
                            onClick={() => setMobileOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                    <div className="pt-4 flex flex-col gap-2">
                        {user ? (
                            <Link 
                                href="/dashboard/candidate" 
                                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-bold"
                                onClick={() => setMobileOpen(false)}
                            >
                                <User className="w-5 h-5" />
                                Dashboard của tôi
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="text-center text-sm font-medium py-3 rounded-xl border border-slate-200 text-slate-700" onClick={() => setMobileOpen(false)}>
                                    Đăng nhập
                                </Link>
                                <Link href="/candidate" className="text-center text-sm font-semibold py-3 rounded-xl bg-blue-600 text-white" onClick={() => setMobileOpen(false)}>
                                    Bắt đầu ngay
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

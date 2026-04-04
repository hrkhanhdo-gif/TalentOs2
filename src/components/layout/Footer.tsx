import Link from 'next/link';
import { Logo } from './Logo';

const footerLinks = {
    'Sản phẩm': [
        { label: 'Hệ thống ATS', href: '/business' },
        { label: 'AI Interview', href: '/candidate' },
        { label: 'Tạo CV', href: '/candidate' },
        { label: 'Công cụ AI', href: '/tools' },
    ],
    'Tài nguyên': [
        { label: 'Blog', href: '/blog' },
        { label: 'Hướng dẫn CV', href: '/blog' },
        { label: 'Mẹo phỏng vấn', href: '/blog' },
        { label: 'Tin tức AI HR', href: '/blog' },
    ],
    'Công ty': [
        { label: 'Về chúng tôi', href: '/contact' },
        { label: 'Liên hệ', href: '/contact' },
        { label: 'Đặt lịch Demo', href: '/contact' },
        { label: 'Điều khoản', href: '#' },
    ],
};

export function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
                    {/* Brand */}
                    <div className="md:col-span-2 space-y-4">
                        <Logo light />
                        <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                            Nền tảng tuyển dụng thông minh tạo bởi AI. Hỗ trợ ATS cho doanh nghiệp và công cụ nghề nghiệp cho ứng viên trên một nền tảng duy nhất.
                        </p>
                        <div className="flex gap-3 pt-2">
                            <div className="w-8 h-8 bg-slate-800 hover:bg-blue-600 rounded-lg flex items-center justify-center cursor-pointer transition-colors">
                                <span className="text-xs font-bold">f</span>
                            </div>
                            <div className="w-8 h-8 bg-slate-800 hover:bg-blue-600 rounded-lg flex items-center justify-center cursor-pointer transition-colors">
                                <span className="text-xs font-bold">in</span>
                            </div>
                        </div>
                    </div>

                    {/* Links */}
                    {Object.entries(footerLinks).map(([title, links]) => (
                        <div key={title}>
                            <h4 className="text-white font-semibold mb-4 text-sm tracking-wide uppercase">{title}</h4>
                            <ul className="space-y-3">
                                {links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-slate-400 hover:text-white transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-slate-500">
                        © 2025 TalentOS. Nền tảng tuyển dụng thông minh nhất tại Việt Nam.
                    </p>
                    <p className="text-sm text-slate-600 font-medium">
                        Code by <span className="text-blue-500">Trung Khánh</span>
                    </p>
                </div>
            </div>
        </footer>
    );
}

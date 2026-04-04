'use client';

import Link from 'next/link';
import { Zap, Lock } from 'lucide-react';

interface PaywallBannerProps {
    message?: string;
    trigger?: 'limit' | 'feature';
}

export function PaywallBanner({
    message = 'Bạn đã dùng hết lượt miễn phí hôm nay.',
    trigger = 'limit',
}: PaywallBannerProps) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-xl">
            {/* BG decoration */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-16 -translate-y-16" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-12 translate-y-12" />

            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl">
                    <Lock className="w-6 h-6" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg">
                        {trigger === 'limit' ? 'Đã đạt giới hạn miễn phí' : 'Tính năng Pro'}
                    </h3>
                    <p className="text-blue-100 text-sm mt-0.5">{message}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                    <Link
                        href="/register"
                        className="px-5 py-2.5 bg-white text-blue-700 text-sm font-semibold rounded-xl hover:bg-blue-50 transition"
                    >
                        Đăng ký miễn phí
                    </Link>
                    <Link
                        href="/register?plan=pro"
                        className="px-5 py-2.5 bg-yellow-400 text-yellow-900 text-sm font-semibold rounded-xl hover:bg-yellow-300 transition flex items-center gap-1"
                    >
                        <Zap className="w-4 h-4" /> Nâng cấp Pro
                    </Link>
                </div>
            </div>
        </div>
    );
}

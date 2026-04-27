'use client';

import { usePathname } from 'next/navigation';
import CrmSidebar from '@/components/crm/layout/CrmSidebar';

export default function CrmLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLoginPage = pathname === '/crm/login';

    if (isLoginPage) {
        // Standalone layout for login — no sidebar
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            <CrmSidebar />
            <div className="flex-1 flex flex-col ml-60 min-h-screen">
                {children}
            </div>
        </div>
    );
}

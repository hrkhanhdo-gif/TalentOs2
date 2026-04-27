import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'TalentOS CRM — Đăng nhập',
};

// Override CRM parent layout — render login standalone (no sidebar)
export default function CrmLoginLayout({ children }: { children: React.ReactNode }) {
    // Return a completely standalone layout (min-h-screen is handled by the page itself)
    return <div className="crm-login-standalone">{children}</div>;
}

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { AIChatbot } from "@/components/layout/AIChatbot";
import { FeatureProvider } from "@/context/FeatureContext";
import FeatureGate from "@/components/common/FeatureGate";
import { OrgSyncGuard } from "@/components/auth/OrgSyncGuard";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <FeatureProvider>
            <OrgSyncGuard>
                <div className="flex h-screen overflow-hidden">
                    <Sidebar />
                    <div className="flex-1 flex flex-col min-w-0">
                        <Header />
                        <div className="flex-1 overflow-y-auto p-8 bg-slate-50  transition-colors">
                            {children}
                        </div>
                        <FeatureGate featureKey="ai_chat" fallback={null}>
                            <AIChatbot />
                        </FeatureGate>
                    </div>
                </div>
            </OrgSyncGuard>
        </FeatureProvider>
    );
}

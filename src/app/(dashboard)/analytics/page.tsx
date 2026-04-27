'use client';

import React from 'react';
import HRAnalytics from '@/components/analytics/HRAnalytics';
import FeatureGate from '@/components/common/FeatureGate';

export default function AnalyticsPage() {
    return (
        <FeatureGate featureKey="analytics">
            <div className="flex-1 overflow-y-auto bg-slate-50/50 min-h-screen">
                <HRAnalytics />
            </div>
        </FeatureGate>
    );
}

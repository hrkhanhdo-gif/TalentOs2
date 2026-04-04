'use client';

import React from 'react';
import HRAnalytics from '@/components/analytics/HRAnalytics';

export default function AnalyticsPage() {
    return (
        <div className="flex-1 overflow-y-auto bg-slate-50/50 min-h-screen">
            <HRAnalytics />
        </div>
    );
}

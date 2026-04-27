'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ServicePackage } from '@/lib/crm/types';

interface FeatureContextType {
    features: Record<string, boolean>;
    servicePackage: ServicePackage | 'B2C' | null;
    isLoading: boolean;
    isFeatureEnabled: (key: string) => boolean;
    refreshFeatures: () => Promise<void>;
}

const FeatureContext = createContext<FeatureContextType | undefined>(undefined);

export function FeatureProvider({ children }: { children: React.ReactNode }) {
    const [features, setFeatures] = useState<Record<string, boolean>>({});
    const [servicePackage, setServicePackage] = useState<ServicePackage | 'B2C' | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchFeatures = async () => {
        try {
            const res = await fetch('/api/org/features');
            if (res.ok) {
                const data = await res.json();
                console.log(`[FeatureContext] Features loaded for package: ${data.service_package}`, data.features_enabled);
                setFeatures(data.features_enabled || {});
                setServicePackage(data.service_package);
            }
        } catch (error) {
            console.error('Error fetching features:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFeatures();
    }, []);

    const isFeatureEnabled = (key: string) => {
        // Nếu đang load, mặc định trả về true để không flash màn hình khóa quá nhanh
        // hoặc bạn có thể chọn trả về false tùy chiến lược UX
        if (isLoading) return true;
        return !!features[key];
    };

    return (
        <FeatureContext.Provider value={{ 
            features, 
            servicePackage, 
            isLoading, 
            isFeatureEnabled,
            refreshFeatures: fetchFeatures
        }}>
            {children}
        </FeatureContext.Provider>
    );
}

export function useFeatureContext() {
    const context = useContext(FeatureContext);
    if (!context) {
        throw new Error('useFeatureContext must be used within a FeatureProvider');
    }
    return context;
}

import { supabase } from './supabase';
import { getOrgId } from './supabase';

const featureCache: Record<string, boolean> = {};

export async function isFeatureEnabled(featureName: string): Promise<boolean> {
    const orgId = getOrgId();
    if (!orgId) return true; // Default to true for B2C users (no org)

    // Cache key: org_id:feature_name
    const cacheKey = `${orgId}:${featureName}`;
    if (typeof featureCache[cacheKey] !== 'undefined') {
        return featureCache[cacheKey];
    }

    try {
        const { data, error } = await supabase
            .from('feature_flags')
            .select('enabled')
            .eq('org_id', orgId)
            .eq('feature_name', featureName)
            .single();

        if (error) {
            // Nếu không tìm thấy, mặc định là bật cho "default" hoặc cho phép tùy chính sách
            return true; 
        }

        featureCache[cacheKey] = data.enabled;
        return data.enabled;
    } catch (error) {
        return true; // Fallback
    }
}

export const featureApi = {
    async getAll() {
        const orgId = getOrgId();
        if (!orgId) return [];
        
        const { data, error } = await supabase
            .from('feature_flags')
            .select('*')
            .eq('org_id', orgId);
            
        if (error) throw error;
        return data;
    },

    async setEnabled(featureName: string, enabled: boolean) {
        const orgId = getOrgId();
        if (!orgId) throw new Error("Chưa xác định tổ chức.");

        const { data, error } = await supabase
            .from('feature_flags')
            .upsert({
                org_id: orgId,
                feature_name: featureName,
                enabled,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'org_id,feature_name'
            })
            .select()
            .single();

        if (error) throw error;
        
        // Clear cache
        delete featureCache[`${orgId}:${featureName}`];
        
        return data;
    }
};

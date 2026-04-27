import { supabase } from './supabase';
import { getOrgId } from './supabase';

export const usageApi = {
    /**
     * Ghi lại một lượt sử dụng tính năng
     */
    async logUsage(featureName: string, quantity: number = 1, metadata: any = {}) {
        const orgId = getOrgId();
        if (!orgId) return;

        try {
            const { error } = await supabase
                .from('usage_logs')
                .insert({
                    org_id: orgId,
                    feature_name: featureName,
                    quantity,
                    metadata
                });

            if (error) console.error("Lỗi ghi log sử dụng:", error);
        } catch (e) {
            console.error("Lỗi hệ thống khi ghi log usage:", e);
        }
    },

    /**
     * Kiểm tra xem tổ chức còn lượt sử dụng không (dựa trên gói cước)
     * @param featureName Tên tính năng cần kiểm tra
     * @returns boolean
     */
    async checkLimit(featureName: string): Promise<boolean> {
        const orgId = getOrgId();
        if (!orgId) return true; // Default to true for B2C users (no org)

        try {
            // 1. Lấy thông tin gói cước
            const { data: sub } = await supabase
                .from('subscriptions')
                .select('plan_id, status, is_trial, trial_ends_at')
                .eq('org_id', orgId)
                .single();

            if (!sub) return false;
            
            let currentPlan = sub.plan_id;
            
            // Xử lý logic Trial
            if (sub.is_trial && sub.trial_ends_at) {
                const trialEnd = new Date(sub.trial_ends_at);
                if (trialEnd > new Date()) {
                    currentPlan = 'pro'; // Miễn phí dùng thử như gói Pro
                } else {
                    // Trial expired, fallback to free
                    currentPlan = 'free';
                }
            } else if (sub.status !== 'active') {
                currentPlan = 'free'; // Hết hạn, về gói mặc định
            }

            if (currentPlan === 'enterprise') return true; // Enterprise không giới hạn

            // 2. Tính tổng sử dụng trong tháng này
            const firstDayOfMonth = new Date();
            firstDayOfMonth.setDate(1);
            firstDayOfMonth.setHours(0,0,0,0);

            const { data: logs } = await supabase
                .from('usage_logs')
                .select('quantity')
                .eq('org_id', orgId)
                .eq('feature_name', featureName)
                .gte('created_at', firstDayOfMonth.toISOString());

            const totalUsage = logs?.reduce((sum, log) => sum + (log.quantity || 0), 0) || 0;

            // 3. Định nghĩa hạn mức
            const limits: Record<string, number> = {
                'cv_parsing': currentPlan === 'pro' ? 1000 : 5,
                'jd_generator': currentPlan === 'pro' ? 100 : 2,
                'ai_calls': currentPlan === 'pro' ? 500 : 5
            };

            return totalUsage < (limits[featureName] || 0);
        } catch (e) {
            return false;
        }
    }
};

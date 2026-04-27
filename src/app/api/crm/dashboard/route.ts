import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const supabase = getSupabaseAdmin();

        // Parallel fetch tất cả metrics
        const [
            b2bCountRes,
            b2cCountRes,
            activeSubsRes,
            revenueRes,
            aiUsageRes,
            packageDistRes,
            expiringRes,
            recentB2CRes,
            monthlyRevenueRes,
            unreadNotifRes,
        ] = await Promise.all([
            // Tổng B2B
            supabase.from('crm_b2b_accounts').select('id', { count: 'exact', head: true }),
            // Tổng B2C
            supabase.from('crm_b2c_extra').select('id', { count: 'exact', head: true }),
            // Active subscriptions
            supabase.from('crm_b2b_accounts').select('id', { count: 'exact', head: true })
                .eq('status', 'Active'),
            // Revenue this month
            supabase.from('crm_payments')
                .select('amount')
                .eq('status', 'Completed')
                .gte('payment_date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
            // AI tokens consumed
            supabase.from('crm_b2b_accounts').select('ai_used_tokens'),
            // Package distribution
            supabase.from('crm_b2b_accounts').select('service_package'),
            // Expiring in 30 days
            supabase.from('crm_b2b_accounts')
                .select('*')
                .eq('status', 'Active')
                .lte('subscription_end', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
                .gte('subscription_end', new Date().toISOString().split('T')[0])
                .order('subscription_end', { ascending: true })
                .limit(5),
            // Recent B2C signups
            supabase.from('crm_b2c_extra')
                .select('*, candidate_profiles(full_name, email, phone, created_at)')
                .order('created_at', { ascending: false })
                .limit(5),
            // Monthly revenue (last 6 months)
            supabase.from('crm_payments')
                .select('amount, payment_date, entity_type')
                .eq('status', 'Completed')
                .gte('payment_date', new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()),
            // Unread notifications
            supabase.from('crm_notifications').select('id', { count: 'exact', head: true }).eq('is_read', false),
        ]);

        // Calculate revenue this month
        const revenueThisMonth = (revenueRes.data || []).reduce(
            (sum: number, p: any) => sum + (Number(p.amount) || 0), 0
        );

        // Calculate total AI tokens
        const aiTokensConsumed = (aiUsageRes.data || []).reduce(
            (sum: number, acc: any) => sum + (Number(acc.ai_used_tokens) || 0), 0
        );

        // Package distribution
        const packageCounts: Record<string, number> = {};
        (packageDistRes.data || []).forEach((acc: any) => {
            packageCounts[acc.service_package] = (packageCounts[acc.service_package] || 0) + 1;
        });
        const b2bByPackage = Object.entries(packageCounts).map(([package_, count]) => ({ package: package_, count }));

        // Monthly revenue calculation
        const monthlyMap: Record<string, { revenue: number; b2b: number; b2c: number }> = {};
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthlyMap[key] = { revenue: 0, b2b: 0, b2c: 0 };
        }
        (monthlyRevenueRes.data || []).forEach((p: any) => {
            const d = new Date(p.payment_date);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (monthlyMap[key]) {
                monthlyMap[key].revenue += Number(p.amount) || 0;
                if (p.entity_type === 'B2B') monthlyMap[key].b2b += Number(p.amount) || 0;
                else monthlyMap[key].b2c += Number(p.amount) || 0;
            }
        });
        const monthlyRevenue = Object.entries(monthlyMap).map(([month, vals]) => ({
            month,
            ...vals,
        }));

        // Format recent B2C
        const recentB2C = (recentB2CRes.data || []).map((item: any) => ({
            id: item.candidate_id,
            full_name: item.candidate_profiles?.full_name || null,
            email: item.candidate_profiles?.email || '',
            phone: item.candidate_profiles?.phone || null,
            status: item.status,
            current_package: item.current_package,
            wallet_balance: item.wallet_balance,
            package_expires: item.package_expires,
            created_at: item.candidate_profiles?.created_at || item.created_at,
        }));

        return NextResponse.json({
            total_b2b: b2bCountRes.count ?? 0,
            total_b2c: b2cCountRes.count ?? 0,
            active_subscriptions: activeSubsRes.count ?? 0,
            revenue_this_month: revenueThisMonth,
            ai_tokens_consumed: aiTokensConsumed,
            b2b_by_package: b2bByPackage,
            monthly_revenue: monthlyRevenue,
            expiring_soon: expiringRes.data || [],
            recent_b2c: recentB2C,
            unread_notifications: unreadNotifRes.count ?? 0,
        });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

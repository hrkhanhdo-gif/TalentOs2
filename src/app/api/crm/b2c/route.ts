import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || 'All';
    const pkg = url.searchParams.get('package') || 'All';
    const from = (page - 1) * limit;

    // Query crm_b2c_extra with candidate_profiles
    // Note: We use the relationship name 'candidate_profiles'
    let query = supabase
        .from('crm_b2c_extra')
        .select(`
            *,
            candidate_profiles (
                id, full_name, email, phone, created_at
            )
        `, { count: 'exact' });

    if (status !== 'All') query = query.eq('status', status);
    if (pkg !== 'All') query = query.eq('current_package', pkg);

    if (search) {
        // Use an or filter across joined table columns
        // PostgREST syntax for filtering joined tables: table.column.ilike...
        query = query.or(
            `full_name.ilike.%${search}%,email.ilike.%${search}%`, 
            { foreignTable: 'candidate_profiles' }
        );
    }

    const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, from + limit - 1);

    if (error) {
        console.error('CRM B2C Fetch Error:', error);
        return NextResponse.json({ error: error.message, details: error }, { status: 500 });
    }

    // Flatten response
    const users = (data || []).map((item: any) => ({
        id: item.candidate_id,
        full_name: item.candidate_profiles?.full_name || null,
        email: item.candidate_profiles?.email || '',
        phone: item.candidate_profiles?.phone || null,
        created_at: item.candidate_profiles?.created_at || item.created_at,
        status: item.status,
        current_package: item.current_package,
        package_expires: item.package_expires,
        wallet_balance: item.wallet_balance,
    }));

    return NextResponse.json({ data: users, total: count ?? 0, page, limit });
}

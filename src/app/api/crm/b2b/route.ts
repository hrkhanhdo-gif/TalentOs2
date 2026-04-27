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

    let query = supabase
        .from('crm_b2b_accounts')
        .select('*', { count: 'exact' });

    if (search) {
        query = query.or(`company_name.ilike.%${search}%,account_id.ilike.%${search}%`);
    }
    if (status !== 'All') query = query.eq('status', status);
    if (pkg !== 'All') query = query.eq('service_package', pkg);

    const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, from + limit - 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ data: data || [], total: count ?? 0, page, limit });
}

export async function POST(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const body = await req.json();

    // Generate next account_id
    const { count } = await supabase.from('crm_b2b_accounts').select('*', { count: 'exact', head: true });
    const nextId = `TOS-B2B-${String((count || 0) + 1).padStart(3, '0')}`;

    const { data, error } = await supabase.from('crm_b2b_accounts').insert({
        ...body,
        account_id: nextId,
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Log activity
    await supabase.from('crm_activity_logs').insert({
        entity_type: 'B2B',
        entity_id: data.id,
        action: 'account_created',
        details: { account_id: nextId, package: body.service_package },
    });

    return NextResponse.json(data, { status: 201 });
}

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logActivity } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const { id } = params;

    const [accountRes, adminsRes, paymentsRes, notesRes, activityRes] = await Promise.all([
        supabase.from('crm_b2b_accounts').select('*').eq('id', id).single(),
        supabase.from('crm_b2b_admins').select('*').eq('account_id', id).order('created_at'),
        supabase.from('crm_payments').select('*').eq('entity_type', 'B2B').eq('entity_id', id).order('payment_date', { ascending: false }),
        supabase.from('crm_notes').select('*').eq('entity_type', 'B2B').eq('entity_id', id).order('created_at', { ascending: false }),
        supabase.from('crm_activity_logs').select('*').eq('entity_type', 'B2B').eq('entity_id', id).order('created_at', { ascending: false }).limit(30),
    ]);

    if (accountRes.error) return NextResponse.json({ error: accountRes.error.message }, { status: 404 });

    return NextResponse.json({
        ...accountRes.data,
        admins: adminsRes.data || [],
        payments: paymentsRes.data || [],
        notes: notesRes.data || [],
        activity: activityRes.data || [],
    });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const { id } = params;
    const body = await req.json();

    // 1. Cập nhật crm_b2b_accounts
    const { data, error } = await supabase
        .from('crm_b2b_accounts')
        .update({ ...body, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // 2. Đồng bộ sang bảng hệ thống (organizations và company_info)
    const syncPromises = [];

    // Cập nhật tên tổ chức
    if (body.company_name) {
        syncPromises.push(
            supabase.from('organizations').update({ name: body.company_name }).eq('id', id)
        );
    }

    // Cập nhật thông tin công ty profile
    const companyUpdate: any = {};
    if (body.company_name) companyUpdate.name = body.company_name;
    if (body.tax_code) companyUpdate.tax_code = body.tax_code;
    if (body.website) companyUpdate.website = body.website;
    if (body.address) companyUpdate.address = body.address;

    if (Object.keys(companyUpdate).length > 0) {
        syncPromises.push(
            supabase.from('company_info').update(companyUpdate).eq('org_id', id)
        );
    }

    if (syncPromises.length > 0) {
        await Promise.all(syncPromises);
    }

    await logActivity(supabase, {
        entity_type: 'B2B',
        entity_id: id,
        action: 'account_updated',
        details: body,
    });

    return NextResponse.json(data);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const { id } = params;

    await logActivity(supabase, {
        entity_type: 'B2B',
        entity_id: id,
        action: 'account_deleted',
        details: {},
    });

    const { error } = await supabase.from('crm_b2b_accounts').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logActivity } from '@/lib/crm/permissions';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const { id } = params;
    const { features_enabled } = await req.json();

    const { data, error } = await supabase
        .from('crm_b2b_accounts')
        .update({ features_enabled, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logActivity(supabase, {
        entity_type: 'B2B',
        entity_id: id,
        action: 'features_updated',
        details: { features_enabled },
    });

    return NextResponse.json(data);
}

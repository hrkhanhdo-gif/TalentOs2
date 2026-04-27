import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logActivity } from '@/lib/crm/permissions';

// POST /api/crm/payments
export async function POST(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const body = await req.json();
    const { entity_type, entity_id, amount, method, description, status = 'Completed' } = body;

    const { data, error } = await supabase.from('crm_payments').insert({
        entity_type, entity_id, amount, method, description, status,
        payment_date: new Date().toISOString(),
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Update remaining balance for B2B
    if (entity_type === 'B2B' && status === 'Completed') {
        const { data: acc } = await supabase.from('crm_b2b_accounts').select('remaining_balance').eq('id', entity_id).single();
        if (acc) {
            await supabase.from('crm_b2b_accounts')
                .update({ remaining_balance: acc.remaining_balance - amount, updated_at: new Date().toISOString() })
                .eq('id', entity_id);
        }
        await logActivity(supabase, {
            entity_type: 'B2B',
            entity_id,
            action: 'payment_received',
            details: { amount, method, status },
        });
    }

    return NextResponse.json(data, { status: 201 });
}

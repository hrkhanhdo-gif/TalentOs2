import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

// GET /api/crm/notes?entity_type=B2B&entity_id=xxx
export async function GET(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const url = new URL(req.url);
    const entity_type = url.searchParams.get('entity_type');
    const entity_id = url.searchParams.get('entity_id');

    const { data, error } = await supabase.from('crm_notes')
        .select('*')
        .eq('entity_type', entity_type as string)
        .eq('entity_id', entity_id as string)
        .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
}

// POST /api/crm/notes
export async function POST(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const body = await req.json();

    const { data, error } = await supabase.from('crm_notes').insert(body).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
}

// PATCH /api/crm/notes/:id — via body { id, content }
export async function PATCH(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const { id, content } = await req.json();

    const { data, error } = await supabase.from('crm_notes')
        .update({ content, updated_at: new Date().toISOString() })
        .eq('id', id).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
}

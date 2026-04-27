import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

// GET /api/crm/admin/roles — List all ADMIN_CRM users
export async function GET() {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.listUsers({ perPage: 200 });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const crmAdmins = data.users
        .filter(u => u.user_metadata?.role === 'ADMIN_CRM')
        .map(u => ({
            id: u.id,
            email: u.email,
            full_name: u.user_metadata?.full_name || null,
            role: 'ADMIN_CRM',
            created_at: u.created_at,
            last_sign_in_at: u.last_sign_in_at || null,
        }));

    return NextResponse.json(crmAdmins);
}

// PUT /api/crm/admin/roles — Grant ADMIN_CRM role to a user
export async function PUT(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const { userId } = await req.json();

    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const { data, error } = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { role: 'ADMIN_CRM' },
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, user: data.user });
}

// DELETE /api/crm/admin/roles?userId=xxx — Revoke ADMIN_CRM role
export async function DELETE(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const url = new URL(req.url);
    const userId = url.searchParams.get('userId');

    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const { data, error } = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { role: 'Recruiter' }, // Revert to default role
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
}

// POST /api/crm/admin/roles/search — Search user by email
export async function POST(req: NextRequest) {
    const supabase = getSupabaseAdmin();
    const { email } = await req.json();

    const { data, error } = await supabase.auth.admin.listUsers({ perPage: 200 });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const user = data.users.find(u => u.email?.toLowerCase() === email?.toLowerCase());
    if (!user) return NextResponse.json({ error: 'Không tìm thấy người dùng với email này' }, { status: 404 });

    return NextResponse.json({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || null,
        role: user.user_metadata?.role || 'Unknown',
        created_at: user.created_at,
    });
}

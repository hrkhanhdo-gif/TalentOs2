import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';

const CRM_ROLE = 'ADMIN_CRM';

// ─────────────────────────────────────────────
// Client-side check
// ─────────────────────────────────────────────
export function isCrmAdmin(role: string | null | undefined): boolean {
    return role === CRM_ROLE;
}

// ─────────────────────────────────────────────
// Server-side guard for API Routes
// Returns session user if authorized, throws Response if not
// ─────────────────────────────────────────────
export async function requireCrmAdmin(req: NextRequest): Promise<any> {
    const res = NextResponse.next();
    const supabase = createMiddlewareClient({ req, res });
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        throw NextResponse.json({ error: 'Unauthorized — no session' }, { status: 401 });
    }

    const role = session.user?.user_metadata?.role;
    if (role !== CRM_ROLE) {
        throw NextResponse.json({ error: 'Forbidden — ADMIN_CRM required' }, { status: 403 });
    }

    return session.user;
}

// ─────────────────────────────────────────────
// Supabase Admin Client (Service Role)
// Dùng riêng cho API routes – KHÔNG bao giờ dùng ở client
// ─────────────────────────────────────────────
export function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!serviceKey) {
        throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
    }

    return createClient(url, serviceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}

// ─────────────────────────────────────────────
// Log activity helper
// ─────────────────────────────────────────────
export async function logActivity(
    supabase: ReturnType<typeof createClient>,
    opts: {
        entity_type: 'B2B' | 'B2C' | 'SYSTEM';
        entity_id?: string;
        action: string;
        details?: Record<string, any>;
        performed_by?: string;
    }
) {
    await supabase.from('crm_activity_logs').insert({
        entity_type: opts.entity_type,
        entity_id: opts.entity_id ?? null,
        action: opts.action,
        details: opts.details ?? {},
        performed_by: opts.performed_by ?? null,
    });
}

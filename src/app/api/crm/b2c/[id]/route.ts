import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logActivity } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const candidate_id = params.id;

    const [profileRes, extraRes, paymentsRes, notesRes, cvsRes, aiLogsRes, interviewSessionsRes] = await Promise.all([
        supabase.from('candidate_profiles').select('*').eq('id', candidate_id).single(),
        supabase.from('crm_b2c_extra').select('*').eq('candidate_id', candidate_id).single(),
        supabase.from('crm_payments').select('*').eq('entity_type', 'B2C').eq('entity_id', candidate_id).order('payment_date', { ascending: false }),
        supabase.from('crm_notes').select('*').eq('entity_type', 'B2C').eq('entity_id', candidate_id).order('created_at', { ascending: false }),
        supabase.from('candidate_cvs').select('*').eq('candidate_id', candidate_id).order('created_at', { ascending: false }),
        supabase.from('ai_usage_logs').select('*').eq('candidate_id', candidate_id).order('created_at', { ascending: false }),
        supabase.from('interview_sessions').select('*').eq('user_id', candidate_id).order('created_at', { ascending: false }),
    ]);

    if (profileRes.error) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Fetch questions for these sessions
    const sessionIds = interviewSessionsRes.data?.map(s => s.id) || [];
    let interviewQuestions: any[] = [];
    if (sessionIds.length > 0) {
        const { data: questions } = await supabase
            .from('interview_questions')
            .select('*')
            .in('session_id', sessionIds)
            .order('sort_order', { ascending: true });
        interviewQuestions = questions || [];
    }

    // Attach questions to sessions
    const sessionsWithQuestions = interviewSessionsRes.data?.map(s => ({
        ...s,
        questions: interviewQuestions.filter(q => q.session_id === s.id)
    })) || [];

    return NextResponse.json({
        ...profileRes.data,
        ...(extraRes.data || {
            status: 'Active',
            current_package: 'Free',
            wallet_balance: 0,
            package_expires: null,
        }),
        payments: paymentsRes.data || [],
        notes: notesRes.data || [],
        cvs: cvsRes.data || [],
        ai_logs: aiLogsRes.data || [],
        interviews: sessionsWithQuestions,
    });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const supabase = getSupabaseAdmin();
    const candidate_id = params.id;
    const body = await req.json();

    const { full_name, phone, ...extraData } = body;

    // 1. Cập nhật candidate_profiles nếu có thông tin profile
    if (full_name !== undefined || phone !== undefined) {
        const profileUpdate: any = {};
        if (full_name !== undefined) profileUpdate.full_name = full_name;
        if (phone !== undefined) profileUpdate.phone = phone;
        
        const { error: profileError } = await supabase
            .from('candidate_profiles')
            .update(profileUpdate)
            .eq('id', candidate_id);
            
        if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    // 2. Cập nhật crm_b2c_extra (upsert)
    const { data: extraRes, error: extraError } = await supabase.from('crm_b2c_extra')
        .upsert({ candidate_id, ...extraData, updated_at: new Date().toISOString() }, { onConflict: 'candidate_id' })
        .select().single();

    if (extraError) return NextResponse.json({ error: extraError.message }, { status: 500 });

    await logActivity(supabase, {
        entity_type: 'B2C',
        entity_id: candidate_id,
        action: 'profile_updated',
        details: body,
    });

    return NextResponse.json(extraRes);
}

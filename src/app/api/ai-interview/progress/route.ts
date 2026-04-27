import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 });

        // Fetch the latest in-progress session for this user
        const { data: session, error } = await supabase
            .from('interview_sessions')
            .select('*, questions:interview_questions(*)')
            .eq('user_id', userId)
            .eq('status', 'in_progress')
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error || !session) {
            return NextResponse.json({ session: null });
        }

        return NextResponse.json({ session });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const { session_id, current_index, responses } = await req.json();

        if (!session_id) return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });

        const { error } = await supabase
            .from('interview_sessions')
            .update({
                current_question_index: current_index,
                responses_json: responses,
                updated_at: new Date().toISOString()
            })
            .eq('id', session_id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

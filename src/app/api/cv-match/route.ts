import { NextRequest, NextResponse } from 'next/server';
import { geminiApi } from '@/lib/gemini';

const FREE_LIMIT = 2;

export async function POST(req: NextRequest) {
    try {
        const { cvText, jdText, userId } = await req.json();

        if (!cvText?.trim() || !jdText?.trim()) {
            return NextResponse.json({ error: 'CV và JD không được trống' }, { status: 400 });
        }

        // Check usage limit nếu không có userId (guest)
        // Nếu có userId → check Supabase ai_logs count today
        // (Limit tracking ở client-side qua localStorage cho guest users)

        // Gọi Gemini AI thực sự
        const result = await geminiApi.rankCandidate(cvText, jdText);

        // Nếu có userId → lưu vào ai_usage_logs (fire-and-forget, không block response)
        if (userId) {
            try {
                const { createClient } = await import('@supabase/supabase-js');
                const supabase = createClient(
                    process.env.NEXT_PUBLIC_SUPABASE_URL!,
                    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
                );
                await supabase.from('ai_usage_logs').insert({
                    candidate_id: userId,
                    feature: 'CV_MATCH',
                    tokens_used: 1
                });
            } catch (dbErr) {
                console.warn('Could not save to ai_usage_logs:', dbErr);
            }
        }

        return NextResponse.json({
            score: result.score ?? 0,
            strengths: result.strengths ?? [],
            weaknesses: result.weaknesses ?? [],
            conclusion: result.conclusion ?? '',
            ai_summary: result.ai_summary ?? '',
        });
    } catch (error: any) {
        console.error('CV Match API error:', error);
        let userErrorMessage = 'AI đang bận, vui lòng thử lại sau.';
        // Gemini SDK errors usually have a message containing the status code
        if (error.message?.includes('503') || error.message?.includes('429')) {
            userErrorMessage = "Hệ thống AI hiện đang quá tải. Vui lòng thử lại sau giây lát.";
        }
        return NextResponse.json(
            { error: userErrorMessage },
            { status: 500 }
        );
    }
}

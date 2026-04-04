'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function castCandidateVoteAction(
    candidateId: string, 
    verdict: 'Strong Hire' | 'Hire' | 'Leaning No' | 'No Hire',
    comment?: string
) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        const { data, error } = await supabase
            .from('candidate_votes')
            .upsert({
                candidate_id: candidateId,
                voter_id: user.id,
                verdict,
                comment,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'candidate_id,voter_id'
            })
            .select()
            .single();

        if (error) throw error;

        // Log to activity logs
        await supabase.from('activity_logs').insert({
            user_id: user.id,
            candidate_id: candidateId,
            action: 'VOTE_CAST',
            context: { verdict, comment_snippet: comment?.substring(0, 50) }
        });

        return { success: true, data };
    } catch (error: any) {
        console.error("Error in castCandidateVoteAction:", error);
        return { success: false, message: error.message };
    }
}

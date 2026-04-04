'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function createTestAttemptAction(candidateId: string, templateId: string) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // Create the attempt
        const { data, error } = await supabase
            .from('test_attempts')
            .insert({
                candidate_id: candidateId,
                template_id: templateId,
                status: 'Pending',
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;

        // Log activity
        await supabase.from('activity_logs').insert({
            user_id: user.id,
            candidate_id: candidateId,
            action: 'TEST_INVITED',
            context: { template_id: templateId, attempt_id: data.id }
        });

        return { success: true, data };
    } catch (error: any) {
        console.error("Error in createTestAttemptAction:", error);
        return { success: false, message: error.message };
    }
}

export async function submitTestResultAction(attemptId: string, answers: any) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        // Fetch test attempt and template
        const { data: attempt, error: fetchError } = await supabase
            .from('test_attempts')
            .select('*, template:test_templates(*)')
            .eq('id', attemptId)
            .single();

        if (fetchError || !attempt) throw new Error("Không tìm thấy bài test");

        // Calculate score
        let score = 0;
        const questions = attempt.template.questions || [];
        
        // Fetch full question data to get correct answers
        const { data: qData } = await supabase
            .from('test_questions')
            .select('*')
            .in('id', questions);

        if (qData) {
            qData.forEach((q: any) => {
                const candidateAnswer = answers[q.id];
                if (q.type === 'Multiple Choice' || q.type === 'True/False') {
                    if (candidateAnswer === q.options?.correct_index?.toString()) {
                        score += 10; // Simple scoring
                    }
                }
            });
        }

        // Update attempt
        const finalScore = qData ? Math.round((score / (qData.length * 10)) * 100) : 0;
        
        const { error: updateError } = await supabase
            .from('test_attempts')
            .update({
                status: 'Completed',
                score: finalScore,
                answers,
                completed_at: new Date().toISOString()
            })
            .eq('id', attemptId);

        if (updateError) throw updateError;

        // Notify recruiter (simulated)
        // We could look up the candidate's recruiter_id here
        const { data: candidate } = await supabase.from('candidates').select('name').eq('id', attempt.candidate_id).single();
        
        await supabase.from('notifications').insert({
            title: 'Bài test hoàn thành',
            content: `Ứng viên ${candidate?.name || ''} đã hoàn thành bài test ${attempt.template.name}. Điểm số: ${finalScore}/100`,
            type: 'Test'
        });

        return { success: true, score: finalScore };
    } catch (error: any) {
        console.error("Error in submitTestResultAction:", error);
        return { success: false, message: error.message };
    }
}

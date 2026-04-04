'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { activityApi } from '@/lib/database';

export async function addCandidateNoteAction(formData: {
    candidateId: string;
    content: string;
}) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Phân tích nội dung ghi chú để tìm @tags
        const tagRegex = /@(\w+)/g;
        const matches = Array.from(formData.content.matchAll(tagRegex));
        const taggedUsernames = [...new Set(matches.map(m => m[1]))];

        // 2. Tìm ID của người được tag trong bảng profiles
        if (taggedUsernames.length > 0) {
            const { data: targetProfiles } = await supabase
                .from('profiles')
                .select('id, username')
                .in('username', taggedUsernames);

            if (targetProfiles && targetProfiles.length > 0) {
                const notifications = targetProfiles.map((p: any) => ({
                    user_id: p.id,
                    actor_id: user.id,
                    title: 'Được nhắc tên trong ghi chú',
                    message: `đã nhắc đến bạn trong ghi chú của ứng viên.`,
                    type: 'TAG',
                    link: `/candidates?id=${formData.candidateId}`
                }));

                await supabase.from('notifications').insert(notifications);
            }
        }

        // 3. Ghi nhật ký hoạt động (Activity Log)
        await supabase.from('activity_logs').insert({
            user_id: user.id,
            candidate_id: formData.candidateId,
            action: 'ADD_NOTE',
            context: { snippet: formData.content.substring(0, 100) }
        });

        // 4. Cập nhật candidates
        await supabase.from('candidates').update({ updated_at: new Date().toISOString() }).eq('id', formData.candidateId);

        return { success: true };
    } catch (error: any) {
        console.error("Error in addCandidateNoteAction:", error);
        return { success: false, message: error.message };
    }
}

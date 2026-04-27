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

        // 2. Lấy org_id (Ưu tiên từ metadata, fallback từ DB) - KHÔNG CHẶN NẾU THIẾU
        let org_id = (user.app_metadata as any).org_id;

        if (!org_id) {
            const { data: memberData } = await supabase
                .from('organization_members')
                .select('org_id')
                .eq('email', user.email)
                .maybeSingle();
            
            if (memberData) {
                org_id = memberData.org_id;
            }
        }

        // Kiểm tra xem user hiện tại có trong bảng profiles không để tránh lỗi Foreign Key
        const { data: currentProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', user.id)
            .maybeSingle();

        // 3. Tìm ID của người được tag trong bảng profiles
        if (taggedUsernames.length > 0) {
            const { data: targetProfiles } = await supabase
                .from('profiles')
                .select('id, username')
                .in('username', taggedUsernames);

            if (targetProfiles && targetProfiles.length > 0) {
                const notifications = targetProfiles.map((p: any) => ({
                    user_id: p.id,
                    actor_id: currentProfile ? user.id : null, // Chỉ gắn nếu tồn tại trong bảng profiles
                    title: 'Được nhắc tên trong ghi chú',
                    message: `đã nhắc đến bạn trong ghi chú của ứng viên.`,
                    type: 'TAG',
                    link: `/candidates?id=${formData.candidateId}`
                }));

                const { error: notifError } = await supabase.from('notifications').insert(notifications);
                if (notifError) throw new Error(`Lỗi tạo thông báo: ${notifError.message}`);
            }
        }

        // 3. Ghi nhật ký hoạt động (Activity Log)
        const { error: logError } = await supabase.from('activity_logs').insert({
            user_id: currentProfile ? user.id : null, // Chỉ gắn nếu tồn tại trong bảng profiles để tránh lỗi FK
            candidate_id: formData.candidateId,
            action: 'ADD_NOTE',
            context: { snippet: formData.content } // Lưu toàn văn thay vì chỉ snippet
        });
        
        if (logError) throw new Error(`Lỗi lưu nhật ký: ${logError.message}`);

        // 4. Cập nhật candidates
        const { error: candidateError } = await supabase
            .from('candidates')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', formData.candidateId);
            
        if (candidateError) throw new Error(`Lỗi cập nhật ứng viên: ${candidateError.message}`);

        return { success: true };
    } catch (error: any) {
        console.error("Error in addCandidateNoteAction:", error);
        return { success: false, message: error.message || 'Lỗi hệ thống không xác định' };
    }
}

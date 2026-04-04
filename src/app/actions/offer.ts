'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function submitOfferForApprovalAction(offerId: string, signerId: string, candidateName: string) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Cập nhật trạng thái Offer
        const { error: updateError } = await supabase
            .from('offers')
            .update({ 
                status: 'Pending Approval',
                updated_at: new Date().toISOString()
            })
            .eq('id', offerId);

        if (updateError) throw updateError;

        // 2. Tạo thông báo cho Manager (Signer)
        await supabase.from('notifications').insert({
            user_id: signerId,
            actor_id: user.id,
            title: 'Yêu cầu duyệt Offer',
            message: `đã gửi một Offer cho ứng viên ${candidateName} để bạn ký duyệt.`,
            type: 'APPROVAL_REQUEST',
            link: `/candidates?id=${offerId}` // Giả định id này giúp focus hoặc mở modal
        });

        // 3. Ghi log hoạt động
        await supabase.from('activity_logs').insert({
            user_id: user.id,
            action: 'OFFER_SUBMITTED',
            context: { offer_id: offerId, candidate_name: candidateName }
        });

        return { success: true };
    } catch (error: any) {
        console.error("Error in submitOfferForApprovalAction:", error);
        return { success: false, message: error.message };
    }
}

export async function approveOfferAction(offerId: string, recruiterId: string, candidateName: string, notes?: string) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Cập nhật trạng thái Approved
        const { error: updateError } = await supabase
            .from('offers')
            .update({ 
                status: 'Approved',
                approval_notes: notes,
                updated_at: new Date().toISOString()
            })
            .eq('id', offerId);

        if (updateError) throw updateError;

        // 2. Thông báo cho Recruiter
        await supabase.from('notifications').insert({
            user_id: recruiterId,
            actor_id: user.id,
            title: 'Offer đã được duyệt',
            message: `đã phê duyệt Offer của ứng viên ${candidateName}. Bạn có thể gửi cho ứng viên ngay.`,
            type: 'SUCCESS',
            link: `/candidates`
        });

        return { success: true };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function rejectOfferAction(offerId: string, recruiterId: string, candidateName: string, notes: string) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Cập nhật trạng thái Rejected
        const { error: updateError } = await supabase
            .from('offers')
            .update({ 
                status: 'Rejected',
                approval_notes: notes,
                updated_at: new Date().toISOString()
            })
            .eq('id', offerId);

        if (updateError) throw updateError;

        // 2. Thông báo cho Recruiter kèm lý do
        await supabase.from('notifications').insert({
            user_id: recruiterId,
            actor_id: user.id,
            title: 'Offer bị từ chối phê duyệt',
            message: `đã từ chối Offer của ${candidateName}. Lý do: ${notes}`,
            type: 'WARNING',
            link: `/candidates`
        });

        return { success: true };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

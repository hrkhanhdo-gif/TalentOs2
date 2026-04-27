'use server';

import { supabase } from '@/lib/supabase';
import { withOrg, getOrgId } from '@/lib/database';
import { Ticket, PipelineStage } from '@/lib/types';

/**
 * Helper: Tạo thông báo nội bộ
 */
async function createNotification(userId: string, title: string, content: string, type: string = 'System', actorId?: string) {
    if (!supabase) return;
    await supabase.from('notifications').insert({
        user_id: userId,
        title,
        content,
        type,
        actor_id: actorId,
        is_read: false
    });
}

/**
 * Helper: Ghi log hoạt động
 */
async function logActivity(action: string, context: any = {}, candidateId?: string) {
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert(withOrg({
        user_id: user?.id,
        action,
        context,
        candidate_id: candidateId
    }));
}

export async function approveTicket(ticketId: string) {
    if (!supabase) throw new Error('Supabase not configured');

    try {
        const { data: { user } } = await supabase.auth.getUser();

        // 1. Lấy thông tin Ticket (chỉ trong phạm vi org_id của user)
        const { data: ticket, error: ticketError } = await supabase
            .from('tickets')
            .select('*')
            .eq('id', ticketId)
            .eq('org_id', getOrgId())
            .maybeSingle(); // Dùng maybeSingle để tránh lỗi coerce nếu không tìm thấy

        if (ticketError) throw ticketError;
        if (!ticket) throw new Error('Không tìm thấy Ticket này.');

        // 2. Kiểm tra hoặc Tạo Dự án (Project) từ Ticket
        let projectId = ticket.project_id;
        let project = null;

        if (!projectId) {
            const { data: newProject, error: projectError } = await supabase
                .from('projects')
                .insert(withOrg({
                    name: ticket.position,
                    quota: ticket.quantity,
                    status: 'Active',
                    created_by: user?.id
                }))
                .select()
                .maybeSingle();

            if (projectError) throw projectError;
            project = newProject;
            projectId = newProject?.id;

            // Cập nhật ngược lại Ticket
            await supabase.from('tickets').update({ project_id: projectId }).eq('id', ticketId);
        }

        // 3. Tạo các Stages mặc định
        const defaultStages = [
            { name: 'Ứng tuyển', stage_order: 1, color_code: '#6366f1' },
            { name: 'Sơ vấn', stage_order: 2, color_code: '#8b5cf6' },
            { name: 'Phóng vấn', stage_order: 3, color_code: '#ec4899' },
            { name: 'Offer', stage_order: 4, color_code: '#10b981' },
            { name: 'Đã nhận việc', stage_order: 5, color_code: '#0f172a' }
        ];

        const { count } = await supabase
            .from('pipeline_stages')
            .select('*', { count: 'exact', head: true })
            .eq('project_id', projectId);

        if (count === 0) {
            await supabase.from('pipeline_stages').insert(
                defaultStages.map(s => withOrg({ ...s, project_id: projectId }))
            );
        }

        // 4. Cập nhật trạng thái Ticket sang Approved
        const { error: updateError } = await supabase
            .from('tickets')
            .update({ status: 'Approved' })
            .eq('id', ticketId);

        if (updateError) throw updateError;

        // 5. TRACKING: Ghi log và Thông báo
        await logActivity('APPROVE_TICKET', { ticket_id: ticketId, position: ticket.position });
        
        // Thông báo cho người tạo ticket (nếu có)
        if (ticket.created_by) {
            await createNotification(
                ticket.created_by,
                'Ticket đã được duyệt',
                `Yêu cầu tuyển dụng [${ticket.position}] của anh đã được phê duyệt.`,
                'Ticket',
                user?.id
            );
        }

        return { success: true, message: 'Đã phê duyệt và tạo dự án thành công!' };

    } catch (error: any) {
        console.error('Approve Ticket Error:', error);
        return { success: false, message: error.message };
    }
}

export async function rejectTicket(ticketId: string) {
    if (!supabase) throw new Error('Supabase not configured');

    try {
        const { data: { user } } = await supabase.auth.getUser();

        // Lấy thông tin ticket trước khi update (chỉ trong phạm vi org của user)
        const { data: ticket } = await supabase.from('tickets').select('*').eq('id', ticketId).eq('org_id', getOrgId()).maybeSingle();

        const { error } = await supabase
            .from('tickets')
            .update({ status: 'Rejected' })
            .eq('id', ticketId);

        if (error) throw error;

        // TRACKING
        await logActivity('REJECT_TICKET', { ticket_id: ticketId });
        
        if (ticket?.created_by) {
            await createNotification(
                ticket.created_by,
                'Ticket bị từ chối',
                `Yêu cầu tuyển dụng vị trí [${ticket.position}] không được phê duyệt.`,
                'Ticket',
                user?.id
            );
        }

        return { success: true, message: 'Đã từ chối yêu cầu.' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

'use server';

import { getSupabaseAdmin } from '@/lib/supabase';
import { Application } from '@/lib/types';

/**
 * Tra cứu hồ sơ ứng viên một cách an toàn thông qua Server Action
 */
export async function lookupApplicationsAction(email: string, phone: string, orgId: string) {
    const supabaseAdmin = getSupabaseAdmin();

    try {
        if (!supabaseAdmin) throw new Error("Supabase Admin client không được khởi tạo.");

        // 1. Tìm ứng viên theo email/sđt
        const filters = [];
        if (email?.trim()) filters.push(`email.eq.${email.trim()}`);
        if (phone?.trim()) filters.push(`phone.eq.${phone.trim()}`);
        
        if (filters.length === 0) return { success: true, data: [] };

        const { data: candidates, error: candError } = await supabaseAdmin
            .from('candidates')
            .select('id, email, phone')
            .or(filters.join(','));
            
        if (candError) {
            console.error("Cand lookup error:", candError);
            throw new Error(`Lỗi tìm kiếm ứng viên: ${candError.message}`);
        }
        
        if (!candidates || candidates.length === 0) return { success: true, data: [] };
        const candidateIds = candidates.map(c => c.id);

        // 2. Lấy danh sách applications (Truy vấn đơn giản để tránh lỗi Relationship)
        const { data: apps, error: appsError } = await supabaseAdmin
            .from('applications')
            .select('*')
            .in('candidate_id', candidateIds)
            .order('applied_at', { ascending: false });
            
        if (appsError) throw appsError;
        if (!apps || apps.length === 0) return { success: true, data: [] };

        // 3. Lấy thông tin bổ sung (Tickets & Stages) một cách thủ công để tránh lỗi Schema Cache
        const ticketIds = apps.map(a => a.ticket_id).filter(id => !!id);
        const stageIds = apps.map(a => a.current_stage_id).filter(id => !!id);

        const [ticketsRes, stagesRes] = await Promise.all([
            supabaseAdmin.from('tickets').select('id, position, department, org_id').in('id', ticketIds),
            supabaseAdmin.from('pipeline_stages').select('id, name, color_code').in('id', stageIds)
        ]);

        const ticketsMap = (ticketsRes.data || []).reduce((acc: any, t: any) => ({ ...acc, [t.id]: t }), {});
        const stagesMap = (stagesRes.data || []).reduce((acc: any, s: any) => ({ ...acc, [s.id]: s }), {});

        // 4. Kết hợp và Lọc theo orgId
        const enrichedApps = apps.map(app => ({
            ...app,
            ticket: ticketsMap[app.ticket_id || ''],
            stage: stagesMap[app.current_stage_id || '']
        })).filter(app => {
            // Đảm bảo đơn ứng tuyển thuộc đúng tổ chức đang tra cứu
            return app.ticket?.org_id === orgId || app.org_id === orgId;
        });

        return { 
            success: true, 
            data: enrichedApps as Application[] 
        };

    } catch (error: any) {
        console.error("Lookup Applications Server Error:", error);
        return { 
            success: false, 
            message: `Lỗi kết nối máy chủ: ${error.message || 'Lỗi không xác định'}` 
        };
    }
}

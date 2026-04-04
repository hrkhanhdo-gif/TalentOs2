'use server';

import { createInterviewEvent } from '@/lib/google-calendar';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { candidateApi } from '@/lib/database';

/**
 * Server Action đặt lịch phỏng vấn & tạo Google Meet
 */
export async function scheduleInterviewAction(data: {
    candidateId: string;
    summary: string;
    description: string;
    startTime: string; // ISO String
    endTime: string;   // ISO String
    attendees: string[];
    type: 'Onsite' | 'Online';
    location?: string;
    interviewer_ids?: string[];
    recruiter_id?: string;
    application_id?: string; // Phase 12+: Liên kết với Application cụ thể
}) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) throw new Error("Chưa đăng nhập.");

        // 1. Tạo sự kiện trên Google Calendar
        const event = await createInterviewEvent({
            summary: data.summary,
            description: data.description,
            startTime: data.startTime,
            endTime: data.endTime,
            attendees: data.attendees
        });

        // 2. Cập nhật link phỏng vấn vào Database (Candidate)
        // Lưu link Meet vào candidate note hoặc status (tùy thiết kế)
        // Ở đây ta có thể cập nhật trạng thái ứng viên và lưu link vào ghi chú
        const meetLink = event.meetLink || null;

        // 3. Lưu vào bảng interviews
        const { data: interview, error: interviewError } = await supabase
            .from('interviews')
            .insert({
                candidate_id: data.candidateId,
                title: data.summary,
                description: data.description,
                start_time: data.startTime,
                end_time: data.endTime,
                location: data.location || null,
                meet_link: meetLink,
                type: data.type,
                status: 'Scheduled',
                recruiter_id: data.recruiter_id || null,
                application_id: data.application_id || null
            })
            .select()
            .single();

        if (interviewError) throw interviewError;

        // 4. Lưu vào bảng interview_assignments (Panel Interview)
        if (data.interviewer_ids && data.interviewer_ids.length > 0) {
            const assignments = data.interviewer_ids.map(id => ({
                interview_id: interview.id,
                interviewer_id: id,
                role: 'Interviewer'
            }));
            await supabase.from('interview_assignments').insert(assignments);
        }

        return { 
            success: true, 
            data: { ...event, type: data.type },
            message: "Đã đặt lịch phỏng vấn và lưu vào hệ thống thành công!" 
        };
    } catch (error: any) {
        console.error("Schedule Error:", error);
        return { 
            success: false, 
            message: error.message || "Lỗi khi đặt lịch phỏng vấn." 
        };
    }
}

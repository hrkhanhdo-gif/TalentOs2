'use server';

import { emailApi, candidateApi, ticketApi, recruiterApi, evaluationApi } from '@/lib/database';
import { geminiApi } from '@/lib/gemini';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { sendEmail } from '@/lib/nodemailer';

/**
 * Server Action gửi email cho ứng viên
 */
export async function sendCandidateEmail(record: {
    candidate_id: string;
    subject: string;
    content: string;
}) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) throw new Error("Chưa đăng nhập.");

        // Lấy thông tin ứng viên để có Email và dữ liệu placeholders
        const candidate = await candidateApi.getById(record.candidate_id);
        if (!candidate || !candidate.email) {
            throw new Error("Không tìm thấy ứng viên hoặc ứng viên chưa có email.");
        }

        // Lấy thêm thông tin Recruiter
        let recruiterInfo = { name: '', phone: '', email: '' };
        if (candidate.recruiter_id) {
            try {
                const rec = await recruiterApi.getAll(); // Or getById if exists
                const found = rec.find((r: any) => r.id === candidate.recruiter_id);
                if (found) {
                    recruiterInfo = {
                        name: found.name || '',
                        phone: found.phone || '',
                        email: found.email || ''
                    };
                }
            } catch (e) {}
        } else if (candidate.recruiter) {
             // Fallback if recruiter is a name string
             try {
                const rec = await recruiterApi.getAll();
                const found = rec.find((r: any) => r.name === candidate.recruiter);
                if (found) {
                    recruiterInfo = {
                        name: found.name || '',
                        phone: found.phone || '',
                        email: found.email || ''
                    };
                }
            } catch (e) {}
        }

        // Lấy thông tin Interviewer (Đánh giá gần nhất)
        let interviewerInfo = { name: '', phone: '', email: '', position: '' };
        try {
            const evals = await evaluationApi.getByCandidate(record.candidate_id);
            if (evals && evals.length > 0) {
                const lastEval = evals[0];
                interviewerInfo = {
                    name: lastEval.evaluator?.full_name || '',
                    phone: lastEval.evaluator?.phone || '',
                    email: lastEval.evaluator?.username || '', // Username often stores email in this system
                    position: lastEval.evaluator?.position || ''
                };
            }
        } catch (e) {}

        // Tự động thay thế placeholders trong Subject và Content
        const vars: Record<string, string> = {
            'candidate_name': candidate.name || '',
            'job_position': candidate.position || '',
            'candidate_email': candidate.email || '',
            'candidate_phone': candidate.phone || '',
            'company_name': 'DTK RECRUIT',
            'today': new Date().toLocaleDateString('vi-VN'),
            // New Recruiter and Interviewer vars
            'recruiter_name': recruiterInfo.name,
            'recruiter_phone': recruiterInfo.phone,
            'recruiter_email': recruiterInfo.email,
            'interviewer_name': interviewerInfo.name,
            'interviewer_position': interviewerInfo.position,
            'interviewer_phone': interviewerInfo.phone,
            'interviewer_email': interviewerInfo.email,
        };

        let finalSubject = record.subject;
        let finalContent = record.content;

        Object.keys(vars).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, 'gi');
            finalSubject = finalSubject.replace(regex, vars[key]);
            finalContent = finalContent.replace(regex, vars[key]);
        });
        
        // Gửi email thực tế qua SMTP
        await sendEmail({
            to: candidate.email,
            subject: finalSubject,
            html: finalContent.replace(/\n/g, '<br>') // Đảm bảo xuống hàng trong HTML
        });
        
        // Lưu log vào database
        await emailApi.logEmail({
            candidate_id: record.candidate_id,
            subject: finalSubject,
            content: finalContent,
            sent_by: user.id,
            status: 'Sent'
        });

        return { success: true, message: "Đã gửi email thành công!" };
    } catch (error: any) {
        console.error("Email Error:", error);
        return { success: false, message: error.message || "Lỗi khi gửi email." };
    }
}

/**
 * Server Action xử lý AI Ranking
 */
export async function processCandidateRanking(candidateId: string, jdText?: string) {
    try {
        const candidate = await candidateApi.getById(candidateId);
        if (!candidate) throw new Error("Không tìm thấy ứng viên.");

        // Nếu không có JD truyền vào, thử tìm JD từ Ticket liên quan hoặc dùng mặc định
        const defaultJD = jdText || `Vị trí: ${candidate.position || 'Nhân viên'}. Yêu cầu: Có kinh nghiệm chuyên môn, làm việc nhóm tốt, ham học hỏi.`;

        const rankingResult = await geminiApi.rankCandidate(candidate.resume_text || "", defaultJD);
        
        // Cập nhật kết quả vào Database
        await candidateApi.updateRanking(candidateId, rankingResult.score, rankingResult.ai_summary);

        return { 
            success: true, 
            data: rankingResult,
            message: "AI đã hoàn tất xếp hạng ứng viên!" 
        };
    } catch (error: any) {
        console.error("Ranking Error:", error);
        return { success: false, message: error.message || "Lỗi khi chạy AI Ranking." };
    }
}

'use server';

import { sendEmail } from '@/lib/nodemailer';
import { candidateApi, emailApi, supabase } from '@/lib/database';

export async function sendInterviewLink(data: {
    candidateId: string;
    inviteToken: string;
    position: string;
    scheduledAt: string;
    baseUrl: string;
}) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        const candidate = await candidateApi.getById(data.candidateId);
        if (!candidate || !candidate.email) {
            throw new Error("Không tìm thấy ứng viên hoặc email ứng viên.");
        }

        const interviewLink = `${data.baseUrl}/ai-interview/session/${data.inviteToken}`;
        const formattedDate = new Date(data.scheduledAt).toLocaleString('vi-VN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const subject = `[TalentOS] Thư mời Phỏng vấn AI - Vị trí ${data.position}`;
        
        const html = `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; overflow: hidden;">
                <div style="background-color: #3B82F6; padding: 20px; text-align: center; color: white;">
                    <h1 style="margin: 0; font-size: 24px;">PHỎNG VẤN AI</h1>
                </div>
                <div style="padding: 30px;">
                    <p>Xin chào <strong>${candidate.name}</strong>,</p>
                    <p>Chúng tôi là bộ phận tuyển dụng từ <strong>TalentOS</strong>. Cảm ơn bạn đã quan tâm đến vị trí <strong>${data.position}</strong>.</p>
                    <p>Để đánh giá năng lực của bạn một cách khách quan và nhanh chóng nhất, chúng tôi trân trọng mời bạn tham gia buổi phỏng vấn trực tuyến với Trợ lý Tuyển dụng AI của chúng tra.</p>
                    
                    <div style="background-color: #f9fafb; border-left: 4px solid #3B82F6; padding: 20px; margin: 20px 0;">
                        <p style="margin: 0;"><strong>Thời gian hẹn:</strong> ${formattedDate}</p>
                        <p style="margin: 10px 0 0 0;"><strong>Công cụ:</strong> AI Interview Room (Trình duyệt Web)</p>
                    </div>

                    <p>Vui lòng truy cập đường dẫn dưới đây để bắt đầu buổi phỏng vấn vào thời gian đã hẹn:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${interviewLink}" style="background-color: #3B82F6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;">BẮT ĐẦU PHỎNG VẤN NGAY</a>
                    </div>

                    <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
                    
                    <h3 style="color: #3B82F6;">Lưu ý quan trọng:</h3>
                    <ul>
                        <li>Hãy chọn một không gian yên tĩnh và có ánh sáng tốt.</li>
                        <li>Đảm bảo kết nối Internet ổn định.</li>
                        <li>Vui lòng cấp quyền sử dụng <strong>Camera và Micro</strong> cho trình duyệt khi được yêu cầu.</li>
                        <li>Buổi phỏng vấn diễn ra hoàn toàn tự động với AI, bạn có thể trả lời bằng giọng nói tiếng Việt.</li>
                    </ul>

                    <p style="margin-top: 30px;">Chúc bạn có một buổi phỏng vấn thành công!</p>
                    <p>Trân trọng,<br/><strong>Đội ngũ Tuyển dụng TalentOS</strong></p>
                </div>
                <div style="background-color: #f4f7fe; padding: 15px; text-align: center; font-size: 12px; color: #666;">
                    © 2026 TalentOS - Giải pháp Tuyển dụng Thông minh
                </div>
            </div>
        `;

        // 1. Gửi email
        await sendEmail({
            to: candidate.email,
            subject,
            html
        });

        // 2. Lưu log email
        await emailApi.logEmail({
            candidate_id: data.candidateId,
            subject,
            content: `Gửi link phỏng vấn AI: ${interviewLink}`,
            status: 'Sent',
            sent_by: user?.id || null
        });

        return { success: true };
    } catch (error: any) {
        console.error("Error sending interview link:", error);
        return { success: false, error: error.message };
    }
}

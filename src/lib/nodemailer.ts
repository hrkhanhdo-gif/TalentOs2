import nodemailer from 'nodemailer';
import { systemSettingsApi } from './database';

/**
 * Lấy cấu hình SMTP từ Settings
 */
async function getEmailConfig() {
    try {
        const settings = await systemSettingsApi.getByType('SYSTEM');
        
        if (!settings || settings.length === 0) {
            console.warn("No SYSTEM settings found in database.");
            return null;
        }
        
        // Tìm các giá trị cấu hình email
        const host = settings.find(s => s.key === 'SMTP_HOST')?.value || 'smtp.gmail.com';
        const port = parseInt(settings.find(s => s.key === 'SMTP_PORT')?.value || '587');
        const user = settings.find(s => s.key === 'SMTP_USER')?.value || '';
        const pass = settings.find(s => s.key === 'SMTP_PASS')?.value || '';
        const secure = settings.find(s => s.key === 'SMTP_SECURE')?.value === 'true';
        const fromName = settings.find(s => s.key === 'COMPANY_NAME')?.value || 'ATS System';

        return {
            host,
            port,
            secure,
            auth: {
                user,
                pass,
            },
            from: `"${fromName}" <${user}>`
        };
    } catch (error) {
        console.error("Lỗi khi lấy cấu hình Email:", error);
        return null;
    }
}

/**
 * Gửi Email thực tế qua SMTP
 */
export async function sendEmail({ to, subject, html }: { to: string, subject: string, html: string }) {
    const config = await getEmailConfig();
    
    if (!config || !config.auth.user || !config.auth.pass) {
        const detail = !config ? "Không lấy được cấu hình." : `Thiếu thông tin: User=${!!config.auth.user}, Pass=${!!config.auth.pass}`;
        throw new Error(`Chưa cấu hình thông tin SMTP trong trang Cài đặt. (Chi tiết: ${detail})`);
    }

    const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: config.auth,
    });

    const info = await transporter.sendMail({
        from: config.from,
        to,
        subject,
        html,
    });

    console.log("Email sent: %s", info.messageId);
    return info;
}

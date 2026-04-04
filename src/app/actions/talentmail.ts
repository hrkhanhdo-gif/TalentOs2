'use server';

import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { emailApi, candidateApi } from '@/lib/database';

/**
 * Gửi email qua Gmail API
 */
export async function sendGmail(record: {
    to: string;
    subject: string;
    content: string;
    threadId?: string;
    candidate_id?: string;
}) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) throw new Error("Chưa đăng nhập.");

        // 1. Lấy tài khoản Gmail đang hoạt động
        const { data: account, error: accError } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .limit(1)
            .single();

        if (accError || !account) {
            throw new Error("Không tìm thấy tài khoản Gmail đã kết nối.");
        }

        // 2. Thiết lập Google OAuth2 Client
        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expiry_date: account.expires_at ? new Date(account.expires_at).getTime() : undefined
        });

        // Tự động làm mới token nếu cần
        oauth2Client.on('tokens', async (tokens) => {
            if (tokens.access_token) {
                await supabase
                    .from('external_mail_accounts')
                    .update({ 
                        access_token: tokens.access_token,
                        expires_at: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null
                    })
                    .eq('id', account.id);
            }
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // 3. Tạo nội dung MIME Email theo chuẩn RFC 2822
        // Làm sạch danh sách email (xóa trùng, xóa khoảng trắng)
        const recipientList = Array.from(new Set(record.to.split(',').map(e => e.trim()).filter(Boolean))).join(', ');
        
        const utf8Subject = `=?utf-8?B?${Buffer.from(record.subject).toString('base64')}?=`;
        const str = [
            `Content-Type: text/html; charset="UTF-8"\r\n`,
            `MIME-Version: 1.0\r\n`,
            `Content-Transfer-Encoding: 7bit\r\n`,
            `To: ${recipientList}\r\n`,
            `From: ${account.email}\r\n`,
            `Subject: ${utf8Subject}\r\n\r\n`,
            record.content
        ].join('');

        const encodedMessage = Buffer.from(str)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        // 4. Gửi email
        const res = await gmail.users.messages.send({
            userId: 'me',
            requestBody: {
                raw: encodedMessage,
                threadId: record.threadId
            }
        });

        // 5. Ghi log vào hệ thống
        if (record.candidate_id) {
            await emailApi.logEmail({
                candidate_id: record.candidate_id,
                subject: record.subject,
                content: record.content,
                sent_by: user.id,
                status: 'Sent'
            });
        }

        return { success: true, messageId: res.data.id, threadId: res.data.threadId };

    } catch (error: any) {
        console.error("Gmail Send Error:", error);
        return { success: false, message: error.message || "Lỗi khi gửi Gmail." };
    }
}

/**
 * Đồng bộ một email hiện có vào hồ sơ ứng viên (Lưu log)
 */
export async function syncEmailToCandidate(record: {
    candidate_id: string;
    subject: string;
    content: string;
    date: string;
}) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Chưa đăng nhập.");

        await emailApi.logEmail({
            candidate_id: record.candidate_id,
            subject: record.subject,
            content: record.content,
            sent_by: user.id,
            status: 'Sent' // Hoặc 'Received' nếu hệ thống hỗ trợ
        });

        return { success: true };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

/**
 * Đánh dấu email là đã đọc (Xóa label UNREAD)
 */
export async function markAsRead(messageId: string) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false };

        const { data: account } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .single();

        if (!account) return { success: false };

        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({ access_token: account.access_token });
        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        await gmail.users.messages.modify({
            userId: 'me',
            id: messageId,
            requestBody: {
                removeLabelIds: ['UNREAD']
            }
        });

        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

/**
 * Tìm ứng viên theo Email
 */
export async function findCandidateByEmail(email: string) {
    try {
        const candidates = await candidateApi.getAll();
        const found = candidates.find(c => c.email?.toLowerCase() === email.toLowerCase());
        return found || null;
    } catch (error) {
        return null;
    }
}

'use server';

import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

/**
 * Lấy Google Auth Client cho người dùng hiện tại
 */
async function getAuthenticatedClient() {
    const supabase = createServerActionClient({ cookies });
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error("Chưa đăng nhập.");

    const { data: account, error } = await supabase
        .from('external_mail_accounts')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(1)
        .single();

    if (error || !account) throw new Error("Chưa kết nối tài khoản Google.");

    const oauth2Client = createOAuth2Client();
    oauth2Client.setCredentials({
        access_token: account.access_token,
        refresh_token: account.refresh_token,
        expiry_date: account.expires_at ? new Date(account.expires_at).getTime() : undefined
    });

    // Auto-refresh logic (Sử dụng event 'tokens' nếu cần lưu lại token mới)
    return { oauth2Client, user, account };
}

/**
 * Tạo bản sao từ Template và điền dữ liệu
 */
export async function generateDocFromTemplate(record: {
    templateId: string;
    title: string;
    variables: Record<string, string>;
    candidateId?: string;
}) {
    try {
        const { oauth2Client } = await getAuthenticatedClient();
        const drive = google.drive({ version: 'v3', auth: oauth2Client });
        const docs = google.docs({ version: 'v1', auth: oauth2Client });

        // 1. Copy file mẫu
        const copyResponse = await drive.files.copy({
            fileId: record.templateId,
            requestBody: {
                name: record.title,
            }
        });

        const newDocId = copyResponse.data.id;
        if (!newDocId) throw new Error("Không thể tạo bản sao từ mẫu.");

        // 2. Thay thế biến (batchUpdate)
        const requests = Object.entries(record.variables).map(([key, value]) => ({
            replaceAllText: {
                containsText: {
                    text: `{{${key}}}`,
                    matchCase: true,
                },
                replaceText: value || '',
            },
        }));

        if (requests.length > 0) {
            await docs.documents.batchUpdate({
                documentId: newDocId,
                requestBody: {
                    requests,
                },
            });
        }

        return { 
            success: true, 
            docId: newDocId, 
            url: `https://docs.google.com/document/d/${newDocId}/edit` 
        };

    } catch (error: any) {
        console.error("Doc Generation Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Tạo văn bản mới (Trống)
 */
export async function createBlankDoc(title: string) {
    try {
        const { oauth2Client } = await getAuthenticatedClient();
        const docs = google.docs({ version: 'v1', auth: oauth2Client });

        const response = await docs.documents.create({
            requestBody: {
                title,
            }
        });

        return { 
            success: true, 
            docId: response.data.documentId, 
            url: `https://docs.google.com/document/d/${response.data.documentId}/edit` 
        };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

/**
 * Liệt kê danh sách văn bản tuyển dụng (Docs) từ Drive
 */
export async function listTalentDocs() {
    try {
        const { oauth2Client } = await getAuthenticatedClient();
        const drive = google.drive({ version: 'v3', auth: oauth2Client });

        const response = await drive.files.list({
            q: "mimeType='application/vnd.google-apps.document' and trashed=false",
            fields: 'files(id, name, createdTime, webViewLink, iconLink)',
            orderBy: 'createdTime desc',
            pageSize: 20
        });

        return { 
            success: true, 
            files: response.data.files || [] 
        };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

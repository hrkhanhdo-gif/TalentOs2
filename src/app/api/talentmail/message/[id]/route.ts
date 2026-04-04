import { NextRequest, NextResponse } from 'next/server';
import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const id = params.id;

    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: account, error: accError } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .limit(1)
            .single();

        if (accError || !account) {
            return NextResponse.json({ error: 'Account not found' }, { status: 404 });
        }

        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expiry_date: account.expires_at ? new Date(account.expires_at).getTime() : undefined
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        const response = await gmail.users.messages.get({
            userId: 'me',
            id: id,
            format: 'full'
        });

        const message = response.data;
        const headers = message.payload?.headers || [];
        
        // Extract body
        let body = '';
        if (message.payload?.parts) {
            const htmlPart = message.payload.parts.find(p => p.mimeType === 'text/html');
            const textPart = message.payload.parts.find(p => p.mimeType === 'text/plain');
            
            const part = htmlPart || textPart || message.payload.parts[0];
            if (part?.body?.data) {
                body = Buffer.from(part.body.data, 'base64').toString('utf-8');
            }
        } else if (message.payload?.body?.data) {
            body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
        }

        return NextResponse.json({
            id: message.id,
            threadId: message.threadId,
            snippet: message.snippet,
            subject: headers.find(h => h.name === 'Subject')?.value || '(No Subject)',
            from: headers.find(h => h.name === 'From')?.value || '(Unknown)',
            to: headers.find(h => h.name === 'To')?.value || '',
            date: headers.find(h => h.name === 'Date')?.value || '',
            body: body,
            html: !!message.payload?.parts?.find(p => p.mimeType === 'text/html')
        });
    } catch (error: any) {
        console.error("Fetch Message Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

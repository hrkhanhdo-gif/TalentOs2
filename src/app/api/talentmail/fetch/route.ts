import { NextRequest, NextResponse } from 'next/server';
import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 1. Get account from DB
        const { data: accounts, error: accError } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);

        if (accError || !accounts || accounts.length === 0) {
            return NextResponse.json({ error: 'No connected account found' }, { status: 404 });
        }

        const account = accounts[0];

        // 2. Setup Google Auth
        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expiry_date: account.expires_at ? new Date(account.expires_at).getTime() : undefined
        });

        // 3. Fetch messages from Gmail
        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        
        const labelId = request.nextUrl.searchParams.get('labelId') || 'INBOX';
        
        const listResponse = await gmail.users.messages.list({
            userId: 'me',
            labelIds: [labelId],
            maxResults: 20
        });

        const messages = listResponse.data.messages || [];
        
        // 4. Get snippets for each message
        const threadDetails = await Promise.all(
            messages.map(async (msg) => {
                try {
                    const detail = await gmail.users.messages.get({
                        userId: 'me',
                        id: msg.id!
                    });
                    
                    const headers = detail.data.payload?.headers || [];
                    const subject = headers.find(h => h.name === 'Subject')?.value || '(No Subject)';
                    const from = headers.find(h => h.name === 'From')?.value || '(Unknown)';
                    const date = headers.find(h => h.name === 'Date')?.value || '';

                    return {
                        id: detail.data.id,
                        threadId: detail.data.threadId,
                        snippet: detail.data.snippet,
                        subject,
                        from,
                        date,
                        labelIds: detail.data.labelIds,
                        isRead: !detail.data.labelIds?.includes('UNREAD')
                    };
                } catch (e) {
                    console.error("Error fetching message detail:", msg.id, e);
                    return null;
                }
            })
        );

        return NextResponse.json({ 
            messages: threadDetails.filter(m => m !== null) 
        });
    } catch (error: any) {
        console.error("Fetch Emails Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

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

        const { data: accounts, error: accError } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);

        if (accError || !accounts || accounts.length === 0) {
            return NextResponse.json({ error: 'No connected account found' }, { status: 404 });
        }

        const account = accounts[0];
        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expiry_date: account.expires_at ? new Date(account.expires_at).getTime() : undefined
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        const labelsResponse = await gmail.users.labels.list({ userId: 'me' });
        
        const labels = labelsResponse.data.labels || [];
        
        // Filter and sort labels
        // System labels: INBOX, SENT, CHAT, DRAFT, TRASH, SPAM, CATEGORY_...
        // We want to show some system labels and all user labels
        const importantSystemLabels = ['INBOX', 'SENT', 'DRAFT', 'TRASH', 'STARRED', 'IMPORTANT', 'SPAM'];
        
        const formattedLabels = labels.map(l => ({
            id: l.id,
            name: l.name,
            type: l.type, // 'system' or 'user'
            messageListVisibility: l.messageListVisibility,
            labelListVisibility: l.labelListVisibility
        })).sort((a, b) => {
            if (a.type === 'system' && b.type === 'user') return -1;
            if (a.type === 'user' && b.type === 'system') return 1;
            return a.name!.localeCompare(b.name!);
        });

        return NextResponse.json({ labels: formattedLabels });

    } catch (error: any) {
        console.error("Fetch Labels Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { name } = await request.json();
        if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

        const { data: accounts } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);

        if (!accounts || accounts.length === 0) return NextResponse.json({ error: 'No account' }, { status: 404 });

        const account = accounts[0];
        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({ access_token: account.access_token });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        const res = await gmail.users.labels.create({
            userId: 'me',
            requestBody: {
                name: name,
                labelListVisibility: 'labelShow',
                messageListVisibility: 'show'
            }
        });

        return NextResponse.json({ success: true, label: res.data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

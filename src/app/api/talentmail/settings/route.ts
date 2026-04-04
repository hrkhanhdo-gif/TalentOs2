import { NextRequest, NextResponse } from 'next/server';
import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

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
        
        // Fetch SendAs settings (where signature is stored)
        const res = await gmail.users.settings.sendAs.list({ userId: 'me' });
        const sendAs = res.data.sendAs || [];
        
        // Find primary email signature
        const primary = sendAs.find(s => s.isPrimary) || sendAs[0];

        return NextResponse.json({
            signature: primary?.signature || '',
            display_name: primary?.displayName || '',
            email: primary?.sendAsEmail || ''
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

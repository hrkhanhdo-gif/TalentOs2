import { NextRequest, NextResponse } from 'next/server';
import { createOAuth2Client } from '@/lib/google-auth';
import { google } from 'googleapis';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
        console.error("Google Auth Error from Callback:", error);
        return NextResponse.redirect(new URL('/talentmail?error=' + error, request.url));
    }

    if (!code) {
        return NextResponse.redirect(new URL('/talentmail?error=no_code', request.url));
    }

    try {
        const oauth2Client = createOAuth2Client();
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        // Get user info from Google
        const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
        const userInfo = await oauth2.userinfo.get();
        const email = userInfo.data.email;

        if (!email) {
            throw new Error("Could not retrieve email from Google");
        }

        // Get current Supabase user
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        // Save to database
        const { error: dbError } = await supabase
            .from('external_mail_accounts')
            .upsert({
                user_id: user.id,
                provider: 'gmail',
                email: email,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token || null,
                expires_at: tokens.expiry_date ? new URLSearchParams({ exp: tokens.expiry_date.toString() }).get('exp') : null, // expiry_date is ms
                is_active: true,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id,email' });

        // Note: tokens.expiry_date is number of milliseconds since epoch
        // Supabase TIMESTAMPTZ expects ISO string or similar
        const expiryDate = tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null;
        
        // Let's re-do the upsert with correct date format
        await supabase
            .from('external_mail_accounts')
            .upsert({
                user_id: user.id,
                provider: 'gmail',
                email: email,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token || null,
                expires_at: expiryDate,
                is_active: true,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id,email' });

        return NextResponse.redirect(new URL('/talentmail?status=success', request.url));
    } catch (err: any) {
        console.error("Callback Processing Error:", err);
        return NextResponse.redirect(new URL('/talentmail?error=' + encodeURIComponent(err.message), request.url));
    }
}

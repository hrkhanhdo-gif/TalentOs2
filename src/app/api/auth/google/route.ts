import { NextResponse } from 'next/server';
import { getGoogleAuthUrl } from '@/lib/google-auth';

export async function GET() {
    try {
        const url = getGoogleAuthUrl();
        return NextResponse.redirect(url);
    } catch (error: any) {
        console.error("Google Auth Start Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

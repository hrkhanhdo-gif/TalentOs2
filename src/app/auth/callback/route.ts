import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');

    if (code) {
        const cookieStore = cookies();
        const supabase = createRouteHandlerClient({ cookies: () => cookieStore });
        await supabase.auth.exchangeCodeForSession(code);
    }

    // Sau khi đăng nhập bằng code thành công, chuyển hướng về 'next' hoặc mặc định
    const next = requestUrl.searchParams.get('next') || '/dashboard';
    return NextResponse.redirect(new URL(next, request.url));
}

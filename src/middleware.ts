import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
    const res = NextResponse.next();
    const supabase = createMiddlewareClient({ req, res });

    const {
        data: { session },
    } = await supabase.auth.getSession();

    // Cho phép truy cập các trang công khai mà không cần session
    const publicPaths = [
        '/login', 
        '/register',
        '/forgot-password',
        '/update-password',
        '/career', 
        '/candidates/lookup', 
        '/candidate-portal', 
        '/onboarding-portal', 
        '/test-portal',
        '/business',
        '/candidate',
        '/tools',
        '/blog',
        '/contact'
    ];
    
    // Check if the path is exactly '/' or starts with a public path
    const isPublicPath = req.nextUrl.pathname === '/' || publicPaths.some(path => req.nextUrl.pathname.startsWith(path));

    if (!session && !isPublicPath) {
        const url = req.nextUrl.clone();
        url.pathname = '/login';
        return NextResponse.redirect(url);
    }

    // Nếu vào trang chủ mà đã đăng nhập, vẫn cho phép xem trang chủ
    // Nhưng nếu vào /login mà đã đăng nhập thì chuyển về dashboard

    // Nếu đã đăng nhập mà cố vào login thì chuyển về dashboard
    if (session && req.nextUrl.pathname.startsWith('/login')) {
        const email = session.user?.email;
        const role = session.user?.user_metadata?.role || 'candidate';
        
        // Owner được vào Dashboard mặc định
        if (email === 'hr.khanhdo@gmail.com') {
            const url = req.nextUrl.clone();
            url.pathname = '/dashboard';
            return NextResponse.redirect(url);
        }

        const targetPath = (role === 'employer' || role === 'CompanyAdmin' || role === 'recruiter' || role === 'admin') 
            ? '/dashboard' 
            : '/dashboard/candidate';
            
        const url = req.nextUrl.clone();
        url.pathname = targetPath;
        return NextResponse.redirect(url);
    }

    return res;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - auth/callback (auth callback route)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|auth/callback).*)',
    ],
};

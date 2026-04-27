import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Note: Using hardcoded value here if alias import fails in middleware context, 
// but SYSTEM_OWNER_EMAIL should be 'hr.khanhdo@gmail.com'
const SYSTEM_OWNER_EMAIL = 'hr.khanhdo@gmail.com';

export async function middleware(req: NextRequest) {
    const res = NextResponse.next();
    const supabase = createMiddlewareClient({ req, res });

    const {
        data: { session },
    } = await supabase.auth.getSession();

    // ─── CRM Route Guard (/crm/*) ────────────────────────────
    if (req.nextUrl.pathname.startsWith('/crm')) {
        if (req.nextUrl.pathname === '/crm/login') {
            if (session) {
                const role = session.user?.user_metadata?.role;
                if (role === 'ADMIN_CRM') {
                    const url = req.nextUrl.clone();
                    url.pathname = '/crm/dashboard';
                    return NextResponse.redirect(url);
                }
            }
            return res;
        }

        if (!session) {
            const url = req.nextUrl.clone();
            url.pathname = '/crm/login';
            return NextResponse.redirect(url);
        }

        const roleLower = session.user?.user_metadata?.role?.toLowerCase();
        const email = session.user?.email;

        // System owner bypasses CRM role check
        if (email === SYSTEM_OWNER_EMAIL) {
            return res;
        }

        if (roleLower !== 'admin_crm') {
            const url = req.nextUrl.clone();
            url.pathname = '/crm/login';
            url.searchParams.set('error', 'unauthorized');
            return NextResponse.redirect(url);
        }

        return res;
    }

    // ─── Multi-Tenant Org Check for Dashboard ────────────────
    if (session && req.nextUrl.pathname.startsWith('/dashboard')) {
        const email = session.user?.email;
        const orgId = session.user?.user_metadata?.org_id;
        const roleLower = session.user?.user_metadata?.role?.toLowerCase() || '';
        const isEmployerRole = ['employer', 'recruiter', 'admin', 'companyadmin', 'company_admin'].includes(roleLower);

        // System owner can bypass org_id check for maintenance/audit
        if (email === SYSTEM_OWNER_EMAIL) {
            return res;
        }

        // Standard employers MUST have an org_id to access dashbord
        // Note: Redirection to /welcome is removed per user request.
        // Silent sync will happen in the dashboard layout.
        const isCandidateDash = req.nextUrl.pathname.startsWith('/dashboard/candidate');
        
        if (!orgId && isEmployerRole && !isCandidateDash) {
            // No redirect, let them proceed. Silent sync will happen client-side.
            return res;
        }
    }

    // Allow access to public paths without session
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
        '/contact',
        '/auth/verify-success',
        '/welcome'
    ];
    
    const isPublicPath = req.nextUrl.pathname === '/' || publicPaths.some(path => req.nextUrl.pathname.startsWith(path));

    if (!session && !isPublicPath) {
        const url = req.nextUrl.clone();
        url.pathname = '/login';
        return NextResponse.redirect(url);
    }

    if (session && req.nextUrl.pathname.startsWith('/login')) {
        const email = session.user?.email;
        const role = session.user?.user_metadata?.role || 'candidate';
        
        if (email === SYSTEM_OWNER_EMAIL) {
            const url = req.nextUrl.clone();
            url.pathname = '/dashboard';
            return NextResponse.redirect(url);
        }

        const roleLower = role?.toLowerCase() || '';
        const isEmployerRole = ['employer', 'recruiter', 'admin', 'companyadmin', 'company_admin'].includes(roleLower);

        const targetPath = isEmployerRole ? '/dashboard' : '/dashboard/candidate';
            
        const url = req.nextUrl.clone();
        url.pathname = targetPath;
        return NextResponse.redirect(url);
    }

    return res;
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|auth/callback).*)'],
};

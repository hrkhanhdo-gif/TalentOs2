import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
            return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });
        }
        
        if (user.email === 'hr.khanhdo@gmail.com') { // System Owner bypass
             return NextResponse.json({ 
                 success: true, 
                 orgs: [{
                     org_id: 'SYSTEM',
                     role: 'Owner',
                     organization: { name: 'TalentOS System' }
                 }] 
            });
        }

        const orgId = user.user_metadata?.org_id;
        if (!orgId) {
             return NextResponse.json({ success: true, orgs: [] });
        }

        const adminSupabase = getSupabaseAdmin();
        const { data: b2bAccount } = await adminSupabase
            .from('crm_b2b_accounts')
            .select('id, company_name')
            .eq('id', orgId)
            .single();

        if (b2bAccount) {
            return NextResponse.json({ 
                 success: true, 
                 orgs: [{
                     org_id: b2bAccount.id,
                     role: user.user_metadata?.role || 'Admin',
                     organization: { name: b2bAccount.company_name, id: b2bAccount.id }
                 }] 
            });
        }

        return NextResponse.json({ success: true, orgs: [] });
    } catch (error: any) {
        console.error('My Orgs API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi lấy danh sách tổ chức.' }, { status: 500 });
    }
}

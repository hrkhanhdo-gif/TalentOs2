import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const res = NextResponse.next();
        const supabase = createMiddlewareClient({ req, res });
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = session.user;
        const email = user.email;

        const adminDb = getSupabaseAdmin();

        // 1. Tìm kiếm mapping trong bảng crm_b2b_admins (không phân biệt hoa thường)
        const { data: mapping, error: mappingError } = await adminDb
            .from('crm_b2b_admins')
            .select('account_id, role')
            .ilike('email', email ?? '')
            .maybeSingle();

        if (mappingError) {
            console.error('Error fetching B2B mapping:', mappingError);
            return NextResponse.json({ error: 'Database check failed' }, { status: 500 });
        }

        if (!mapping) {
            return NextResponse.json({ 
                success: false, 
                message: 'No organization mapping found for this email' 
            });
        }

        // 2. Cập nhật metadata trong Supabase Auth
        // Chúng ta cập nhật org_id và chuẩn hóa role nếu cần
        const updatedMetadata = {
            ...user.user_metadata,
            org_id: mapping.account_id,
            // Nếu role hiện tại trong metadata chưa có hoặc khác với DB, ta cập nhật luôn
            role: user.user_metadata?.role || mapping.role 
        };

        const { error: updateError } = await adminDb.auth.admin.updateUserById(
            user.id,
            { user_metadata: updatedMetadata }
        );

        if (updateError) {
            console.error('Error updating user metadata:', updateError);
            return NextResponse.json({ error: 'Failed to sync metadata' }, { status: 500 });
        }

        return NextResponse.json({ 
            success: true, 
            message: 'Organization synchronized successfully',
            org_id: mapping.account_id,
            role: mapping.role
        });

    } catch (e: any) {
        console.error('Sync error:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

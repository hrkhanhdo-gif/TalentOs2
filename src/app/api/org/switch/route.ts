import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Cần Service Role Key để cập nhật app_metadata của user
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(req: NextRequest) {
    try {
        const { orgId } = await req.json();
        
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL || '',
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
        );

        // 1. Lấy user hiện tại
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });
        }

        // 2. Kiểm tra user có quyền truy cập vào org này không
        const { data: member, error: memberError } = await supabaseAdmin
            .from('organization_members')
            .select('org_id, role')
            .eq('org_id', orgId)
            .eq('email', user.email)
            .single();

        if (memberError || !member) {
            return NextResponse.json({ error: 'Bạn không có quyền truy cập vào tổ chức này.' }, { status: 403 });
        }

        // 3. Cập nhật app_metadata (Cần SERVICE_ROLE_KEY)
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
            return NextResponse.json({ 
                error: 'Thiếu SUPABASE_SERVICE_ROLE_KEY. Vui lòng cấu hình trong .env.local để sử dụng tính năng chuyển đổi tổ chức.' 
            }, { status: 500 });
        }

        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
            user.id,
            { app_metadata: { ...user.app_metadata, org_id: orgId, role: member.role } }
        );

        if (updateError) throw updateError;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Org Switch API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi chuyển đổi tổ chức.' }, { status: 500 });
    }
}

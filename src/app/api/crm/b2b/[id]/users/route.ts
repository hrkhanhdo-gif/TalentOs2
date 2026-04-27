import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';

export const dynamic = 'force-dynamic';

// GET all users/admins for a B2B account
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const db = getSupabaseAdmin();
        const { data, error } = await db.from('crm_b2b_admins')
            .select('*')
            .eq('account_id', params.id)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return NextResponse.json(data);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

// CREATE a new sub-user for a B2B account
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const db = getSupabaseAdmin();
        const adminSupabase = db;
        const { email, fullName, role, department } = await req.json();

        if (!email || !fullName || !role) {
            return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
        }

        // Tạo User với mật khẩu ngẫu nhiên (bỏ qua InviteEmail do lỗi Supabase JS trong Next.js route handlers)
        const tempPassword = Math.random().toString(36).slice(-8) + 'X@1b';
        const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
            email: email,
            password: tempPassword,
            email_confirm: true,
            user_metadata: {
                full_name: fullName,
                role: role,
                org_id: params.id,
            }
        });

        let userId: string;

        if (authError) {
            if (authError.message.includes('already been registered')) {
                // Người dùng đã tồn tại trong auth.users (có thể do lỗi các bước tạo trước đây hoặc đã có sẵn)
                // Lấy ID của họ ra
                const { data: listUsers } = await adminSupabase.auth.admin.listUsers();
                const existingUser = listUsers.users.find(u => u.email === email);
                if (!existingUser) {
                    throw new Error(`Không tìm thấy user dù báo lỗi trùng lặp: ${authError.message}`);
                }
                userId = existingUser.id;
                
                // Cập nhật lại user_metadata cho chắc chắn
                await adminSupabase.auth.admin.updateUserById(userId, {
                    user_metadata: {
                        full_name: fullName,
                        role: role,
                        org_id: params.id,
                    }
                });
            } else {
                throw new Error(`Lỗi tạo Auth User: ${authError.message}`);
            }
        } else {
            userId = authData.user.id;
        }

        // Tự động trigger gửi email quên mật khẩu để người dùng tự đặt lại
        await adminSupabase.auth.resetPasswordForEmail(email);

        // Chèn vào crm_b2b_admins
        const { error: adminError } = await db.from('crm_b2b_admins').insert({
            account_id: params.id,
            email: email,
            full_name: fullName,
            role: role
        });

        // Đảm bảo tạo profile ở bảng profiles của ATS
        // Dùng upsert phòng trường hợp đã tồn tại do lỗi dở dang
        const { error: profileError } = await db.from('profiles').upsert({
            id: userId,
            org_id: params.id,
            email: email,
            full_name: fullName,
            username: email.split('@')[0] + Math.floor(Math.random() * 1000), // Random username
            role: role, // 'Admin', 'Recruiter', 'Manager', 'Viewer'
            department: department || null
        });

        if (adminError || profileError) {
             console.error("Lỗi đồng bộ hồ sơ:", adminError || profileError);
        }

        await db.from('crm_activity_logs').insert({
            entity_type: 'B2B',
            entity_id: params.id,
            action: 'sub_user_created',
            details: { email, role }
        });

        return NextResponse.json({ success: true, userId: userId });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

// DELETE a sub-user (requires their email to map back to auth.users if needed, 
// here we delete from crm_b2b_admins)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const db = getSupabaseAdmin();
        const adminSupabase = db;
        const url = new URL(req.url);
        const adminId = url.searchParams.get('adminId');
        const email = url.searchParams.get('email'); // need email to delete in auth.users
        
         if (!adminId || !email) {
            return NextResponse.json({ error: 'Thiếu adminId hoặc email' }, { status: 400 });
        }

        // Find the user ID in auth.users by searching or just disabling them. 
        // Supabase admin listUsers or deleteUser.
        // Cú pháp xoá bằng server sdk:
        const { data: listUsers } = await adminSupabase.auth.admin.listUsers();
        const authUser = listUsers.users.find(u => u.email === email);
        if (authUser) {
            await adminSupabase.auth.admin.deleteUser(authUser.id);
        }

        const { error } = await db.from('crm_b2b_admins')
            .delete()
            .eq('id', adminId)
            .eq('account_id', params.id);

        if (error) throw error;

        await db.from('crm_activity_logs').insert({
            entity_type: 'B2B',
            entity_id: params.id,
            action: 'sub_user_deleted',
            details: { email }
        });

        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

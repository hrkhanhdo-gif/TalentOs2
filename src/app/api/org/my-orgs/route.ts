import { NextRequest, NextResponse } from 'next/server';
import { orgApi } from '@/lib/database';
import { getUserEmail } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    try {
        const email = await getUserEmail();
        if (!email) {
            return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });
        }
        
        const orgs = await orgApi.getMyOrgs(email);
        return NextResponse.json({ success: true, orgs });
    } catch (error: any) {
        console.error('My Orgs API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi lấy danh sách tổ chức.' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { orgApi } from '@/lib/database';

export async function POST(req: NextRequest) {
    try {
        const { email, role } = await req.json();

        if (!email || !role) {
            return NextResponse.json({ error: 'Email và vai trò là bắt buộc.' }, { status: 400 });
        }

        const member = await orgApi.inviteMember(email, role);

        return NextResponse.json({ success: true, member });
    } catch (error: any) {
        console.error('Org Invite API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi mời thành viên.' }, { status: 500 });
    }
}

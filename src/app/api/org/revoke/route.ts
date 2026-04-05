import { NextRequest, NextResponse } from 'next/server';
import { orgApi } from '@/lib/database';

export async function POST(req: NextRequest) {
    try {
        const { id } = await req.json();

        if (!id) {
            return NextResponse.json({ error: 'ID thành viên là bắt buộc.' }, { status: 400 });
        }

        await orgApi.revokeMember(id);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Org Revoke API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi thu hồi quyền thành viên.' }, { status: 500 });
    }
}

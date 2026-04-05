import { NextRequest, NextResponse } from 'next/server';
import { orgApi } from '@/lib/database';

export async function POST(req: NextRequest) {
    try {
        const { name, ownerEmail } = await req.json();

        if (!name || !ownerEmail) {
            return NextResponse.json({ error: 'Tên tổ chức và email chủ sở hữu là bắt buộc.' }, { status: 400 });
        }

        const org = await orgApi.create(name, ownerEmail);

        return NextResponse.json({ success: true, org });
    } catch (error: any) {
        console.error('Org Create API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi tạo tổ chức.' }, { status: 500 });
    }
}

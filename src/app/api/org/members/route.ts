import { NextRequest, NextResponse } from 'next/server';
import { orgApi } from '@/lib/database';

export async function GET(req: NextRequest) {
    try {
        const members = await orgApi.getMembers();
        return NextResponse.json({ success: true, members });
    } catch (error: any) {
        console.error('Org Members API Error:', error);
        return NextResponse.json({ error: error.message || 'Lỗi khi lấy danh sách thành viên.' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { syncEmailToCandidate } from '@/app/actions/talentmail';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const result = await syncEmailToCandidate(body);
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}

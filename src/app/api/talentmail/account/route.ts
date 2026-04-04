import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data, error } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .limit(1)
            .single();

        if (error && error.code !== 'PGRST116') throw error;

        return NextResponse.json({ account: data || null });
    } catch (error: any) {
        console.error("Fetch Account Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

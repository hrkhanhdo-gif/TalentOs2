import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
    try {
        const { id, title, content, settings, template_id } = await req.json();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });

        const cvData = {
            candidate_id: user.id,
            title: title || 'CV chưa đặt tên',
            content,
            settings,
            template_id,
            updated_at: new Date().toISOString()
        };

        let result;
        if (id && !id.startsWith('temp-')) {
            // Update existing
            const { data, error } = await supabase
                .from('candidate_cvs')
                .update(cvData)
                .eq('id', id)
                .select()
                .single();
                
            if (error) throw error;
            result = data;
        } else {
            // Insert new
            const { data, error } = await supabase
                .from('candidate_cvs')
                .insert([cvData])
                .select()
                .single();

            if (error) throw error;
            result = data;
        }

        return NextResponse.json({ success: true, data: result });
    } catch (error: any) {
        console.error('Save CV Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

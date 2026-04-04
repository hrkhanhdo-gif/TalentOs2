import { supabaseServer } from '@/lib/supabase';
import { redirect, notFound } from 'next/navigation';

export default async function ShortLinkRedirect({ params }: { params: { code: string } }) {
    const { code } = params;

    if (!code) {
        notFound();
    }

    const { data, error } = await supabaseServer
        .from('short_links')
        .select('original_url')
        .eq('short_code', code)
        .single();

    if (error || !data) {
        console.error('Redirect error:', error);
        notFound();
    }

    // Redirect to the original URL
    redirect(data.original_url);
}

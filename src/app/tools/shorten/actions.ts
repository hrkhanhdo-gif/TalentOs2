'use server';

import { supabaseServer } from '@/lib/supabase';
import { nanoid } from 'nanoid';

// Simple random string generator if nanoid is not available or to avoid extra dependency issues
function generateShortCode(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function shortenLink(originalUrl: string, customAlias?: string) {
    if (!originalUrl) {
        return { error: 'URL không được để trống' };
    }

    try {
        const shortCode = customAlias || generateShortCode();

        const { data, error } = await supabaseServer
            .from('short_links')
            .insert([
                { 
                    original_url: originalUrl, 
                    short_code: shortCode 
                }
            ])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                return { error: 'Mã rút gọn này đã tồn tại, vui lòng chọn mã khác' };
            }
            throw error;
        }

        return { success: true, shortCode: data.short_code };
    } catch (error: any) {
        console.error('Error shortening link:', error);
        return { error: 'Đã xảy ra lỗi khi rút gọn link' };
    }
}

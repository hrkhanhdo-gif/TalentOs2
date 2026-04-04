'use server';

import { supabase } from '@/lib/supabase';
import { Candidate } from '@/lib/types';

export async function migrateCandidates(data: any[]) {
    if (!supabase) {
        throw new Error('Supabase not configured. Please check your .env.local');
    }

    try {
        // Chuẩn hóa dữ liệu từ Sheets sang Database
        const cleanData = data.map(item => ({
            name: item.name || item['Họ tên'] || 'N/A',
            email: item.email || item['Email'] || null,
            phone: item.phone || item['SĐT'] || null,
            position: item.position || item['Vị trí'] || 'Chưa xác định',
            status: item.status || item['Trạng thái'] || 'New',
            source: item.source || item['Nguồn'] || 'Import',
            created_at: new Date().toISOString()
        }));

        const { data: insertedData, error } = await supabase
            .from('candidates')
            .insert(cleanData)
            .select();

        if (error) throw error;

        return {
            success: true,
            count: insertedData.length,
            message: `Đã di chuyển thành công ${insertedData.length} ứng viên!`
        };
    } catch (error: any) {
        console.error('Migration Error:', error);
        return {
            success: false,
            message: `Lỗi di chuyển: ${error.message}`
        };
    }
}

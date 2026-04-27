'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function castCandidateVoteAction(
    candidateId: string, 
    verdict: 'Strong Hire' | 'Hire' | 'Leaning No' | 'No Hire',
    comment?: string
) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        const { data, error } = await supabase
            .from('candidate_votes')
            .upsert({
                candidate_id: candidateId,
                voter_id: user.id,
                verdict,
                comment,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'candidate_id,voter_id'
            })
            .select()
            .single();

        if (error) throw error;

        // Log to activity logs
        await supabase.from('activity_logs').insert({
            user_id: user.id,
            candidate_id: candidateId,
            action: 'VOTE_CAST',
            context: { verdict, comment_snippet: comment?.substring(0, 50) }
        });

        return { success: true, data };
    } catch (error: any) {
        console.error("Error in castCandidateVoteAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Cập nhật thông tin cá nhân cho ứng viên (B2C)
 */
export async function updateCandidateProfileAction(profileData: {
    full_name?: string;
    phone?: string;
    avatar_url?: string;
}) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Cập nhật bảng candidate_profiles
        const { error: profileError } = await supabase
            .from('candidate_profiles')
            .update({
                ...profileData,
                updated_at: new Date().toISOString()
            })
            .eq('id', user.id);

        if (profileError) throw profileError;

        // 2. Cập nhật user_metadata trong Auth cho đồng bộ (nếu có name/avatar)
        const updateData: any = {};
        if (profileData.full_name) updateData.full_name = profileData.full_name;
        if (profileData.avatar_url) updateData.avatar_url = profileData.avatar_url;

        if (Object.keys(updateData).length > 0) {
            const { error: authError } = await supabase.auth.updateUser({
                data: updateData
            });
            if (authError) console.warn("Auth metadata update failed:", authError.message);
        }

        return { success: true };
    } catch (error: any) {
        console.error("Error in updateCandidateProfileAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Láy lịch sử nạp tiền và thanh toán của ứng viên
 */
export async function getCandidateBillingAction() {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Lấy số dư hiện tại
        const { data: extra } = await supabase
            .from('crm_b2c_extra')
            .select('wallet_balance, current_package')
            .eq('candidate_id', user.id)
            .single();

        // 2. Lấy lịch sử giao dịch từ crm_payments
        const { data: payments, error: payError } = await supabase
            .from('crm_payments')
            .select('*')
            .eq('entity_id', user.id)
            .order('payment_date', { ascending: false });

        if (payError) throw payError;

        return { 
            success: true, 
            data: {
                balance: extra?.wallet_balance || 0,
                plan: extra?.current_package || 'Free',
                history: payments || []
            } 
        };
    } catch (error: any) {
        console.error("Error in getCandidateBillingAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Tải lên CV (PDF/Word) cho ứng viên B2C
 */
export async function uploadCvAction(formData: FormData) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        const file = formData.get('file') as File;
        const title = formData.get('title') as string || file.name;

        if (!file) return { success: false, message: 'Không tìm thấy file' };

        // 1. Upload file lên Storage (bucket: candidates_cv)
        const fileExt = file.name.split('.').pop()?.toLowerCase();
        const fileName = `${user.id}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('candidates_cv')
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 2. Lấy Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('candidates_cv')
            .getPublicUrl(filePath);

        // 3. Lưu vào database bảng candidate_cvs
        const { data: cvRecord, error: dbError } = await supabase
            .from('candidate_cvs')
            .insert({
                candidate_id: user.id,
                title: title,
                cv_type: 'uploaded',
                file_url: publicUrl,
                file_size: file.size,
                file_extension: fileExt,
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (dbError) {
            // Nếu lưu DB lỗi, xóa file đã upload để tránh rác
            await supabase.storage.from('candidates_cv').remove([filePath]);
            throw dbError;
        }

        return { success: true, data: cvRecord };
    } catch (error: any) {
        console.error("Error in uploadCvAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Xóa CV (Bảng DB + File Storage nếu có)
 */
export async function deleteCvAction(cvId: string) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        // 1. Lấy thông tin CV để biết đường dẫn file
        const { data: cv, error: fetchError } = await supabase
            .from('candidate_cvs')
            .select('cv_type, file_url')
            .eq('id', cvId)
            .eq('candidate_id', user.id)
            .single();

        if (fetchError || !cv) throw new Error('Không tìm thấy CV hoặc không có quyền xóa');

        // 2. Nếu là CV tải lên, xóa từ Storage
        if (cv.cv_type === 'uploaded' && cv.file_url) {
            try {
                // Trích xuất path từ URL (giả định cấu hình storage mặc định của dự án)
                // URL mẫu: .../storage/v1/object/public/candidates_cv/uploads/filename.pdf
                const pathParts = cv.file_url.split('/candidates_cv/');
                if (pathParts.length > 1) {
                    const filePath = pathParts[1];
                    await supabase.storage.from('candidates_cv').remove([filePath]);
                }
            } catch (storageErr) {
                console.error("Storage delete failed (non-blocking):", storageErr);
            }
        }

        // 3. Xóa từ Database
        const { error: deleteError } = await supabase
            .from('candidate_cvs')
            .delete()
            .eq('id', cvId)
            .eq('candidate_id', user.id);

        if (deleteError) throw deleteError;

        return { success: true };
    } catch (error: any) {
        console.error("Error in deleteCvAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Đặt hoặc bỏ chọn CV chính
 */
export async function toggleMainCvAction(cvId: string, currentStatus: boolean) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        if (!currentStatus) {
            // Trường hợp: Muốn đặt làm CV chính
            // 1. Reset tất cả các CV khác của user về false
            await supabase
                .from('candidate_cvs')
                .update({ is_main: false })
                .eq('candidate_id', user.id);

            // 2. Đặt CV này làm true
            const { error } = await supabase
                .from('candidate_cvs')
                .update({ is_main: true })
                .eq('id', cvId)
                .eq('candidate_id', user.id);
            
            if (error) throw error;
        } else {
            // Trường hợp: Muốn bỏ chọn CV chính đang có
            const { error } = await supabase
                .from('candidate_cvs')
                .update({ is_main: false })
                .eq('id', cvId)
                .eq('candidate_id', user.id);
            if (error) throw error;
        }

        return { success: true };
    } catch (error: any) {
        console.error("Error in toggleMainCvAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Bật/Tắt trạng thái công khai để chia sẻ
 */
export async function togglePublicStatusAction(cvId: string, isPublic: boolean) {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        const { error } = await supabase
            .from('candidate_cvs')
            .update({ is_public: isPublic })
            .eq('id', cvId)
            .eq('candidate_id', user.id);

        if (error) throw error;

        return { success: true };
    } catch (error: any) {
        console.error("Error in togglePublicStatusAction:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Lấy CV chính của ứng viên
 */
export async function getMainCvAction() {
    const supabase = createServerActionClient({ cookies });
    
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, message: 'Chưa đăng nhập' };

        const { data: cv, error } = await supabase
            .from('candidate_cvs')
            .select('*')
            .eq('candidate_id', user.id)
            .eq('is_main', true)
            .maybeSingle();

        if (error) throw error;
        
        return { success: true, data: cv };
    } catch (error: any) {
        console.error("Error in getMainCvAction:", error);
        return { success: false, message: error.message };
    }
}

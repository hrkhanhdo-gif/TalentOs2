import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { TALENTOS_FEATURES } from '@/lib/crm/types';
import { isOwner } from '@/lib/admin-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const supabaseClient = createRouteHandlerClient({ cookies });
    
    // 1. Kiểm tra xác thực và lấy org_id từ session
    const { data: { session } } = await supabaseClient.auth.getSession();
    
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ĐẶC QUYỀN: Nếu là SYSTEM OWNER (Founder), trả về Full Access ngay lập tức
    if (isOwner(session.user.email)) {
        console.log(`[API/ORG/FEATURES] System Owner detected: ${session.user.email}. Granting Full Access.`);
        const fullAccess: Record<string, boolean> = {};
        TALENTOS_FEATURES.forEach(f => {
            fullAccess[f.key] = true;
        });
        
        return NextResponse.json({
            service_package: 'Ultimate',
            features_enabled: fullAccess
        });
    }

    let orgId = session.user.app_metadata?.org_id || session.user.user_metadata?.org_id;
    const supabaseAdmin = getSupabaseAdmin();
    
    // NẾU KHÔNG CÓ ORG_ID TRONG METADATA -> Tra cứu dự phòng từ bảng crm_b2b_admins theo Email
    if (!orgId) {
        console.log(`[API/ORG/FEATURES] No org_id in metadata for ${session.user.email}. Trying DB fallback...`);
        const { data: adminRecord } = await supabaseAdmin
            .from('crm_b2b_admins')
            .select('account_id')
            .eq('email', session.user.email)
            .single();
        
        if (adminRecord?.account_id) {
            orgId = adminRecord.account_id;
            console.log(`[API/ORG/FEATURES] Fallback success! Email ${session.user.email} linked to org_id: ${orgId}`);
        }
    }

    console.log(`[API/ORG/FEATURES] User: ${session.user.email}, Final OrgId: ${orgId}`);

    // Nếu vẫn không có org_id (Thực sự là B2C user), trả về cấu hình mặc định
    if (!orgId) {
        console.warn(`[API/ORG/FEATURES] No orgId found for user ${session.user.email} even after DB fallback. Returning B2C defaults.`);
        return NextResponse.json({
            service_package: 'B2C',
            features_enabled: {
                'cv_builder': true,
                'ai_interview': true
            }
        });
    }

    // 2. Sử dụng Admin Client để lấy dữ liệu từ bảng crm_b2b_accounts (vì bảng này thường bị giới hạn RLS)
    const { data: b2bData, error } = await supabaseAdmin
        .from('crm_b2b_accounts')
        .select('service_package, features_enabled')
        .eq('id', orgId)
        .single();

    if (error) {
        console.error(`[API/ORG/FEATURES] Database error for org_id ${orgId}:`, error);
        
        // Nếu không tìm thấy cấu hình doanh nghiệp (Record not found)
        if (error.code === 'PGRST116') {
            return NextResponse.json({
                service_package: 'Starter',
                features_enabled: {
                    'ats': true,
                    'job_posting': true
                }
            });
        }

        return NextResponse.json({ error: 'Config fetch failed' }, { status: 500 });
    }

    // 3. Cơ chế Khóa kép (Double-Lock): Chỉ trả về TRUE nếu Package hỗ trợ
    const enforcedFeatures: Record<string, boolean> = {};
    const packageKey = b2bData.service_package;

    TALENTOS_FEATURES.forEach(feature => {
        const isSupported = feature.availableIn.includes(packageKey);
        const isEnabledInDb = !!b2bData.features_enabled?.[feature.key];
        
        // Tính năng chỉ thực sự bật nếu: Được hỗ trợ bởi gói VÀ được Admin bật
        enforcedFeatures[feature.key] = isSupported && isEnabledInDb;
    });

    console.log(`[API/ORG/FEATURES] Success for org_id: ${orgId}, package: ${packageKey}. Features enforced.`);
    
    return NextResponse.json({
        service_package: packageKey,
        features_enabled: enforcedFeatures
    });
}

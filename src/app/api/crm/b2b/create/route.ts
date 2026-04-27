import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/crm/permissions';
import { TALENTOS_FEATURES } from '@/lib/crm/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const adminSupabase = getSupabaseAdmin();
        const {
            companyName,
            accountId,
            industry,
            package: servicePackage,
            adminEmail,
            adminName,
            adminPassword
        } = await req.json();

        if (!companyName || !accountId || !servicePackage || !adminEmail || !adminPassword) {
            return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 });
        }

        // Tính toán các thông số dựa theo gói cước
        const quotaGB = servicePackage === 'Enterprise' ? 100 : servicePackage === 'Pro' ? 50 : 10;
        const aiQuota = servicePackage === 'Enterprise' ? 5000000 : servicePackage === 'Pro' ? 2000000 : 500000;
        
        let features = {};
        for (const feature of TALENTOS_FEATURES) {
            features[feature.key] = feature.availableIn.includes(servicePackage);
        }

        const subscriptionStart = new Date();
        const subscriptionEnd = new Date();
        subscriptionEnd.setFullYear(subscriptionEnd.getFullYear() + 1);

        // 1. Tạo tài khoản B2B
        const db = adminSupabase;
        const { data: b2bAccount, error: b2bError } = await db.from('crm_b2b_accounts').insert({
            company_name: companyName,
            account_id: accountId,
            industry: industry,
            service_package: servicePackage,
            subscription_start: subscriptionStart.toISOString().split('T')[0],
            subscription_end: subscriptionEnd.toISOString().split('T')[0],
            features_enabled: features,
            storage_quota_gb: quotaGB,
            ai_quota_tokens: aiQuota,
            status: 'Active'
        }).select('id').single();

        if (b2bError) throw new Error(`Lỗi tạo B2B Account: ${b2bError.message}`);

        // 2. Tạo User Account với Role CompanyAdmin và cấp phát id doanh nghiệp
        const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
            email: adminEmail,
            password: adminPassword,
            email_confirm: true,
            user_metadata: {
                full_name: adminName,
                role: 'CompanyAdmin',
                org_id: b2bAccount.id,
            }
        });

        if (authError) {
            // Rollback crm_b2b_accounts nếu lỗi
            await db.from('crm_b2b_accounts').delete().eq('id', b2bAccount.id);
            throw new Error(`Lỗi tạo Auth User: ${authError.message}`);
        }

        // 3. Update bảng crm_b2b_admins (để dễ hiển thị bên trong detail account)
        const { error: adminError } = await db.from('crm_b2b_admins').insert({
            account_id: b2bAccount.id,
            email: adminEmail,
            full_name: adminName,
            role: 'Admin'
        });

        if (adminError) {
             console.error("Lưu bảng crm_b2b_admins lỗi:", adminError.message);
        }

        // Ghi Log hoạt động
        await db.from('crm_activity_logs').insert({
            entity_type: 'B2B',
            entity_id: b2bAccount.id,
            action: 'account_created_from_crm',
            details: { createdAdminEmail: adminEmail, package: servicePackage }
        });

        // 4. Call Resend API để gửi thư chứa Mật khẩu
        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        let emailSent = false;
        if (RESEND_API_KEY) {
            try {
                const res = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${RESEND_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        from: 'TalentOS <no-reply@talentos.vn>',
                        to: adminEmail,
                        subject: 'Tài khoản Quản trị TalentOS Doanh nghiệp của bạn',
                        html: `
                        <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
                            <h2 style="color: #0b57d0;">Chào ${adminName || 'bạn'},</h2>
                            <p>Tài khoản doanh nghiệp <strong>${companyName}</strong> của bạn đã được khởi tạo thành công trên hệ thống <b>TalentOS</b>.</p>
                            <p>Gói dịch vụ hiện tại: <span style="background: #eef2ff; color: #4338ca; padding: 4px 8px; border-radius: 4px; font-weight: 600;">${servicePackage}</span></p>
                            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 24px 0;">
                                <p style="margin: 0 0 8px;"><b>Email Đăng nhập:</b> ${adminEmail}</p>
                                <p style="margin: 0;"><b>Mật khẩu mặc định:</b> <code>${adminPassword}</code></p>
                            </div>
                            <p><a href="https://talentos.vn/login" style="background: #0b57d0; color: white; text-decoration: none; padding: 10px 20px; border-radius: 6px; display: inline-block;">Đăng nhập ngay</a></p>
                            <p style="color: #64748b; font-size: 13px; mt: 20px;">Vui lòng đổi mật khẩu ở lần đăng nhập đầu tiên để bảo mật tài khoản.</p>
                        </div>
                        `
                    })
                });
                
                if (res.ok) emailSent = true;
                else console.error("Lỗi gửi Resend", await res.text());
            } catch (err) {
                 console.error("Lỗi try-catch lúc gọi Resend API:", err);
            }
        }

        return NextResponse.json({ 
            success: true, 
            accountId: b2bAccount.id,
            emailSent
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

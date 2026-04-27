-- ==========================================================
-- SUPABASE TRIGGER: Tự động tạo B2C Profile khi User đăng ký
-- Cấu trúc candidate_profiles thực tế:
--   id (uuid), email (text), full_name (text), phone (text), created_at
-- ==========================================================


-- BƯỚC 1: Tạo bảng crm_b2c_extra nếu chưa có
CREATE TABLE IF NOT EXISTS crm_b2c_extra (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID UNIQUE REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Banned')),
    current_package TEXT DEFAULT 'Free' CHECK (current_package IN ('Free', 'Pro')),
    package_expires TIMESTAMPTZ,
    wallet_balance NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- BƯỚC 2: Tạo hàm trigger tự động chạy khi có user mới
CREATE OR REPLACE FUNCTION public.handle_new_b2c_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role TEXT;
BEGIN
    user_role := NEW.raw_user_meta_data->>'role';

    -- Chỉ xử lý B2C (role = 'candidate' hoặc không có role)
    -- Bỏ qua B2B Admin
    IF user_role NOT IN ('CompanyAdmin', 'recruiter', 'employer', 'ADMIN_CRM') 
       OR user_role IS NULL THEN

        -- Tạo candidate_profiles (chỉ dùng cột đang có)
        INSERT INTO public.candidate_profiles (id, full_name, email, created_at)
        VALUES (
            NEW.id,
            NEW.raw_user_meta_data->>'full_name',
            NEW.email,
            NOW()
        )
        ON CONFLICT (id) DO NOTHING;

        -- Tạo crm_b2c_extra (gói Free mặc định)
        INSERT INTO public.crm_b2c_extra (candidate_id, status, current_package, wallet_balance, created_at, updated_at)
        VALUES (NEW.id, 'Active', 'Free', 0, NOW(), NOW())
        ON CONFLICT (candidate_id) DO NOTHING;

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- BƯỚC 3: Gắn trigger vào auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_b2c_user();


-- BƯỚC 4: Backfill - đồng bộ user B2C HIỆN TẠI chưa có profile
INSERT INTO public.candidate_profiles (id, full_name, email, created_at)
SELECT 
    u.id,
    u.raw_user_meta_data->>'full_name',
    u.email,
    u.created_at
FROM auth.users u
WHERE 
    (u.raw_user_meta_data->>'role' NOT IN ('CompanyAdmin', 'recruiter', 'employer', 'ADMIN_CRM')
     OR u.raw_user_meta_data->>'role' IS NULL)
    AND NOT EXISTS (
        SELECT 1 FROM public.candidate_profiles p WHERE p.id = u.id
    )
ON CONFLICT (id) DO NOTHING;


-- BƯỚC 5: Backfill crm_b2c_extra cho profile đã có nhưng chưa có extra
INSERT INTO public.crm_b2c_extra (candidate_id, status, current_package, wallet_balance, created_at, updated_at)
SELECT 
    p.id,
    'Active',
    'Free',
    0,
    p.created_at,
    NOW()
FROM public.candidate_profiles p
WHERE NOT EXISTS (
    SELECT 1 FROM public.crm_b2c_extra e WHERE e.candidate_id = p.id
)
ON CONFLICT (candidate_id) DO NOTHING;


-- BƯỚC 6: Kiểm tra kết quả cuối cùng
SELECT 
    p.id,
    p.full_name,
    p.email,
    p.phone,
    e.current_package,
    e.status,
    e.wallet_balance,
    p.created_at
FROM candidate_profiles p
LEFT JOIN crm_b2c_extra e ON e.candidate_id = p.id
ORDER BY p.created_at DESC;

-- 1. Bảng lưu trữ Thông tin Công ty (Company Information)
CREATE TABLE IF NOT EXISTS company_info (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    tax_code TEXT,
    email TEXT,
    phone TEXT,
    working_hours TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Bảng phụ: Điạ chỉ công ty
CREATE TABLE IF NOT EXISTS company_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES company_info(id) ON DELETE CASCADE,
    address TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Bảng phụ: Người ký hợp đồng
CREATE TABLE IF NOT EXISTS company_signers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES company_info(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    position TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Bảng lưu trữ Cấu hình Chung (System Settings, Rejection Reasons, etc.)
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT NOT NULL,           -- 'REJECTION_COMPANY', 'REJECTION_CANDIDATE', etc.
    key TEXT NOT NULL,            -- e.g., 'Không phù hợp văn hóa'
    value JSONB,                  -- Lưu thêm thông tin phụ nếu cần
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    UNIQUE(type, key)
);

-- Data Seeding cơ bản cho Company
INSERT INTO company_info (name, tax_code, email, phone, working_hours) 
VALUES ('Công ty TNHH DTK RECRUIT', '0101234567', 'hr@dtk.com', '024 1234 5678', 'Thứ 2 - Thứ 6: 08:30 - 17:30')
ON CONFLICT DO NOTHING;

-- Data Seeding cho Rejection Reasons (Từ chối)
INSERT INTO system_settings (type, key) VALUES 
('REJECTION_COMPANY', 'Không đạt yêu cầu chuyên môn'),
('REJECTION_COMPANY', 'Không phù hợp văn hóa'),
('REJECTION_COMPANY', 'Overqualified (Vượt quá yêu cầu)'),
('REJECTION_COMPANY', 'Thiếu kinh nghiệm thực tế'),
('REJECTION_CANDIDATE', 'Lương thưởng không phù hợp'),
('REJECTION_CANDIDATE', 'Địa điểm làm việc xa'),
('REJECTION_CANDIDATE', 'Đã nhận offer công ty khác'),
-- Data Seeding cho Các danh mục khác (Dropdowns Mặc định)
('DEPARTMENT', 'IT - Công nghệ Thông tin'),
('DEPARTMENT', 'Marketing'),
('DEPARTMENT', 'Sales'),
('DEPARTMENT', 'HR - Nhân sự'),
('POSITION', 'Frontend Developer'),
('POSITION', 'Backend Developer'),
('POSITION', 'Nhân viên Kinh doanh'),
('POSITION', 'Chuyên viên Tuyển dụng'),
('SOURCE', 'Facebook'),
('SOURCE', 'LinkedIn'),
('SOURCE', 'Website Tuyển dụng (TopCV, VietnamWorks)'),
('SOURCE', 'Nguồn giới thiệu nội bộ (Referral)')
ON CONFLICT DO NOTHING;

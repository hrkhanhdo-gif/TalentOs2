-- ==========================================
-- UPDATE SQL SCHEMA FOR TICKETS (EXTENDED FIELDS)
-- ==========================================

DO $$
BEGIN
    -- 1. Bổ sung các trường thông tin cơ bản
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'level') THEN
        ALTER TABLE public.tickets ADD COLUMN level TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'work_type') THEN
        ALTER TABLE public.tickets ADD COLUMN work_type TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'office') THEN
        ALTER TABLE public.tickets ADD COLUMN office TEXT;
    END IF;

    -- 2. Yêu cầu sơ bộ ứng viên
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'gender') THEN
        ALTER TABLE public.tickets ADD COLUMN gender TEXT DEFAULT 'Không yêu cầu';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'age') THEN
        ALTER TABLE public.tickets ADD COLUMN age TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'education') THEN
        ALTER TABLE public.tickets ADD COLUMN education TEXT DEFAULT 'Không yêu cầu';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'major') THEN
        ALTER TABLE public.tickets ADD COLUMN major TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'experience') THEN
        ALTER TABLE public.tickets ADD COLUMN experience TEXT;
    END IF;

    -- 3. Quản lý & Thời gian
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'manager_id') THEN
        ALTER TABLE public.tickets ADD COLUMN manager_id UUID REFERENCES public.profiles(id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'recruiter_id') THEN
        ALTER TABLE public.tickets ADD COLUMN recruiter_id UUID; -- Có thể là profile hoặc recruiter bên ngoài
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'date_needed') THEN
        ALTER TABLE public.tickets ADD COLUMN date_needed DATE;
    END IF;

    -- 4. Chi tiết JD mở rộng (Phục vụ TopCV Style)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'jd_title') THEN
        ALTER TABLE public.tickets ADD COLUMN jd_title TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'jd_description') THEN
        ALTER TABLE public.tickets ADD COLUMN jd_description TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'jd_benefits') THEN
        ALTER TABLE public.tickets ADD COLUMN jd_benefits TEXT;
    END IF;

END $$;

COMMENT ON COLUMN public.tickets.level IS 'Cấp bậc yêu cầu (VD: Nhân viên, Tech Lead)';
COMMENT ON COLUMN public.tickets.work_type IS 'Hình thức làm việc (VD: Toàn thời gian, Freelance)';
COMMENT ON COLUMN public.tickets.office IS 'Văn phòng / Địa điểm làm việc';
COMMENT ON COLUMN public.tickets.jd_title IS 'Tiêu đề tin tuyển dụng hiển thị cho ứng viên';
COMMENT ON COLUMN public.tickets.jd_description IS 'Mô tả công việc chi tiết';
COMMENT ON COLUMN public.tickets.jd_benefits IS 'Quyền lợi ứng viên';

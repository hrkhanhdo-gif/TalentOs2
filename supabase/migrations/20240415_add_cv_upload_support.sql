-- Cập nhật bảng candidate_cvs để hỗ trợ CV tải lên
ALTER TABLE candidate_cvs 
ADD COLUMN IF NOT EXISTS cv_type TEXT DEFAULT 'created' CHECK (cv_type IN ('created', 'uploaded')),
ADD COLUMN IF NOT EXISTS file_url TEXT,
ADD COLUMN IF NOT EXISTS file_size NUMERIC,
ADD COLUMN IF NOT EXISTS file_extension TEXT;

-- Tạo index để tìm kiếm nhanh theo loại CV
CREATE INDEX IF NOT EXISTS idx_candidate_cvs_type ON candidate_cvs(cv_type);
CREATE INDEX IF NOT EXISTS idx_candidate_cvs_candidate_id ON candidate_cvs(candidate_id);

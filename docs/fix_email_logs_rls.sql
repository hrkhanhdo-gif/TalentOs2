-- SỬA LỖI RLS CHO BẢNG EMAIL_LOGS (RUN IN SUPABASE SQL EDITOR)

-- 1. Cho phép User có thể INSERT log email của chính mình
CREATE POLICY "Users can insert their own email logs" 
ON email_logs 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = sent_by);

-- 2. Cho phép User xem log email của mình
CREATE POLICY "Users can view their own email logs" 
ON email_logs 
FOR SELECT 
TO authenticated 
USING (auth.uid() = sent_by);

-- 3. (Tùy chọn) Nếu vẫn lỗi, có thể tạm thời tắt RLS cho bảng này (Không khuyến khích nhưng hiệu quả ngay lập tức)
-- ALTER TABLE email_logs DISABLE ROW LEVEL SECURITY;

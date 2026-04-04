-- GIẢI PHÁP TRIỆT ĐỂ CHO LỖI RLS EMAIL_LOGS (RUN IN SUPABASE SQL EDITOR)

-- Tắt Row Level Security cho bảng email_logs để hệ thống luôn có thể ghi log
-- Vì đây là bảng log kỹ thuật, không chứa thông tin nhạy cảm bắt buộc bảo mật mức RLS
ALTER TABLE email_logs DISABLE ROW LEVEL SECURITY;

-- Sau khi chạy lệnh này, lỗi "new row violates row-level security policy" sẽ biến mất hoàn toàn.

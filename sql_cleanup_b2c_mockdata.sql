-- ==========================================================
-- SCRIPT KIỂM TRA DỮ LIỆU ẢO B2C (TalentOS ats-v8)
-- Phiên bản an toàn: chỉ query bảng ĐÃ TỒN TẠI trong DB
-- Chạy từng câu lệnh một để xem kết quả.
-- ==========================================================


-- ============================================================
-- BƯỚC 0: KIỂM TRA bảng nào đang tồn tại trong database
-- Chạy câu này ĐẦU TIÊN để biết bảng nào có thể query được
-- ============================================================

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;


-- ============================================================
-- BƯỚC 1: KIỂM TRA bảng candidates (B2B + B2C chung)
-- Chỉ chạy nếu bảng 'candidates' xuất hiện ở Bước 0
-- ============================================================

SELECT id, name, email, status, created_at
FROM candidates
ORDER BY created_at DESC
LIMIT 50;

-- Tìm email bị trùng (Data Bleeding)
SELECT email, COUNT(*) as so_luong
FROM candidates
WHERE email IS NOT NULL AND email != ''
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY so_luong DESC;


-- ============================================================
-- BƯỚC 2: KIỂM TRA bảng candidate_profiles (B2C riêng)
-- Chỉ chạy nếu 'candidate_profiles' xuất hiện ở Bước 0
-- ============================================================

SELECT id, full_name, email, created_at
FROM candidate_profiles
ORDER BY created_at DESC
LIMIT 50;


-- ============================================================
-- BƯỚC 3: KIỂM TRA bảng crm_b2c_extra
-- Chỉ chạy nếu 'crm_b2c_extra' xuất hiện ở Bước 0
-- ============================================================

SELECT e.id, e.candidate_id, p.full_name, p.email, e.current_package, e.status, e.created_at
FROM crm_b2c_extra e
LEFT JOIN candidate_profiles p ON p.id = e.candidate_id
ORDER BY e.created_at DESC;


-- ============================================================
-- BƯỚC 4: TÌM dữ liệu ảo trong candidates
-- Email kiểu @test, @demo, hoặc tên Mock/Demo
-- ============================================================

SELECT id, name, email, created_at
FROM candidates
WHERE 
    email ILIKE '%@example.com'
    OR email ILIKE '%@test.com'
    OR email ILIKE '%@demo.com'
    OR name ILIKE '%test%'
    OR name ILIKE '%demo%'
    OR name ILIKE '%mock%'
ORDER BY created_at DESC;


-- ============================================================
-- BƯỚC 5: XÓA dữ liệu ảo (chỉ chạy sau khi xác nhận ID)
-- Thay '<ID1>', '<ID2>' bằng ID thực từ kết quả Bước 4
-- ============================================================

-- Bỏ comment (#) từng dòng khi muốn xóa:

-- Xóa bảng phụ trước (tránh lỗi Foreign Key):
-- DELETE FROM interviews      WHERE candidate_id IN ('<ID1>', '<ID2>');
-- DELETE FROM evaluations     WHERE candidate_id IN ('<ID1>', '<ID2>');
-- DELETE FROM email_logs      WHERE candidate_id IN ('<ID1>', '<ID2>');
-- DELETE FROM activity_logs   WHERE candidate_id IN ('<ID1>', '<ID2>');
-- DELETE FROM test_attempts   WHERE candidate_id IN ('<ID1>', '<ID2>');

-- Xóa bảng chính:
-- DELETE FROM candidates WHERE id IN ('<ID1>', '<ID2>');


-- ============================================================
-- BƯỚC 6: XÓA dữ liệu ảo trong B2C profiles
-- Thay '<ID1>', '<ID2>' bằng ID từ kết quả Bước 2/3
-- ============================================================

-- DELETE FROM crm_b2c_extra    WHERE candidate_id IN ('<ID1>', '<ID2>');
-- DELETE FROM candidate_profiles WHERE id IN ('<ID1>', '<ID2>');

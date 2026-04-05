-- 20240408_trial_cron.sql
-- Hủy gia hạn gói trial khi hết hạn bằng pg_cron (nếu môi trường Supabase hỗ trợ)

-- Hàm kiểm tra và giáng cấp các gói trial đã hết hạn
CREATE OR REPLACE FUNCTION expire_trials()
RETURNS void AS $$
BEGIN
  UPDATE subscriptions
  SET 
    plan_id = 'free', 
    is_trial = false
  WHERE 
    is_trial = true 
    AND trial_ends_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bạn có thể gọi thủ công function này hoặc cấu hình qua pg_cron trong Supabase dashboard:
-- SELECT cron.schedule('expire_trials_job', '0 0 * * *', 'SELECT expire_trials()');

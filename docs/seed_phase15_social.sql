-- Seed Data for Phase 15: TalentSocial & TalentChat

-- 1. Insert Conversations
INSERT INTO social_conversations (id, source, customer_name, customer_avatar, last_message, last_message_at)
VALUES 
(uuid_generate_v4(), 'Career', 'Nguyễn Văn Nam', 'https://i.pravatar.cc/150?u=nam', 'Cho mình hỏi vị trí Senior ReactJS còn tuyển không ạ?', NOW() - INTERVAL '10 minutes'),
(uuid_generate_v4(), 'Facebook', 'Trần Thị Mai', 'https://i.pravatar.cc/150?u=mai', 'Mình đã gửi CV qua mail, nhờ HR check giúp nhé!', NOW() - INTERVAL '2 hours'),
(uuid_generate_v4(), 'Zalo', 'Lê Minh Hoàng', 'https://i.pravatar.cc/150?u=hoang', 'Cảm ơn HR, mình sẽ tham gia phỏng vấn đúng giờ.', NOW() - INTERVAL '1 day');

-- 2. Insert Messages for the first conversation
DO $$
DECLARE
    convo_id UUID;
BEGIN
    SELECT id INTO convo_id FROM social_conversations WHERE customer_name = 'Nguyễn Văn Nam' LIMIT 1;
    
    INSERT INTO social_messages (conversation_id, sender_role, sender_name, content, created_at)
    VALUES 
    (convo_id, 'Candidate', 'Nguyễn Văn Nam', 'Chào TalentOS, mình thấy tin tuyển dụng trên LinkedIn.', NOW() - INTERVAL '15 minutes'),
    (convo_id, 'Candidate', 'Nguyễn Văn Nam', 'Cho mình hỏi vị trí Senior ReactJS còn tuyển không ạ?', NOW() - INTERVAL '10 minutes');
END $$;

-- 3. Insert Social Posts
INSERT INTO social_posts (content, platforms, status, created_at)
VALUES 
('🚀 Chúng tôi đang tìm kiếm đồng đội mới! Gia nhập TalentOS để cùng kiến tạo tương lai nhân sự số. #Hiring #TalentOS', '["Facebook", "LinkedIn"]'::jsonb, 'Published', NOW() - INTERVAL '1 day'),
('✨ [JD] Senior Backend Engineer (Node.js/Go) - Up to $3500. Remote linh hoạt. Apply ngay!', '["LinkedIn"]'::jsonb, 'Draft', NOW() - INTERVAL '2 hours');

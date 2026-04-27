'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'vi' | 'en';

interface AppContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
    vi: {
        // Sidebar & Navigation
        'dashboard': 'Bảng điều khiển',
        'analytics': 'Phân tích',
        'recruitment_mgmt': 'Tuyển dụng',
        'scorecards': 'Phiếu đánh giá',
        'test_center': 'Đề thi và Đánh giá',
        'candidates': 'Ứng viên',
        'lookup': 'Tra cứu',
        'sourcing_tool': 'Công cụ Sourcing',
        'talent_social': 'Mạng xã hội',
        'talent_social_desc': 'Quản lý bài đăng & Phản hồi ứng viên',
        'talentmail': 'Talentmail',
        'ai_assistant': 'Trợ lý AI',
        'calendar': 'Lịch làm việc',
        'career_site': 'Trang tuyển dụng',
        'integration_hub': 'Trung tâm kết nối',
        'migration': 'Đồng bộ',
        'system_settings': 'Cài đặt hệ thống',
        'support': 'HỖ TRỢ',
        'user_guide': 'Hướng dẫn',
        'logout': 'Đăng xuất',
        
        // Settings & Layout
        'settings': 'Cài đặt',
        'personal': 'Cá nhân',
        'system': 'Hệ thống',
        'recruitment': 'Tuyển dụng',
        'workspace': 'Không gian làm việc',
        'general': 'Cài đặt chung',
        'appearance': 'Giao diện',
        'language': 'Ngôn ngữ',
        'security': 'Bảo mật',
        'notifications': 'Thông báo',
        'billing_payment': 'Thanh toán',
        'my_profile': 'Hồ sơ của tôi',
        'dark_mode': 'Chế độ tối',
        'light_mode': 'Chế độ sáng',
        'primary_color': 'Màu sắc chủ đạo',
        'personalize_workspace': 'Cá nhân hóa không gian làm việc của bạn.',
        'save_changes': 'Lưu thay đổi',
        'verified': 'Đã xác minh',
        'admin': 'Quản trị viên',
        'feature_upgrading': 'Tính năng đang nâng cấp',
        'user_mgmt': 'Quản lý người dùng',
        'internal_news': 'Tin tức nội bộ',
        'recruitment_process': 'Quy trình tuyển dụng',
        
        // Dashboard
        'welcome_back': 'Chào mừng quay trở lại',
        'overview_desc': 'Dưới đây là tổng quan về hoạt động tuyển dụng hôm nay.',
        'total_candidates': 'Tổng ứng viên',
        'new_candidates': 'Ứng viên mới',
        'active_projects': 'Dự án đang chạy',
        'offer_rate': 'Tỷ lệ Offer',
        'latest_candidates': 'Ứng viên mới nhất',
        'real_time': 'Thực tế',
        'view_all': 'Xem tất cả',
        'no_candidates': 'Chưa có ứng viên mới.',
        'focus_projects': 'Dự án trọng tâm',
        'active': 'Đang hoạt động',
        'running': 'Đang chạy',
        'no_projects': 'Chưa có dự án nào.',
        
        // Social Module
        'campaigns': 'Chiến dịch',
        'inbox': 'Hộp thư',
        'total_posts': 'Tổng bài đăng',
        'published': 'Đã đăng tải',
        'scheduled': 'Lịch trình',
        'reach': 'Tiếp cận',
        'next': 'Tiếp theo',
        'engagement_rate': 'Tỷ lệ tương tác',
        'create_new_post': 'Tạo bài đăng mới',
        'all_posts': 'Tất cả bài viết',
        'search_posts': 'Tìm kiếm bài đăng...',
        'loading_data': 'Đang tải dữ liệu...',
        'no_posts_title': 'Chưa có bài đăng nào',
        'no_posts_desc': 'Vui lòng tạo bài viết đầu tiên để tuyển dụng ứng viên.',
        'published_status': 'Đã đăng',
        'scheduled_status': 'Lịch trình',
        'draft_status': 'Bản nháp',
        'edit': 'Chỉnh sửa',
        'search_conversations': 'Tìm hội thoại...',
        'all': 'Tất cả',
        'talent_chat_title': 'Hộp thư Talent Chat',
        'select_convo_desc': 'Chọn hội thoại để bắt đầu hỗ trợ ứng viên',
        'status_active': 'Đang hoạt động',
        'done_candidate': 'Chốt hồ sơ Ứng viên',
        'view_profile': 'Xem trang cá nhân',
        
        // Kanban & Candidates
        'applied': 'Ứng tuyển',
        'screening': 'Sơ vấn',
        'interview': 'Phỏng vấn',
        'offer': 'Offer',
        'hired': 'Đã nhận việc',
        'not_updated': 'Chưa cập nhật',
        'other_source': 'Nguồn khác',
        'drag_drop_here': 'Kéo thả hồ sơ vào đây',
        'confirm_email_suggest': 'Đã chuyển {name} sang {stage}. Anh có muốn xem mẫu Email không?',
        'ID:': 'Mã:',
        'Contacted': 'Đã liên lạc',
        'full_name': 'Họ và tên',
        'search_placeholder': 'Tìm kiếm...',
        'search_placeholder_short': 'Tìm kiếm...',
        
        // Test Center
        'test_center_subtitle': 'Quản lý kho đề thi và ngân hàng câu hỏi.',
        'total_questions': 'Tổng câu hỏi',
        'test_templates': 'Đề thi mẫu',
        'completed_tests': 'Lượt thi hoàn thành',
        'average_score': 'Điểm trung bình',
        'templates_list': 'Danh sách đề thi',
        'questions_bank': 'Ngân hàng câu hỏi',
        'search_templates_placeholder': 'Tìm kiếm đề thi...',
        'search_questions_placeholder': 'Tìm câu hỏi...',
        'create_template': 'Tạo đề thi',
        'create_question': 'Tạo câu hỏi',
        'question_content': 'Nội dung',
        'type': 'Loại',
        'category': 'Danh mục',
        'difficulty': 'Mức độ',
        'easy': 'Dễ',
        'medium': 'Trung bình',
        'hard': 'Khó',
        'details_edit': 'Chi tiết',
        'syncing': 'Đang đồng bộ...',
        
        // Database & Maintenance
        'db_maintenance': 'Bảo trì & Sao lưu',
        'db_maintenance_desc': 'Quản lý lưu trữ và dọn dẹp hệ thống.',
        'backup_system': 'Xuất Backup Hệ Thống',
        'backup_desc': 'Tải xuống dữ liệu dưới dạng mã hóa.',
        'danger_zone': 'Vùng Nguy Hiểm',
        'clear_space': 'Dọn dẹp Không gian Server',
        'confirm_delete': 'Bạn có chắc chắn muốn xóa không?',
        'profile_saved': 'Lưu thành công!',
        'error_occurred': 'Có lỗi xảy ra',
        'confirm': 'Xác nhận',
        'cancel': 'Hủy bỏ',
        'signer': 'Người ký / Đại diện',
        'add_signer': 'Thêm người ký',
        'company_name': 'Tên công ty',
        'company_name_placeholder': 'Tên chính thức trên đăng ký kinh doanh',
        'tax_code': 'Mã số thuế',
        'phone': 'Số điện thoại',
        'working_hours': 'Thời gian làm việc',
        'addresses_list': 'Danh sách địa chỉ',
        'add_new_address': 'Thêm địa chỉ',
        
        // AI Chatbot
        'ai_online': 'Đang trực tuyến',
        'ai_tooltip': 'Trợ lý AI TalentOS',
        'ai_placeholder': 'Nhập câu hỏi tại đây...',
        'ai_file_placeholder': 'Hỏi về file này...',
        'ai_online_status': 'Đang hoạt động',
        'ai_welcome': 'Chào Admin! Em là trợ lý AI TalentOS. Em có thể giúp gì cho anh hôm nay? ✨',
        'ai_error_connection': 'Xin lỗi, em đang gặp chút vấn đề kết nối. Anh thử lại sau nhé!',
        'ai_upload_success': 'Tải file thành công!',
        'ai_upload_error': 'Tải file thất bại',
        'ai_ask_file': 'Anh muốn em làm gì với file này ạ?',
        'ai_ask_analyze': 'Anh muốn em phân tích nội dung file này không?',
        'create_ticket_ai': 'Tạo Ticket',
        'find_linkedin_ai': 'Tìm LinkedIn',
        'write_jd_ai': 'Viết JD',
        'send_email_ai': 'Gửi Email',
        
        // Notifications
        'notifications_title': 'Thông báo',
        'notifications_new': 'mới',
        'no_notifications': 'Không có thông báo mới',
        'view_all_notifications': 'Xem tất cả thông báo',
    },
    en: {
        'dashboard': 'Dashboard',
        'analytics': 'Analytics',
        'recruitment_mgmt': 'Recruiting',
        'scorecards': 'Scorecards',
        'test_center': 'Tests & Evaluations',
        'candidates': 'Candidates',
        'lookup': 'Lookup',
        'sourcing_tool': 'Sourcing Tool',
        'talent_social': 'Social',
        'talent_social_desc': 'Post Management & Candidate Feedback',
        'talentmail': 'Talentmail',
        'ai_assistant': 'AI Assistant',
        'calendar': 'Calendar',
        'career_site': 'Career Site',
        'integration_hub': 'Integration Hub',
        'migration': 'Migration',
        'system_settings': 'System Settings',
        'support': 'SUPPORT',
        'user_guide': 'User Guide',
        'logout': 'Logout',
        'settings': 'Settings',
        'personal': 'Personal',
        'system': 'System',
        'recruitment': 'Recruiting',
        'workspace': 'Workspace',
        'general': 'General Settings',
        'appearance': 'Appearance',
        'language': 'Language',
        'security': 'Security',
        'notifications': 'Notifications',
        'billing_payment': 'Billing',
        'my_profile': 'My Profile',
        'dark_mode': 'Dark Mode',
        'light_mode': 'Light Mode',
        'primary_color': 'Primary Color',
        'personalize_workspace': 'Personalize your workspace.',
        'save_changes': 'Save Changes',
        'verified': 'Verified',
        'admin': 'Admin',
        'feature_upgrading': 'Upgrading feature',
        'user_mgmt': 'User Management',
        'internal_news': 'Internal News',
        'recruitment_process': 'Recruitment Process',
        'welcome_back': 'Welcome back',
        'overview_desc': 'Here is an overview of today\'s activities.',
        'total_candidates': 'Total Candidates',
        'new_candidates': 'New Candidates',
        'active_projects': 'Active Projects',
        'offer_rate': 'Offer Rate',
        'latest_candidates': 'Latest Candidates',
        'real_time': 'Real-time',
        'view_all': 'View All',
        'no_candidates': 'No new candidates.',
        'focus_projects': 'Focus Projects',
        'active': 'Active',
        'running': 'Running',
        'no_projects': 'No projects found.',
        'campaigns': 'Campaigns',
        'inbox': 'Inbox',
        'total_posts': 'Total Posts',
        'published': 'Published',
        'scheduled': 'Scheduled',
        'reach': 'Reach',
        'next': 'Next',
        'engagement_rate': 'Eng. Rate',
        'create_new_post': 'New Post',
        'all_posts': 'All Posts',
        'search_posts': 'Search posts...',
        'loading_data': 'Loading data...',
        'no_posts_title': 'No posts found',
        'no_posts_desc': 'Create your first post to attract candidates.',
        'published_status': 'Published',
        'scheduled_status': 'Scheduled',
        'draft_status': 'Draft',
        'edit': 'Edit',
        'search_conversations': 'Search chats...',
        'all': 'All',
        'talent_chat_title': 'Talent Chat',
        'select_convo_desc': 'Select a chat to start supporting candidates',
        'status_active': 'Active',
        'done_candidate': 'Complete Profile',
        'view_profile': 'View Profile',
        'applied': 'Applied',
        'screening': 'Screening',
        'interview': 'Interview',
        'offer': 'Offer',
        'hired': 'Hired',
        'not_updated': 'Not updated',
        'other_source': 'Other source',
        'drag_drop_here': 'Drag & drop here',
        'confirm_email_suggest': 'Moved {name} to {stage}. View email templates?',
        'ID:': 'ID:',
        'Contacted': 'Contacted',
        'full_name': 'Full Name',
        'search_placeholder': 'Search something...',
        'search_placeholder_short': 'Search...',
        'test_center_subtitle': 'Manage templates and question bank.',
        'total_questions': 'Total Questions',
        'test_templates': 'Templates',
        'completed_tests': 'Tests Done',
        'average_score': 'Avg. Score',
        'templates_list': 'Templates List',
        'questions_bank': 'Question Bank',
        'search_templates_placeholder': 'Search templates...',
        'search_questions_placeholder': 'Search questions...',
        'create_template': 'Create Template',
        'create_question': 'Create Question',
        'question_content': 'Content',
        'type': 'Type',
        'category': 'Category',
        'difficulty': 'Difficulty',
        'easy': 'Easy',
        'medium': 'Medium',
        'hard': 'Hard',
        'details_edit': 'Details',
        'db_maintenance': 'Maintenance',
        'db_maintenance_desc': 'Storage and system cleanup.',
        'backup_system': 'System Backup',
        'backup_desc': 'Download encrypted data.',
        'danger_zone': 'Danger Zone',
        'clear_space': 'Clear Server',
        'confirm_delete': 'Are you sure you want to delete?',
        'profile_saved': 'Saved!',
        'error_occurred': 'Error occurred',
        'confirm': 'Confirm',
        'cancel': 'Cancel',
        'signer': 'Signer',
        'add_signer': 'Add Signer',
        'company_name': 'Company Name',
        'company_name_placeholder': 'Official Company Name',
        'tax_code': 'Tax Code',
        'phone': 'Phone',
        'working_hours': 'Working Hours',
        'addresses_list': 'Addresses',
        'add_new_address': 'Add Address',
        'ai_online': 'Online',
        'ai_tooltip': 'TalentOS AI Assistant',
        'ai_placeholder': 'Type your question...',
        'ai_file_placeholder': 'Ask about this file...',
        'ai_online_status': 'Active',
        'ai_welcome': 'Hi Admin! I\'m TalentOS AI. How can I help you today? ✨',
        'ai_error_connection': 'Sorry, connection error. Please try again later!',
        'ai_upload_success': 'Uploaded successfully!',
        'ai_upload_error': 'Upload failed',
        'ai_ask_file': 'What should I do with this file?',
        'ai_ask_analyze': 'Should I analyze this file?',
        'create_ticket_ai': 'Create Ticket',
        'find_linkedin_ai': 'Find LinkedIn',
        'write_jd_ai': 'Write JD',
        'send_email_ai': 'Send Email',
        'notifications_title': 'Notifications',
        'notifications_new': 'new',
        'no_notifications': 'No notifications',
        'view_all_notifications': 'View all',
    }
};

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>('vi');

    useEffect(() => {
        const savedLang = localStorage.getItem('language') as Language;
        if (savedLang) setLanguageState(savedLang);

        // Force Light Mode and Blue Theme on every mount/load
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme-color', 'blue');
        
        // Remove legacy items
        localStorage.removeItem('theme');
        localStorage.removeItem('themeColor');
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('lang', language);
        localStorage.setItem('language', language);
    }, [language]);

    const setLanguage = (lang: Language) => setLanguageState(lang);

    const t = (key: string) => {
        return translations[language][key] || key;
    };

    return (
        <AppContext.Provider value={{ 
            language, setLanguage, t 
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}

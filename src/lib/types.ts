export type UserRole = 'Admin' | 'Recruiter' | 'Manager' | 'Viewer';
export type ProjectStatus = 'Active' | 'Closed' | 'On Hold';
export type TicketStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Profile {
    id: string;
    username: string;
    full_name: string | null;
    role: UserRole;
    department: string | null;
    position: string | null; // Chức vụ (V8+: Thêm mới)
    email: string;
    created_at: string;
    updated_at: string;
}

export interface Source {
    id: string;
    name: string;
    created_at: string;
}

export interface PipelineStage {
    id: string;
    project_id: string;
    name: string;
    stage_order: number;
    color_code: string | null;
    created_at: string;
}

export interface Project {
    id: string;
    name: string;
    manager_id: string | null;
    quota: number;
    start_date: string | null;
    end_date: string | null;
    status: ProjectStatus;
    code: string | null;    // Mã dự án (V8+)
    budget: number | null;  // Ngân sách (V8+)
    created_at: string;
    created_by: string | null;
}

export interface Candidate {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    birth_year: number | null;
    experience: string | null;
    school: string | null;
    major: string | null;
    position: string | null; // Vị trí ứng tuyển
    department: string | null;
    status: string | null;   // Trạng thái Kanban
    source: string | null;   // Nguồn ứng viên tóm tắt
    salary_expectation: string | null;
    gender: string | null;          // NEW: Giới tính
    education_level: string | null; // NEW: Trình độ học vấn
    contact_status: string | null;  // NEW: Tình trạng liên hệ
    cv_url: string | null;
    cv_filename: string | null;
    cv_size: number | null;
    source_id: string | null;
    recruiter: string | null;
    ai_ranking_score: number | null;
    ai_summary: string | null;
    ai_strength: string | null;
    ai_weakness: string | null;
    resume_text: string | null;
    is_talent_pool?: boolean;
    application_token?: string; // Phase 14
    created_by: string | null; // NEW: ID/Name người tạo
    created_at: string;
    updated_at: string;
}


export interface ActivityLog {
    id: string;
    user_id: string | null;
    candidate_id: string | null;
    application_id: string | null;
    action: string;
    context: Record<string, any>;
    created_at: string;
    updated_at: string;
}
export interface Ticket {
    id: string;
    position: string;
    department: string;
    quantity: number;
    deadline: string | null;
    requirements: string | null;
    status: TicketStatus;
    
    // Phase 14+: Extended Fields
    is_public?: boolean;
    salary_range?: string;
    project_id?: string | null;
    level?: string;
    work_type?: string;
    office?: string;
    
    // Candidate Requirements
    gender?: string;
    age?: string;
    education?: string;
    major?: string;
    experience?: string;
    
    // Management
    manager_id?: string | null;
    recruiter_id?: string | null;
    date_needed?: string | null;
    
    // Detailed JD
    jd_title?: string;
    jd_description?: string;
    jd_benefits?: string;

    created_by: string | null;
    created_at: string;
}

export interface Interview {
    id: string;
    candidate_id: string;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    location: string | null;
    meet_link: string | null;
    type: 'Onsite' | 'Online';
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    address_id?: string;        // ID địa chỉ từ company_addresses
    recruiter_id?: string;      // ID recruiter liên hệ
    application_id?: string;    // ID đơn ứng tuyển liên quan (New)
    room_id?: string | null;    // ID Phòng họp (New)
    attendee_ids?: string[];    // ID người tham gia - Mảng (New)
    candidate?: Partial<Candidate>;
    assignments?: InterviewAssignment[]; // Danh sách panel phỏng vấn (New)
    created_at: string;
}

export interface InterviewAssignment {
    id: string;
    interview_id: string;
    interviewer_id: string;
    role: 'Interviewer' | 'Panelist' | 'Observer' | 'HR' | 'Manager';
    interviewer?: Profile; // Thông tin người phỏng vấn kèm theo
}

export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    type: 'Interview' | 'Internal';
    room_id?: string | null;
    attendees?: string[];
    color?: string;
    extendedProps: Record<string, any>;
}

export interface Room {
    id: string;
    name: string;
    capacity: number;
    facilities: string[];
    is_active: boolean;
    color_code?: string;
    created_at: string;
    created_by?: string;
}

export interface InternalEvent {
    id: string;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    type: 'Meeting' | 'Holiday' | 'Training' | 'Other';
    room_id: string | null;
    attendee_ids: string[];
    created_by: string | null;
    created_at: string;
    status?: 'Scheduled' | 'Cancelled' | 'Completed';
}

export interface Application {
    id: string;
    candidate_id: string;
    project_id: string | null;
    ticket_id: string | null;
    current_stage_id: string | null;
    status: 'New' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Rejected' | 'Withdrawn';
    applied_at: string;
    source: string | null;
    referral_by: string | null;
    ai_ranking_score: number | null;
    candidate?: Candidate;
    project?: Project;
    stage?: PipelineStage;
    ticket?: Ticket; // NEW: Thông tin yêu cầu tuyển dụng
}

export interface ApplicationStageHistory {
    id: string;
    application_id: string;
    stage_id: string;
    status: string;
    entered_at: string;
    exited_at: string | null;
    changed_by: string | null;
}

export interface Recruiter {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    type: string | null; // Headhunt, Referral, Internal
    role: string | null; // Chức vụ
    status: 'Active' | 'Inactive';
    created_at: string;
}

export interface ScorecardCriterion {
    id: string;
    category: string;
    label: string;
    weight: number;
}

export interface ScorecardTemplate {
    id: string;
    name: string;
    criteria: ScorecardCriterion[];
    created_at: string;
}

export interface Evaluation {
    id: string;
    candidate_id: string;
    evaluator_id: string;
    template_id: string;
    scores: Record<string, number>; // criterion_id -> score (1-5)
    overall_comment: string | null;
    overall_score: number;
    created_at: string;
}

export interface EmailLog {
    id: string;
    candidate_id: string;
    subject: string;
    content: string;
    sent_by: string | null;
    status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
    created_at: string;
}

export interface TestQuestion {
    id: string;
    type: 'Multiple Choice' | 'Coding' | 'Case Study' | 'File Upload' | 'True/False' | 'Matching' | 'Fill-in-the-blanks';
    category: string;
    content: string;
    options?: {
        options: string[];
        correct_index?: number;
        matching_left?: string[];  // For Matching type
        matching_right?: string[]; // For Matching type
        correct_pairs?: Record<number, number>; // Left index -> Right index
    } | any;
    correct_answer?: string; // For Essay or Fill-in-the-blanks
    difficulty: 'Easy' | 'Medium' | 'Hard';
    created_at: string;
}

export interface TestTemplate {
    id: string;
    name: string;
    description: string;
    duration_minutes: number;
    passing_score: number;
    questions: string[];
    settings: {
        randomize: boolean;
        randomize_options?: boolean;
        anti_cheat?: boolean;
        show_result_immediately: boolean;
        show_points?: boolean;
        show_pass_fail?: boolean;
    };
    created_at: string;
}

export interface TestSession {
    id: string;
    template_id: string;
    name: string;
    description?: string;
    access_code?: string;
    start_at?: string;
    end_at?: string;
    is_active: boolean;
    max_participants?: number;
    qr_code_url?: string;
    public_url?: string;
    created_at: string;
    template?: TestTemplate;
}

export interface TestAttempt {
    id: string;
    candidate_id: string;
    template_id: string;
    session_id?: string | null; // Multi-person exam link
    type: 'Test' | 'AI_Interview'; // Phân loại (New)
    status: 'Pending' | 'In Progress' | 'Completed' | 'Expired' | 'Scheduled';
    score: number;
    answers: any;
    feedback?: string; // Nhận xét từ AI (New)
    scheduled_at?: string; // Thời gian hẹn (New)
    invite_token?: string; // Token định danh link phỏng vấn (New)
    candidate_info?: { // For anonymous/public candidates
        name: string;
        email: string;
        phone?: string;
    };
    started_at?: string;
    completed_at?: string;
    created_at: string;
    template?: TestTemplate;
    session?: TestSession;
}

export interface OnboardingProcess {
    id: string;
    candidate_id: string;
    current_step: number;
    status: 'Pending' | 'In Progress' | 'Completed';
    started_at: string;
    completed_at?: string;
    metadata: any;
    created_at: string;
}

export interface OnboardingSubmission {
    id: string;
    onboarding_process_id: string;
    full_name: string;
    gender: string;
    marital_status: string;
    dob: string;
    phone: string;
    personal_email: string;
    id_number: string;
    id_issue_date: string;
    id_issue_place: string;
    current_address: string;
    permanent_address: string;
    hometown: string;
    nationality: string;
    bank_name: string;
    bank_account_number: string;
    bank_account_name: string;
    bank_branch: string;
    emergency_contact_name: string;
    emergency_contact_phone: string;
    emergency_contact_relation: string;
    extra_fields: any;
}

export interface ProbationRecord {
    id: string;
    candidate_id: string;
    start_date: string;
    end_date: string;
    mentor_id?: string;
    department_id?: string;
    status: 'Active' | 'Passed' | 'Failed' | 'Terminated';
    evaluation_score?: number;
    final_comments?: string;
    created_at: string;
}

export interface ProbationTask {
    id: string;
    probation_id: string;
    title: string;
    description?: string;
    category: string;
    due_date?: string;
    is_completed: boolean;
    completed_at?: string;
    created_at: string;
}

export interface CompanyInfo {
    id: string;
    name: string;
    tax_code: string;
    email: string;
    phone: string;
    working_hours: string;
    slug?: string;
    created_at: string;
    updated_at: string;
}

export interface SystemSetting {
    id: string;
    type: string;
    key: string;
    value: any;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Offer {
    id: string;
    candidate_id: string;
    project_id: string | null;
    department: string | null;
    position: string | null;
    basic_salary: number;
    allowance: number;
    probation_salary_percent: number;
    probation_months: number;
    onboarding_date: string | null;
    status: 'Draft' | 'Pending HR' | 'Pending Manager' | 'Approved' | 'Sent' | 'Accepted' | 'Declined';
    signer_id: string | null;   // ID người ký (từ role Manager)
    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface SocialAccount {
    id: string;
    org_id: string;
    platform: 'Facebook' | 'Zalo' | 'LinkedIn';
    external_id: string; // Page ID
    name: string;
    access_token: string;
    avatar_url: string | null;
    is_active: boolean;
    created_at: string;
}

export interface SocialConversation {
    id: string;
    org_id: string;
    account_id: string;
    platform: 'Facebook' | 'Zalo' | 'Career';
    external_id: string; // PSID for FB
    participant_name: string;
    participant_avatar: string | null;
    status: 'Open' | 'Resolved' | 'Spam' | 'Archived';
    last_message: string | null;
    assigned_to: string | null; // User ID
    candidate_id: string | null; // Link to TalentOS Candidate
    updated_at: string;
    created_at: string;
}

export interface SocialMessage {
    id: string;
    org_id: string;
    conversation_id: string;
    sender_id: string;
    text: string;
    attachments: any | null;
    is_from_me: boolean;
    is_read: boolean;
    created_at: string;
}

export interface SocialPost {
    id: string;
    org_id: string;
    content: string;
    platforms: ('Facebook' | 'LinkedIn')[];
    media_urls: string[];
    status: 'Draft' | 'Scheduled' | 'Published';
    scheduled_for: string | null;
    author_id: string | null;
    created_at: string;
    updated_at: string;
}
export interface Note {
    id: string;
    candidate_id: string;
    user_id: string;
    content: string;
    created_at: string;
}

export interface DashboardStats {
    activeJobs: number;
    newCandidates: number;
    interviewsToday: number;
    offersSent: number;
}

export interface CandidateProfile {
    id: string;
    email: string;
    full_name: string | null;
    phone: string | null;
    created_at: string;
}

export interface CandidateSubscription {
    candidate_id: string;
    plan_tier: 'Free' | 'Pro';
    valid_until: string | null;
    created_at: string;
}

export interface AiUsageLog {
    id: string;
    candidate_id: string;
    feature: string;
    tokens_used: number;
    created_at: string;
}

export interface EmployerProfile {
    id: string;
    company_id: string | null;
    email: string;
    full_name: string | null;
    role: 'CompanyAdmin' | 'Recruiter' | 'Manager' | 'Viewer';
    created_at: string;
}

export interface ExternalMailAccount {
    id: string;
    user_id: string;
    provider: 'gmail' | 'outlook';
    email: string;
    access_token: string;
    refresh_token: string | null;
    expires_at: string | null;
    is_active: boolean;
    last_sync_at: string | null;
    created_at: string;
    updated_at: string;
}

// Workforce Planning (Headcount Planning) Types
export interface Department {
    id: string;
    name: string;
    parent_id: string | null; // For sub-teams
    created_at?: string;
}

export interface Position {
    id: string;
    department_id: string;
    name: string;
    level: 'Junior' | 'Middle' | 'Senior' | 'Manager' | 'Director' | string;
    created_at?: string;
}

export interface WorkforcePlan {
    id: string;
    position_id: string;
    year: number;
    scenario: 'Base' | 'Growth' | 'Aggressive';
    
    // Arrays representing months 1-12 (index 0 = Jan, index 11 = Dec)
    planned_headcount: number[];
    actual_headcount: number[];
    
    attrition_rate: number; // e.g., 0.05 for 5%
    productivity_per_head: number; 
    cost_per_head: number;
    hiring_lead_time_days: number;
    demand_driver: string | null;
    
    created_at?: string;
    updated_at?: string;
}

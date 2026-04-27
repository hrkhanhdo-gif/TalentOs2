import { supabase, getOrgId } from './supabase';
export { supabase };

// Helper to automatically attach org_id to payloads
export const withOrg = (data: any) => {
    const orgId = getOrgId();
    if (!orgId) return data; // If null or undefined, don't attach org_id to avoid 400 error
    return { ...data, org_id: orgId };
};
import { 
    Profile, Candidate, Application, Ticket, Note, DashboardStats, 
    OnboardingProcess, OnboardingSubmission, ProbationRecord, ProbationTask, 
    TestQuestion, TestTemplate, TestAttempt, TestSession, SocialConversation, SocialMessage, 
    SocialPost, SocialAccount, SystemSetting, PipelineStage, Project, ActivityLog, Interview, 
    ScorecardTemplate, Evaluation, EmailLog, Recruiter, ExternalMailAccount,
    Room, InternalEvent 
} from './types';

// Types
export type { Profile, Candidate, Application, Ticket, Note, DashboardStats, SystemSetting, Recruiter, Room, InternalEvent };

// --- ROOMS API ---
export const roomApi = {
    async getAll(): Promise<Room[]> {
        if (!supabase) return [];
        const { data, error } = await supabase.from('rooms').select('*').eq('org_id', getOrgId());
        if (error || !data) return [];
        return data;
    },
    async create(room: Omit<Room, 'id'>) {
        if (!supabase) return null;
        const newRoom = { ...room, id: `RM-${Date.now()}` };
        const { data, error } = await supabase.from('rooms').insert([{ ...newRoom, org_id: getOrgId() }]).select().single();
        if (error) throw error;
        return data;
    },
    async update(id: string, updates: Partial<Room>) {
        if (!supabase) return null;
        const { data, error } = await supabase.from('rooms').update(updates).eq('id', id).eq('org_id', getOrgId()).select().single();
        if (error) throw error;
        return data;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('rooms').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// --- INTERNAL EVENTS API ---
export const internalEventApi = {
    async getAll(): Promise<InternalEvent[]> {
        if (!supabase) return [];
        const { data, error } = await supabase.from('internal_events').select('*').eq('org_id', getOrgId());
        if (error || !data) return [];
        return data;
    },
    async create(event: Omit<InternalEvent, 'id'>) {
        if (!supabase) return null;
        const { data, error } = await supabase.from('internal_events').insert([{ ...event, org_id: getOrgId() }]).select().single();
        if (error) throw error;
        return data;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('internal_events').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// Các hàm thao tác với Tickets
export const ticketApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('tickets')
            .select('*')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as Ticket[];
    },

    async create(ticket: Partial<Ticket>) {
        if (!supabase) return null;
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from('tickets')
            .insert(withOrg({ ...ticket, created_by: user?.id }))
            .select()
            .single();
        if (error) throw error;

        // TRACKING: Log và thông báo cho Admin/Manager
        if (data) {
             await supabase.from('activity_logs').insert({
                 user_id: user?.id,
                 action: 'CREATE_TICKET',
                 context: { ticket_id: data.id, position: data.position }
             });
        }

        return data as Ticket;
    },

    async update(id: string, ticket: Partial<Ticket>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('tickets')
            .update(ticket)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Ticket;
    },

    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('tickets')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    },

    async updateStatus(id: string, status: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('tickets')
            .update({ status })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Ticket;
    },

    async getByProject(projectId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('tickets')
            .select('*')
            .eq('org_id', getOrgId())
            .eq('project_id', projectId);
        if (error) throw error;
        return data as Ticket[];
    }
};

// Log hoạt động (Activity Logs)
export const candidateApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('candidates')
            .select('*')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as Candidate[];
    },

    async getById(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .select('*, source:sources(name)')
            .eq('org_id', getOrgId())
            .eq('id', id)
            .single();
        if (error) throw error;
        return data;
    },

    async create(candidate: Partial<Candidate>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .insert(withOrg(candidate))
            .select()
            .single();
        if (error) throw error;
        return data as Candidate;
    },

    async update(id: string, candidate: Partial<Candidate>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .update(candidate)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Candidate;
    },

    async updateRanking(id: string, score: number, summary: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .update({ ai_ranking_score: score, ai_summary: summary })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Candidate;
    },

    async updateStatus(id: string, status: string) {
        if (!supabase) return null;
        const { data: { user } } = await supabase.auth.getUser();
        const orgId = getOrgId();
        
        // Lấy thông tin ứng viên cũ
        const { data: oldData } = await supabase.from('candidates')
            .select('name, status')
            .eq('id', id)
            .eq('org_id', orgId)
            .single();

        const { data, error } = await supabase
            .from('candidates')
            .update({ status })
            .eq('id', id)
            .eq('org_id', orgId)
            .select()
            .single();
        if (error) throw error;

        // TRACKING
        if (data && oldData && oldData.status !== status) {
            await supabase.from('activity_logs').insert({
                user_id: user?.id,
                action: 'UPDATE_CANDIDATE_STATUS',
                candidate_id: id,
                context: { old_status: oldData.status, new_status: status }
            });
            
            // Nếu có ai đó là Manager của dự án hoặc Recruiter liên quan, có thể notify ở đây
            // Ở bản này, tôi log vào bảng notifications của chính người thao tác hoặc admin để test
            await supabase.from('notifications').insert({
                user_id: user?.id, // Thông báo cho chính mình để xác nhận log
                title: 'Trạng thái ứng viên thay đổi',
                content: `Ứng viên [${oldData.name}] đã chuyển từ ${oldData.status} sang ${status}.`,
                type: 'Candidate',
                actor_id: user?.id
            });
        }

        return data as Candidate;
    },

    async updateTalentPoolStatus(id: string, is_talent_pool: boolean) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .update({ is_talent_pool })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Candidate;
    },
    async delete(id: string) {
        if (!supabase) return;
        const orgId = getOrgId();

        // Xóa các bảng liên quan trước để tránh lỗi Foreign Key Constraint
        const relatedTables = [
            'applications', 'interviews', 'evaluations', 'email_logs', 
            'activity_logs', 'offers', 'test_attempts', 'onboarding_processes',
            'probation_records', 'votings', 'linkedin_profiles'
        ];

        for (const table of relatedTables) {
            try {
                await supabase.from(table).delete().eq('candidate_id', id).eq('org_id', orgId);
            } catch (e) {
                console.warn(`Could not delete from ${table}:`, e);
            }
        }

        const { error } = await supabase.from('candidates').delete().eq('id', id).eq('org_id', orgId);
        if (error) throw error;
    }
};

export const offerApi = {
    async getByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('offers')
            .select('*')
            .eq('candidate_id', candidateId)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as any[];
    },

    async getById(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('offers')
            .select('*, candidate:candidates(name)')
            .eq('id', id)
            .single();
        if (error) throw error;
        return data as any;
    },

    async create(offer: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('offers')
            .insert(withOrg({ ...offer, status: offer.status || 'Draft' }))
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async updateStatus(id: string, status: string, notes?: string) {
        if (!supabase) return null;
        const updateData: any = { status, updated_at: new Date().toISOString() };
        if (notes) updateData.approval_notes = notes;

        const { data, error } = await supabase
            .from('offers')
            .update(updateData)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async submitForApproval(id: string, signerId: string) {
        return this.updateStatus(id, 'Pending Approval');
    },

    async approve(id: string, notes?: string) {
        return this.updateStatus(id, 'Approved', notes);
    },

    async reject(id: string, notes?: string) {
        return this.updateStatus(id, 'Rejected', notes);
    }
};

// Các hàm thao tác với Dự án (Projects & Stages)
export const projectApi = {
    async getActive() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('projects')
            .select('*, stages:pipeline_stages(*)')
            .eq('org_id', getOrgId())
            .eq('status', 'Active');
        if (error) throw error;
        return data;
    },

    async getStages(projectId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('pipeline_stages')
            .select('*')
            .eq('project_id', projectId)
            .order('stage_order', { ascending: true });
        if (error) throw error;
        return data as PipelineStage[];
    },

    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('projects')
            .select('*, manager:profiles!projects_manager_id_fkey(full_name, username)')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async create(project: Partial<Project> & { stages?: { name: string, color: string }[] }) {
        if (!supabase) return null;
        const { stages, ...projectData } = project;
        const { data, error } = await supabase
            .from('projects')
            .insert(withOrg(projectData))
            .select()
            .single();
        
        if (error) throw error;

        // Nếu có stages đi kèm, tạo luôn cho project này
        if (stages && stages.length > 0 && data) {
            const stagesToInsert = stages.map((s, idx) => ({
                project_id: data.id,
                name: s.name,
                stage_order: idx + 1,
                color_code: s.color
            }));
            const { error: stageError } = await supabase
                .from('pipeline_stages')
                .insert(stagesToInsert);
            if (stageError) console.error("Lỗi khi tạo stages mặc định:", stageError);
        }

        return data as Project;
    },

    async update(id: string, project: Partial<Project>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('projects')
            .update(project)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Project;
    }
};

// Các hàm thao tác với Lịch phỏng vấn (Interviews)
export const interviewApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('interviews')
            .select('*, candidate:candidates(name), assignments:interview_assignments(*, interviewer:profiles(*))')
            .eq('org_id', getOrgId())
            .order('start_time', { ascending: true });
        if (error) throw error;
        return data as (Interview & { candidate: { name: string } })[];
    },

    async create(interview: Partial<Interview>, interviewers?: {id: string, role: any}[]) {
        if (!supabase) return null;
        
        // 1. Tạo interview chính
        const { data, error } = await supabase
            .from('interviews')
            .insert(withOrg(interview))
            .select()
            .single();
        if (error) throw error;

        // 2. Tạo assignments nếu có (Panel Interview)
        if (interviewers && interviewers.length > 0) {
            const assignments = interviewers.map(i => ({
                interview_id: data.id,
                interviewer_id: i.id,
                role: i.role || 'Interviewer'
            }));
            await supabase.from('interview_assignments').insert(assignments);
        }

        return data as Interview;
    },

    async updateStatus(id: string, status: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('interviews')
            .update({ status })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Interview;
    }
};

// MỚI: API Quản lý đơn ứng tuyển (Applications)
export const applicationApi = {
    async getByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('applications')
            .select('*, project:projects(name), stage:pipeline_stages(name)')
            .eq('candidate_id', candidateId)
            .order('applied_at', { ascending: false });
        if (error) throw error;
        return data as Application[];
    },

    async create(application: Partial<Application>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('applications')
            .insert(withOrg(application))
            .select()
            .single();
        if (error) throw error;
        return data as Application;
    },

    async updateStage(id: string, stageId: string, status?: string) {
        if (!supabase) return null;
        const updates: any = { current_stage_id: stageId };
        if (status) updates.status = status;

        const { data, error } = await supabase
            .from('applications')
            .update(updates)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Application;
    }
};

// Các hàm thao tác với Scorecard Templates
export const scorecardApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('scorecard_templates')
            .select('*')
            .order('name', { ascending: true });
        if (error) throw error;
        return data as ScorecardTemplate[];
    }
};

// Các hàm thao tác với Kết quả đánh giá (Evaluations)
export const evaluationApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('evaluations')
            .select('*, candidate:candidates(name), evaluator:profiles(full_name, username)')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async getByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('evaluations')
            .select('*, evaluator:profiles(full_name, username)')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async create(evaluation: Partial<Evaluation>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('evaluations')
            .insert(withOrg(evaluation))
            .select()
            .single();
        if (error) throw error;
        return data as Evaluation;
    }
};

// Các hàm thao tác với Email
export const emailApi = {
    async logEmail(log: Partial<EmailLog>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('email_logs')
            .insert(withOrg(log))
            .select()
            .single();
        if (error) throw error;
        return data as EmailLog;
    },
    async getLogsByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('email_logs')
            .select('*')
            .eq('candidate_id', candidateId)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as EmailLog[];
    }
};

// API: Talentmail (External Accounts)
export const emailAccountApi = {
    async getAll() {
        if (!supabase) return [];
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user?.id)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as ExternalMailAccount[];
    },

    async getActive() {
        if (!supabase) return null;
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from('external_mail_accounts')
            .select('*')
            .eq('user_id', user?.id)
            .eq('is_active', true)
            .limit(1)
            .single();
        if (error && error.code !== 'PGRST116') return null;
        return data as ExternalMailAccount;
    },

    async create(account: Partial<ExternalMailAccount>) {
        if (!supabase) return null;
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from('external_mail_accounts')
            .insert(withOrg({ ...account, user_id: user?.id }))
            .select()
            .single();
        if (error) throw error;
        return data as ExternalMailAccount;
    },

    async update(id: string, updates: Partial<ExternalMailAccount>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('external_mail_accounts')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as ExternalMailAccount;
    }
};

// Context toàn hệ thống cho AI
export const systemApi = {
    async getFullContext() {
        if (!supabase) return {};
        const [candidates, projects, tickets, interviews] = await Promise.all([
            supabase.from('candidates').select('id, name, email, position, status, source').eq('org_id', getOrgId()),
            supabase.from('projects').select('id, name, quota, status').eq('org_id', getOrgId()),
            supabase.from('tickets').select('id, position, department, quantity, status').eq('org_id', getOrgId()),
            supabase.from('interviews').select('id, title, start_time, end_time, status').eq('org_id', getOrgId())
        ]);
        return {
            candidates: candidates.data || [],
            projects: projects.data || [],
            tickets: tickets.data || [],
            interviews: interviews.data || []
        };
    }
};

// Log hoạt động (Activity Logs)
export const logApi = {
    async create(log: Omit<ActivityLog, 'id' | 'created_at'>) {
        if (!supabase) return;
        const { error } = await supabase
            .from('activity_logs')
            .insert(log);
        if (error) throw error;
    }
};

// Analytics API (V8)
export const analyticsApi = {
    async getStatusMetrics() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('candidates').select('status').eq('org_id', getOrgId());
        if (error) throw error;
        const counts: Record<string, number> = {};
        data.forEach((c: any) => {
            const status = c.status || 'New';
            counts[status] = (counts[status] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },

    async getSourceMetrics() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('candidates').select('source:sources(name)').eq('org_id', getOrgId());
        if (error) throw error;
        const counts: Record<string, number> = {};
        data.forEach((c: any) => {
            const sourceName = c.source?.name || 'Vãng lai';
            counts[sourceName] = (counts[sourceName] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },

    async getSummary() {
        if (!supabase) return { total: 0, new30d: 0, hired: 0, offerRate: 0 };
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const { data: candidates, error } = await supabase.from('candidates').select('id, created_at, status').eq('org_id', getOrgId());
        if (error) throw error;
        const total = candidates.length;
        const new30d = candidates.filter(c => new Date(c.created_at) > thirtyDaysAgo).length;
        const hired = candidates.filter(c => c.status === 'Hired').length;
        const offers = candidates.filter(c => ['Offer', 'Hired'].includes(c.status)).length;
        const offerRate = total > 0 ? (offers / total) * 100 : 0;
        return { total, new30d, hired, offerRate: parseFloat(offerRate.toFixed(1)) };
    },

    async getFunnel() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('candidates').select('status').eq('org_id', getOrgId());
        if (error) throw error;
        const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];
        const counts = stages.map(stage => ({
            label: stage,
            count: data.filter((c: any) => {
                const stageIndex = stages.indexOf(stage);
                const currentStatusIndex = stages.indexOf(c.status || 'Applied');
                return currentStatusIndex >= stageIndex;
            }).length
        }));
        return counts.map((item, i) => ({
            ...item,
            percent: i === 0 ? '100%' : `${counts[0].count > 0 ? ((item.count / counts[0].count) * 100).toFixed(1) : 0}%`
        }));
    },

    async getTimeToHire() {
        if (!supabase) return 0;
        const { data, error } = await supabase.from('candidates').select('created_at, updated_at').eq('org_id', getOrgId()).eq('status', 'Hired');
        if (error) throw error;
        if (data.length === 0) return 0;
        const totalDays = data.reduce((acc, c) => {
            const start = new Date(c.created_at);
            const end = new Date(c.updated_at || c.created_at);
            return acc + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        }, 0);
        return Math.round(totalDays / data.length);
    },

    async getSummary() {
        if (!supabase) return { total: 0, offerRate: '0', totalCost: 0 };
        const orgId = getOrgId();
        
        const { data: candidates, error: cErr } = await supabase.from('candidates').select('status').eq('org_id', orgId);
        const { data: costs, error: costErr } = await supabase.from('ticket_costs').select('amount').eq('org_id', orgId);
        
        if (cErr || costErr) return { total: 0, offerRate: '0', totalCost: 0 };
        
        const total = candidates.length;
        const hired = candidates.filter(c => ['Hired', 'Đi làm'].includes(c.status)).length;
        const totalCost = costs.reduce((sum, c) => sum + (c.amount || 0), 0);
        
        return {
            total,
            offerRate: total > 0 ? ((hired/total)*100).toFixed(1) : '0',
            totalCost
        };
    },

    async getPipelineMetrics() {
        if (!supabase) return { applied: 0, screening: 0, interview: 0, offer: 0, hired: 0 };
        const { data, error } = await supabase.from('candidates').select('status').eq('org_id', getOrgId());
        if (error) throw error;
        
        const metrics = {
            applied: data.length,
            screening: data.filter((c: any) => ['Screening', 'Sơ vấn'].includes(c.status)).length,
            interview: data.filter((c: any) => ['Interview', 'Phỏng vấn', 'PV Vòng 1', 'PV Vòng 2'].includes(c.status)).length,
            offer: data.filter((c: any) => ['Offer'].includes(c.status)).length,
            hired: data.filter((c: any) => ['Hired', 'Đi làm'].includes(c.status)).length
        };
        return metrics;
    },

    async getBranchMetrics() {
        if (!supabase) return [];
        const orgId = getOrgId();
        
        // Phase 14: Group by 'office' from tickets joined with costs
        const { data: costs, error } = await supabase
            .from('ticket_costs')
            .select('amount, tickets!inner(office)')
            .eq('org_id', orgId);
            
        if (error) return [];

        const branchMap: Record<string, { branch: string, totalCost: number, stages: Record<string, number> }> = {};
        
        costs.forEach((c: any) => {
            const branch = c.tickets?.office || 'Khác';
            if (!branchMap[branch]) {
                branchMap[branch] = { branch, totalCost: 0, stages: { 'HS': 0, 'PV': 0, 'OFFER': 0, 'ĐI LÀM': 0 } };
            }
            branchMap[branch].totalCost += c.amount || 0;
        });
        
        return Object.values(branchMap);
    },

    async getKPIMetrics() {
        if (!supabase) return [];
        // Actual from candidates grouped by position
        const { data: candidates, error: cErr } = await supabase.from('candidates').select('position, status').eq('org_id', getOrgId());
        // Target from tickets
        const { data: tickets, error: tErr } = await supabase.from('tickets').select('position, quantity').eq('org_id', getOrgId());
        
        if (cErr || tErr) return [];

        const metricsMap: Record<string, { role: string, target: number, actual: number, completion: number }> = {};
        
        tickets?.forEach(t => {
            if (!metricsMap[t.position]) {
                metricsMap[t.position] = { role: t.position, target: 0, actual: 0, completion: 0 };
            }
            metricsMap[t.position].target += t.quantity;
        });

        candidates?.forEach(c => {
            if (c.position && ['Hired', 'Đi làm'].includes(c.status)) {
                if (!metricsMap[c.position]) {
                    metricsMap[c.position] = { role: c.position, target: 0, actual: 0, completion: 0 };
                }
                metricsMap[c.position].actual++;
            }
        });

        return Object.values(metricsMap).map(m => ({
            ...m,
            completion: m.target > 0 ? Math.round((m.actual / m.target) * 100) : 0
        }));
    },

    async getRecruiterPerformance() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('candidates').select('recruiter, status').eq('org_id', getOrgId());
        if (error) throw error;
        
        const perf: Record<string, { name: string, sourced: number, hired: number }> = {};
        data.forEach((c: any) => {
            const name = c.recruiter || 'Chưa gán';
            if (!perf[name]) perf[name] = { name, sourced: 0, hired: 0 };
            perf[name].sourced++;
            if (['Hired', 'Đi làm'].includes(c.status)) perf[name].hired++;
        });
        return Object.values(perf);
    }
};

// API: Company Info configuration
export const companyApi = {
    async get() {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('company_info')
            .select('id, name, tax_code, email, phone, working_hours, created_at, updated_at')
            .eq('org_id', getOrgId())
            .limit(1)
            .single();
        if (error && error.code !== 'PGRST116') throw error; // PGRST116 is not found
        return data as any;
    },
    async update(info: any) {
        if (!supabase) return null;
        
        // Lấy record hiện có (nếu có) thuộc tổ chức này
        const { data: existing } = await supabase
            .from('company_info')
            .select('id')
            .eq('org_id', getOrgId())
            .limit(1)
            .single();
        
        // Chỉ lưu các trường được phép để tránh lỗi RLS hoặc lỗi Schema
        const updateData = {
            name: info.name,
            tax_code: info.tax_code,
            email: info.email,
            phone: info.phone,
            working_hours: info.working_hours
        };
        
        let response;
        if (existing?.id) {
            response = await supabase.from('company_info')
                .update(updateData)
                .eq('id', existing.id)
                .eq('org_id', getOrgId())
                .select('id, name, tax_code, email, phone, working_hours, created_at, updated_at')
                .single();
        } else {
            response = await supabase.from('company_info')
                .insert(withOrg(updateData))
                .select('id, name, tax_code, email, phone, working_hours, created_at, updated_at')
                .single();
        }
        
        if (response.error) {
            console.error("Supabase Company Update Error:", response.error);
            throw response.error;
        }
        return response.data;
    },
    async getAddresses() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('company_addresses').select('*').eq('org_id', getOrgId()).order('created_at', { ascending: true });
        if (error) throw error;
        return data;
    },
    async getSigners() {
        if (!supabase) return [];
        const { data, error } = await supabase.from('company_signers').select('*').eq('org_id', getOrgId()).order('created_at', { ascending: true });
        if (error) throw error;
        return data;
    },
    async createAddress(address: string, companyId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase.from('company_addresses').insert(withOrg({ address, company_id: companyId })).select().single();
        if (error) throw error;
        return data;
    },
    async deleteAddress(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('company_addresses')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    },
    async createSigner(name: string, position: string, companyId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase.from('company_signers').insert(withOrg({ name, position, company_id: companyId })).select().single();
        if (error) throw error;
        return data;
    },
    async deleteSigner(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('company_signers')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// API: System Settings (Rejection reasons, etc)
export const systemSettingsApi = {
    async getByType(type: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('system_settings')
            .select('*')
            .eq('type', type)
            .eq('org_id', getOrgId())
            .eq('is_active', true)
            .order('created_at', { ascending: true });
        if (error) throw error;
        return data as SystemSetting[];
    },
    async create(setting: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('system_settings')
            .insert(withOrg(setting))
            .select()
            .single();
        if (error) throw error;
        return data as SystemSetting;
    },
    async update(id: string, updates: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('system_settings')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as SystemSetting;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('system_settings')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    },
    async upsert(type: string, key: string, value: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('system_settings')
            .upsert(withOrg({ type, key, value, updated_at: new Date().toISOString() }), { onConflict: 'type,key,org_id' })
            .select()
            .single();
        if (error) throw error;
        return data as SystemSetting;
    }
};

// API: Users/Profiles
export const profileApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as Profile[];
    },
    async getById(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', id)
            .eq('org_id', getOrgId())
            .single();
        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }
        return data as Profile;
    },
    async create(profile: Partial<Profile>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('profiles')
            .insert(withOrg(profile))
            .select()
            .single();
        if (error) throw error;
        return data as Profile;
    },
    async update(id: string, updates: Partial<Profile>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('profiles')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as Profile;
    },
    async updateRole(id: string, role: string) {
        return this.update(id, { role: role as any });
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('profiles')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// API: Tin tức & Văn hóa (News & Culture)
export const newsApi = {
    async getAll(category?: 'internal' | 'culture') {
        if (!supabase) return [];
        let query = supabase
            .from('news')
            .select('*, author:profiles!author_id(full_name)')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        
        if (category) {
            query = query.eq('category', category);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    },
    async create(newsItem: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('news')
            .insert(withOrg(newsItem))
            .select()
            .single();
        if (error) throw error;
        return data;
    },
    async update(id: string, updates: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('news')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('news').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// API: Internal Recruiters (Mapped from profiles for backward compatibility)
export const recruiterApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('org_id', getOrgId())
            .in('role', ['Admin', 'Manager', 'Recruiter'])
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        // Map data for backward compatibility with old recruiter format
        return data.map(p => ({
            ...p,
            name: p.full_name || p.username,
            status: 'Active',
            type: 'Internal'
        }));
    },
    async create(recruiter: any) { throw new Error("Tạo profile được quản lý tại CRM"); },
    async update(id: string, updates: any) { throw new Error("Chỉnh sửa profile được quản lý tại Cài Đặt Tài Khoản"); },
    async updateStatus(id: string, status: string) { throw new Error("Không hỗ trợ khóa qua API này nữa"); },
    async delete(id: string) { throw new Error("Xóa profile được quản lý tại CRM"); }
};

// API: Sources (Candidate Channels)
export const sourcesApi = {
    async getAll() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('sources')
            .select('*')
            .eq('org_id', getOrgId())
            .order('name', { ascending: true });
        if (error) throw error;
        return data;
    },
    async create(name: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('sources')
            .insert(withOrg({ name }))
            .select()
            .single();
        if (error) throw error;
        return data;
    },
    async update(id: string, name: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('sources')
            .update({ name })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('sources')
            .delete()
            .eq('id', id)
            .eq('org_id', getOrgId());
        if (error) throw error;
    }
};

// API: Thông báo (Notifications)
export const notificationApi = {
    async getMyNotifications(userId: string) {
        if (!supabase || !userId) return [];

        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async markAsRead(id: string) {
        if (!supabase) return;
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);
        if (error) throw error;
    },
    async getUnreadCount(userId: string) {
        if (!supabase || !userId) return 0;

        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);
        if (error) throw error;
        return count || 0;
    },
    async create(notification: Partial<Notification>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('notifications')
            .insert(withOrg(notification))
            .select()
            .single();
        if (error) throw error;
        return data as Notification;
    }
};

// API: Lịch sử hoạt động (Activity Logs) Nâng cao
export const activityApi = {
    async getByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('activity_logs')
            .select('*, user:profiles(full_name, username)')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async log(action: string, candidateId: string | null, context: any = {}) {
        if (!supabase) return;
        const { data: { user } } = await supabase.auth.getUser();
        
        const logEntry = {
            user_id: user?.id,
            candidate_id: candidateId,
            action,
            context
        };
        const { error } = await supabase.from('activity_logs').insert(withOrg(logEntry));
        if (error) console.error("Failed to log activity:", error);
    }
};

// API: Mini-HRIS (Onboarding & Probation)
export const hrisApi = {
    // Onboarding
    async getOnboardingProcess(candidateId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('onboarding_processes')
            .select('*')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .maybeSingle();
        if (error) throw error;
        return data as OnboardingProcess;
    },

    async createOnboardingProcess(candidateId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('onboarding_processes')
            .insert(withOrg({ candidate_id: candidateId, status: 'Pending', current_step: 1 }))
            .select()
            .single();
        if (error) throw error;
        return data as OnboardingProcess;
    },

    async updateOnboardingStep(processId: string, currentStep: number, status: string = 'In Progress') {
        if (!supabase) return;
        const { error } = await supabase
            .from('onboarding_processes')
            .update({ current_step: currentStep, status, updated_at: new Date().toISOString() })
            .eq('id', processId)
            .eq('org_id', getOrgId());
        if (error) throw error;
    },

    async getSubmission(processId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('onboarding_submissions')
            .select('*')
            .eq('onboarding_process_id', processId)
            .maybeSingle();
        if (error) throw error;
        return data as OnboardingSubmission;
    },

    async upsertSubmission(processId: string, submissionData: Partial<OnboardingSubmission>) {
        if (!supabase) return;
        const { data: existing } = await supabase
            .from('onboarding_submissions')
            .select('id')
            .eq('onboarding_process_id', processId)
            .maybeSingle();

        if (existing) {
            const { error } = await supabase
                .from('onboarding_submissions')
                .update({ ...submissionData, updated_at: new Date().toISOString() })
                .eq('id', existing.id)
                .eq('org_id', getOrgId());
            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('onboarding_submissions')
                .insert(withOrg({ ...submissionData, onboarding_process_id: processId }));
            if (error) throw error;
        }
    },

    // Probation
    async getProbationRecord(candidateId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('probation_records')
            .select('*')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .maybeSingle();
        if (error) throw error;
        return data as ProbationRecord;
    },

    async createProbationRecord(record: Partial<ProbationRecord>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('probation_records')
            .insert(withOrg(record))
            .select()
            .single();
        if (error) throw error;
        
        // Tạo mặc định một số task
        const defaultTasks = [
            'Nhận bàn giao thiết bị (Laptop, Email)',
            'Training văn hóa công ty',
            'Thiết lập mục tiêu thử việc (KPIs)',
            'Review định kỳ tháng thứ nhất'
        ];
        
        const tasks = defaultTasks.map(title => ({
            probation_id: data.id,
            title,
            category: 'General'
        }));
        
        await supabase.from('probation_tasks').insert(tasks.map(t => withOrg(t)));
        
        return data as ProbationRecord;
    },

    async getProbationTasks(probationId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('probation_tasks')
            .select('*')
            .eq('probation_id', probationId)
            .order('created_at', { ascending: true });
        if (error) throw error;
        return data as ProbationTask[];
    },

    async toggleTask(taskId: string, isCompleted: boolean) {
        if (!supabase) return;
        const { error } = await supabase
            .from('probation_tasks')
            .update({ 
                is_completed: isCompleted, 
                completed_at: isCompleted ? new Date().toISOString() : null 
            })
            .eq('id', taskId)
            .eq('org_id', getOrgId());
        if (error) throw error;
    },

    async updateProbationRecord(id: string, updates: Partial<ProbationRecord>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('probation_records')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as ProbationRecord;
    }
};

// API: Test Center
export const testApi = {
    async getQuestions() {
        if (!supabase) return [];
        const orgId = getOrgId();
        let query = supabase
            .from('test_questions')
            .select('*');
        
        if (orgId) {
            query = query.eq('org_id', orgId);
        }
        
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data as TestQuestion[];
    },
    async createQuestion(question: Partial<TestQuestion>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_questions')
            .insert(withOrg(question))
            .select()
            .single();
        if (error) throw error;
        return data as TestQuestion;
    },
    async getTemplates() {
        if (!supabase) return [];
        const orgId = getOrgId();
        let query = supabase
            .from('test_templates')
            .select('*');
            
        if (orgId) {
            query = query.eq('org_id', orgId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data as TestTemplate[];
    },
    async createTemplate(template: Partial<TestTemplate>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_templates')
            .insert(withOrg(template))
            .select()
            .single();
        if (error) throw error;
        return data as TestTemplate;
    },
    async updateQuestion(id: string, updates: Partial<TestQuestion>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_questions')
            .update(updates)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as TestQuestion;
    },
    async deleteQuestion(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('test_questions').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    },
    async updateTemplate(id: string, updates: Partial<TestTemplate>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_templates')
            .update(updates)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as TestTemplate;
    },
    async deleteTemplate(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('test_templates').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    },
    async getAllTemplates() {
        if (!supabase) return [];
        const orgId = getOrgId();
        let query = supabase
            .from('test_templates')
            .select('*');
            
        if (orgId) {
            query = query.eq('org_id', orgId);
        }

        const { data, error } = await query.order('name', { ascending: true });
        if (error) throw error;
        return data as TestTemplate[];
    },
    async createAttempt(attempt: Partial<TestAttempt>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_attempts')
            .insert(attempt)
            .select()
            .single();
        if (error) throw error;
        return data as TestAttempt;
    },
    async assignTest(candidateId: string, templateId: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_attempts')
            .insert(withOrg({
                candidate_id: candidateId,
                template_id: templateId,
                status: 'Pending'
            }))
            .select()
            .single();
        if (error) throw error;
        return data as TestAttempt;
    },
    async getAttempt(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_attempts')
            .select('*, template:test_templates(*), candidate:candidates(*)')
            .eq('id', id)
            .single();
        if (error) throw error;
        
        // Lấy danh sách câu hỏi cụ thể
        if (data && data.template && data.template.questions) {
            const { data: questions, error: qError } = await supabase
                .from('test_questions')
                .select('*')
                .in('id', data.template.questions);
            if (qError) throw qError;
            data.questions = questions;
        }
        
        return data as (TestAttempt & { template: TestTemplate, questions: TestQuestion[] });
    },
    async updateAttemptStatus(id: string, status: string, score?: number, answers?: any) {
        if (!supabase) return null;
        const updateData: any = { status };
        if (score !== undefined) updateData.score = score;
        if (answers !== undefined) updateData.answers = answers;
        if (status === 'In Progress') updateData.started_at = new Date().toISOString();
        if (status === 'Completed') updateData.completed_at = new Date().toISOString();

        const { data, error } = await supabase
            .from('test_attempts')
            .update(updateData)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as TestAttempt;
    },
    async getAttemptsByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('test_attempts')
            .select('*, template:test_templates(*)')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as (TestAttempt & { template: TestTemplate })[];
    },
    async getAIInterviews() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('test_attempts')
            .select('*, candidate:candidates(name, email), template:test_templates(name)')
            .eq('type', 'AI_Interview')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as any[];
    },
    async getByInviteToken(token: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_attempts')
            .select('*, candidate:candidates(name, email, resume_text), template:test_templates(*)')
            .eq('invite_token', token)
            .single();
        if (error) return null;

        // Nếu có template, load chi tiết câu hỏi
        if (data && data.template && data.template.questions) {
            const { data: questions, error: qError } = await supabase
                .from('test_questions')
                .select('*')
                .in('id', data.template.questions);
            
            if (!qError && questions) {
                // Sắp xếp lại theo đúng thứ tự trong mảng ID gốc
                const sortedQuestions = data.template.questions.map((id: string) => 
                    questions.find((q: any) => q.id === id)
                ).filter(Boolean);
                data.template.questions = sortedQuestions;
            }
        }

        return data as any;
    }
};

// API: Test Sessions (Đợt thi công cộng)
export const testSessionApi = {
    async getAll() {
        if (!supabase) return [];
        const orgId = getOrgId();
        let query = supabase
            .from('test_sessions')
            .select('*, template:test_templates(name)');
            
        if (orgId) {
            query = query.eq('org_id', orgId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data as TestSession[];
    },
    async create(session: Partial<TestSession>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_sessions')
            .insert(withOrg(session))
            .select()
            .single();
        if (error) throw error;
        return data as TestSession;
    },
    async update(id: string, updates: Partial<TestSession>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_sessions')
            .update(updates)
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as TestSession;
    },
    async delete(id: string) {
        if (!supabase) return;
        const { error } = await supabase.from('test_sessions').delete().eq('id', id).eq('org_id', getOrgId());
        if (error) throw error;
    },
    async getSession(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('test_sessions')
            .select('*, template:test_templates(*)')
            .eq('id', id)
            .eq('org_id', getOrgId())
            .single();
        if (error) throw error;
        
        // Populate questions for the template
        if (data && data.template && data.template.questions) {
            const { data: questions, error: qError } = await supabase
                .from('test_questions')
                .select('*')
                .in('id', data.template.questions);
            if (qError) throw qError;
            data.template.questions = questions;
        }

        return data as (TestSession & { template: TestTemplate & { questions: TestQuestion[] } });
    }
};

export const careersApi = {
    async getPublicJobs(orgId?: string) {
        if (!supabase) return [];
        let query = supabase
            .from('tickets')
            .select('*')
            .eq('is_public', true)
            .eq('status', 'Approved');
            
        if (orgId) {
            query = query.eq('org_id', orgId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data as Ticket[];
    },

    async getCompanyBySlug(slug: string) {
        if (!supabase) return null;
        // Sử dụng select cụ thể để an toàn hơn với schema cache
        const { data, error } = await supabase
            .from('organizations')
            .select('id, name, slug, owner_email, created_at')
            .eq('slug', slug)
            .single();
            
        if (error) {
            console.error("Lỗi khi tìm công ty theo slug:", error);
            return null;
        }
        return data;
    },

    async lookupApplications(email: string, phone: string, orgId: string) {
        if (!supabase) return [];
        
        // 1. Tìm ứng viên theo email/sđt trong tổ chức này
        // Lưu ý: bảng candidates có thể không có org_id trực tiếp mà thông qua applications
        // Nhưng trong thiết kế v8, thường có org_id. Nếu không có, ta check qua applications.
        
        // Xây dựng câu truy vấn OR một cách an toàn
        const filters = [];
        if (email?.trim()) filters.push(`email.eq.${email.trim()}`);
        if (phone?.trim()) filters.push(`phone.eq.${phone.trim()}`);
        
        if (filters.length === 0) return [];

        const { data: candidates, error: candError } = await supabase
            .from('candidates')
            .select('id, name, email, phone')
            .or(filters.join(','));
            
        if (candError) {
            console.error("Supabase Candidate Lookup Error:", candError);
            throw candError;
        }
        
        if (!candidates || candidates.length === 0) return [];
        
        const candidateIds = candidates.map(c => c.id);

        // 2. Lấy danh sách applications thuộc orgId
        const { data: apps, error: appsError } = await supabase
            .from('applications')
            .select(`
                *,
                ticket:tickets(*),
                stage:pipeline_stages(*)
            `)
            .in('candidate_id', candidateIds)
            .eq('org_id', orgId)
            .order('applied_at', { ascending: false });
            
        if (appsError) throw appsError;
        return apps as Application[];
    },

    async getJob(id: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('tickets')
            .select('*')
            .eq('id', id)
            .eq('org_id', getOrgId())
            .single();
        if (error) throw error;
        return data as Ticket;
    },

    async submitApplication(application: {
        name: string;
        email: string;
        phone: string;
        cv_url: string;
        ticket_id: string;
        source: string;
    }) {
        if (!supabase) return null;

        // 1. Lấy thông tin chi tiết từ Ticket
        const { data: ticket, error: ticketError } = await supabase
            .from('tickets')
            .select('position, recruiter_id, project_id')
            .eq('id', application.ticket_id)
            .single();

        if (ticketError) {
            console.error("Lỗi khi lấy thông tin Ticket:", ticketError);
            // Tiếp tục nhưng dùng dữ liệu mặc định nếu lỗi
        }

        // 2. Tạo Candidate mới
        const { data: candidate, error: candidateError } = await supabase
            .from('candidates')
            .insert([{
                name: application.name,
                email: application.email,
                phone: application.phone,
                cv_url: application.cv_url,
                source: application.source,
                status: 'New',
                position: ticket?.position || 'Ứng tuyển trực tuyến'
            }])
            .select()
            .single();

        if (candidateError) throw candidateError;

        // 3. Tạo Application liên kết
        await supabase.from('applications').insert([withOrg({
            candidate_id: candidate.id,
            ticket_id: application.ticket_id,
            project_id: ticket?.project_id || null, // Lưu project_id vào đây thay vì bảng candidates
            status: 'New',
            source: application.source
        })]);

        // 4. Ghi log hoạt động
        await supabase.from('activity_logs').insert([withOrg({
            candidate_id: candidate.id,
            action: 'ONLINE_APPLY',
            context: { 
                ticket_id: application.ticket_id, 
                source: application.source,
                project_id: ticket?.project_id
            }
        })]);

        return candidate as Candidate;
    },

    async getCandidateByToken(token: string) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('candidates')
            .select('*')
            .eq('application_token', token)
            .eq('org_id', getOrgId())
            .single();
        if (error) throw error;
        return data as Candidate;
    }
};

export const storageApi = {
    async uploadCV(file: File) {
        return this.uploadFile(file, 'candidates_cv', 'cvs');
    },

    async uploadFile(file: File, bucket: string, folder: string = 'uploads') {
        if (!supabase) return null;
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        const filePath = `${folder}/${fileName}`;

        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(filePath, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(filePath);

        return {
            url: publicUrl,
            filename: file.name,
            size: file.size,
            path: filePath
        };
    }
};

export const chatApi = {
    // Session Management (Slot-filling)
    async getSession(userId: string) {
        if (!supabase) return null;
        const { data } = await supabase
            .from('chat_sessions')
            .select('*')
            .eq('user_id', userId)
            .single();
        return data;
    },
    async saveSession(session: any) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('chat_sessions')
            .upsert(session)
            .select()
            .single();
        if (error) throw error;
        return data;
    },
    async deleteSession(userId: string) {
        if (!supabase) return;
        await supabase.from('chat_sessions').delete().eq('user_id', userId);
    },

    // Unified Inbox (Phase 15)
    async getConversations(source?: string) {
        if (!supabase) return [];
        let query = supabase.from('social_conversations').select('*').eq('org_id', getOrgId()).order('last_message_at', { ascending: false });
        if (source && source !== 'All') {
            query = query.eq('source', source);
        }
        const { data, error } = await query;
        if (error) throw error;
        return data as SocialConversation[];
    },

    async getMessages(conversationId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('social_messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });
        if (error) throw error;
        return data as SocialMessage[];
    },

    async sendMessage(message: Partial<SocialMessage>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('social_messages')
            .insert(withOrg(message))
            .select()
            .single();
        if (error) throw error;

        // Cập nhật last_message ở conversation
        await supabase
            .from('social_conversations')
            .update({ 
                last_message: message.text, // Fixed field name to 'text' instead of 'content'
                last_message_at: new Date().toISOString() 
            })
            .eq('id', message.conversation_id)
            .eq('org_id', getOrgId());

        return data as SocialMessage;
    }
};

export const socialApi = {
    async getPosts() {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('social_posts')
            .select('*')
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as SocialPost[];
    },

    async createPost(post: Partial<SocialPost>) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('social_posts')
            .insert(withOrg(post))
            .select()
            .single();
        if (error) throw error;
        return data as SocialPost;
    },

    async updatePostStatus(id: string, status: 'Draft' | 'Scheduled' | 'Published') {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('social_posts')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data as SocialPost;
    },

    async getAccounts(): Promise<SocialAccount[]> {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('social_accounts')
            .select('*')
            .eq('org_id', getOrgId());
        if (error) throw error;
        return data as SocialAccount[];
    },

    async getConversations(accountId?: string): Promise<SocialConversation[]> {
        if (!supabase) return [];
        let query = supabase
            .from('social_conversations')
            .select('*')
            .eq('org_id', getOrgId())
            .order('updated_at', { ascending: false });
        
        if (accountId) query = query.eq('account_id', accountId);
        
        const { data, error } = await query;
        if (error) throw error;
        return data as SocialConversation[];
    },

    async getMessages(conversationId: string): Promise<SocialMessage[]> {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('social_messages')
            .select('*')
            .eq('org_id', getOrgId())
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });
        if (error) throw error;
        return data as SocialMessage[];
    },

    async sendMessage(conversationId: string, text: string, accountId: string, externalId: string) {
        if (!supabase) return null;
        
        // Save to local DB
        const { data, error } = await supabase
            .from('social_messages')
            .insert(withOrg({
                conversation_id: conversationId,
                sender_id: accountId,
                text,
                is_from_me: true,
                is_read: true
            }))
            .select()
            .single();
        
        if (error) throw error;

        // Update conversation last message
        await supabase
            .from('social_conversations')
            .update({ 
                last_message: text, 
                updated_at: new Date().toISOString() 
            })
            .eq('id', conversationId);

        return data as SocialMessage;
    },

    async assignConversation(conversationId: string, userId: string | null) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('social_conversations')
            .update({ assigned_to: userId })
            .eq('id', conversationId)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async linkToCandidate(conversationId: string, candidateId: string | null) {
        if (!supabase) return null;
        const { data, error } = await supabase
            .from('social_conversations')
            .update({ candidate_id: candidateId })
            .eq('id', conversationId)
            .eq('org_id', getOrgId())
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};

export const votingApi = {
    async getVotesByCandidate(candidateId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('candidate_votes')
            .select('*, voter:profiles(full_name, username)')
            .eq('candidate_id', candidateId)
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data as any[];
    },

    async castVote(voteData: {
        candidate_id: string;
        voter_id: string;
        verdict: 'Strong Hire' | 'Hire' | 'Leaning No' | 'No Hire';
        comment?: string;
    }) {
        if (!supabase) return null;
        
        const { data, error } = await supabase
            .from('candidate_votes')
            .upsert(withOrg({
                ...voteData,
                updated_at: new Date().toISOString()
            }), {
                onConflict: 'candidate_id,voter_id'
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};

export const linkedinApi = {
    async syncProfile(candidateId: string, linkedinData: any) {
        if (!supabase) return null;
        
        const { data, error } = await supabase
            .from('candidates')
            .update({
                experience: linkedinData.experience,
                school: linkedinData.education?.[0]?.school,
                major: linkedinData.education?.[0]?.major,
                skills: linkedinData.skills?.join(', '),
                linkedin_url: linkedinData.url,
                is_linkedin_synced: true,
                synced_at: new Date().toISOString()
            })
            .eq('id', candidateId)
            .select()
            .single();
            
        if (error) throw error;
        return data;
    },
    
    async getProfileByUrl(url: string) {
        // Mock profile extraction
        return {
            name: "LinkedIn Member",
            experience: "Senior Software Engineer at TalentOS",
            education: [{ school: "National University", major: "Computer Science" }],
            skills: ["React", "AI", "Node.js"],
            url: url
        };
    }
};

// API: Quản lý Chi phí Tuyển dụng (Recruitment Costs)
export const costApi = {
    async getByTicket(ticketId: string) {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('ticket_costs')
            .select('*')
            .eq('ticket_id', ticketId)
            .eq('org_id', getOrgId())
            .order('created_at', { ascending: true });
        if (error) throw error;
        return data;
    },

    async saveCosts(ticketId: string, costs: { source_name: string, amount: number, description?: string }[]) {
        if (!supabase) return;
        const orgId = getOrgId();
        
        // 1. Xóa các chi phí cũ của ticket này (để sync lại)
        await supabase
            .from('ticket_costs')
            .delete()
            .eq('ticket_id', ticketId)
            .eq('org_id', orgId);

        // 2. Insert chi phí mới
        if (costs.length > 0) {
            const { error } = await supabase
                .from('ticket_costs')
                .insert(costs.map(c => withOrg({ ...c, ticket_id: ticketId })));
            if (error) throw error;
        }
    },

    async getOrgSummary() {
        if (!supabase) return { total: 0, bySource: [] as any[] };
        const { data, error } = await supabase
            .from('ticket_costs')
            .select('source_name, amount')
            .eq('org_id', getOrgId());
        
        if (error) throw error;
        
        const total = data.reduce((acc, c) => acc + (c.amount || 0), 0);
        const sourceMap: Record<string, number> = {};
        data.forEach(c => {
            sourceMap[c.source_name] = (sourceMap[c.source_name] || 0) + c.amount;
        });
        
        return {
            total,
            bySource: Object.entries(sourceMap).map(([name, value]) => ({ name, value }))
        };
    }
};

// API: Quản lý tổ chức (SaaS Core)
export const orgApi = {
    async create(name: string, ownerEmail: string) {
        if (!supabase) return null;
        
        // 1. Tạo organization
        const { data: org, error: orgError } = await supabase
            .from('organizations')
            .insert({ name, owner_email: ownerEmail })
            .select()
            .single();
            
        if (orgError) throw orgError;
        
        // 2. Thêm owner vào thành viên
        const { error: memberError } = await supabase
            .from('organization_members')
            .insert({
                org_id: org.id,
                email: ownerEmail,
                role: 'owner'
            });
            
        if (memberError) throw memberError;
        
        return org;
    },

    async inviteMember(email: string, role: string) {
        if (!supabase) return null;
        const orgId = getOrgId();
        if (!orgId) throw new Error("Chưa xác định tổ chức.");
        
        const { data, error } = await supabase
            .from('organization_members')
            .insert({
                org_id: orgId,
                email,
                role
            })
            .select()
            .single();
            
        if (error) throw error;
        return data;
    },

    async getMembers() {
        if (!supabase) return [];
        const orgId = getOrgId();
        if (!orgId) return [];
        
        const { data, error } = await supabase
            .from('organization_members')
            .select('*')
            .eq('org_id', orgId)
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        return data;
    },

    async revokeMember(id: string) {
        if (!supabase) return;
        const orgId = getOrgId();
        const { error } = await supabase
            .from('organization_members')
            .delete()
            .eq('id', id)
            .eq('org_id', orgId);
        if (error) throw error;
    },

    async getDetails() {
        if (!supabase) return null;
        const orgId = getOrgId();
        if (!orgId) return null;
        
        const { data, error } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', orgId)
            .single();
            
        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }
        return data;
    },
    async updateSlug(slug: string) {
        if (!supabase) return null;
        const orgId = getOrgId();
        if (!orgId) throw new Error("Chưa xác định tổ chức.");
        
        const { data, error } = await supabase
            .from('organizations')
            .update({ slug })
            .eq('id', orgId)
            .select()
            .maybeSingle();
            
        if (error) throw error;
        
        // Nếu không có bản ghi nào được update (data === null), ta có thể chọn tạo mới hoặc bỏ qua
        // Ở đây để an toàn, ta trả về null nếu không tìm thấy để UI xử lý tiếp.
        return data;
        return data;
    }
};




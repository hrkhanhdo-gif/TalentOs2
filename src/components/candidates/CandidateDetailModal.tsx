'use client';

import React, { useState, useEffect } from 'react';
import { 
    X, User, Briefcase, Calendar, Clock, 
    Download, Edit, RefreshCcw, Save, Plus, 
    TrendingUp, AlertTriangle, Search, Eye, Video, Mail, Loader2, Star,
    BrainCircuit, CheckCircle2, Target, Send, Link as LinkIcon, Zap, Phone, MapPin, Globe, Linkedin, Facebook, Github, FileText, Trash2, AlertCircle, MoreHorizontal, ExternalLink, ChevronRight, Layout, List, Share2, Printer, ArrowUpRight, HelpCircle, BookOpen, ShieldCheck, UserCheck, Users, Brain, Files
} from 'lucide-react';
import { Candidate, Evaluation, Profile, Interview, TestAttempt, TestTemplate, ActivityLog, ScorecardTemplate, OnboardingProcess, ProbationRecord, Application } from '@/lib/types';
import { scheduleInterviewAction } from '@/app/actions/calendar';
import { supabase, activityApi, profileApi, evaluationApi, candidateApi, interviewApi, testApi, scorecardApi, emailApi, ticketApi, hrisApi, companyApi, recruiterApi, applicationApi, offerApi, votingApi, sourcesApi, projectApi } from '@/lib/database';
import { addCandidateNoteAction } from '@/app/actions/notes';
import { processCandidateRanking, sendCandidateEmail } from '@/app/actions/email';
import { approveOfferAction, rejectOfferAction } from '@/app/actions/offer';
import toast from 'react-hot-toast';
import { OfferModal } from '../offers/OfferModal';
import VotingSystem from './VotingSystem';
import OfferLetterPreview from '../offers/OfferLetterPreview';
import SendTestModal from './SendTestModal';
import OnboardingTab from './OnboardingTab';
import ProbationTab from './ProbationTab';
import { DocumentEditorModal } from '../documents/DocumentEditorModal';

const DOCUMENT_TEMPLATES = {
    PROBATION_CONTRACT: `
        <h1 style="text-align: center; color: #1e293b; font-size: 24pt;">HỢP ĐỒNG THỬ VIỆC</h1>
        <p style="text-align: center; color: #64748b; font-style: italic;">Số: ....../HĐTV-TO-{{date}}</p>
        <br/>
        <p>Hôm nay, ngày {{date}}, tại Văn phòng Công ty TalentOS,</p>
        <p>Chúng tôi gồm:</p>
        <p><strong>BÊN THUÊ LAO ĐỘNG (BÊN A): CÔNG TY CÔNG NGHỆ TALENTOS</strong></p>
        <p>Địa chỉ: Tầng 12, Tòa nhà Innovation, TP. Hồ Chí Minh</p>
        <p>Người đại diện: <strong>Ông Trung Khánh</strong>  Chức vụ: <strong>Giám đốc Điều hành</strong></p>
        <br/>
        <p><strong>BÊN NGƯỜI LAO ĐỘNG (BÊN B): Ông/Bà {{name}}</strong></p>
        <p>Email: {{email}} | Điện thoại: {{phone}}</p>
        <p>Học vấn: {{school}} - Chuyên ngành: {{major}}</p>
        <br/>
        <p>Hai bên thỏa thuận ký kết Hợp đồng thử việc với các điều khoản sau:</p>
        <p><strong>Điều 1: Vị trí công việc và thời gian thử việc</strong></p>
        <p>- Vị trí công tác: <strong>{{position}}</strong></p>
        <p>- Thời gian thử việc: 02 tháng kể từ ngày bắt đầu nhận việc.</p>
        <p>- Mô tả công việc: Thực hiện các nhiệm vụ chuyên môn theo bảng mô tả công việc của vị trí {{position}}.</p>
        <br/>
        <p><strong>Điều 2: Quyền lợi và nghĩa vụ của người lao động</strong></p>
        <p>- Mức lương thử việc: 85% mức lương chính thức.</p>
        <p>- Được trang bị các công cụ làm việc cần thiết (Laptop, phần mềm).</p>
        <br/>
        <p style="text-align: right;"><em>TP. Hồ Chí Minh, ngày {{date}}</em></p>
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <td style="width: 50%; text-align: center;"><strong>ĐẠI DIỆN BÊN A</strong></td>
                <td style="width: 50%; text-align: center;"><strong>NGƯỜI LAO ĐỘNG</strong></td>
            </tr>
            <tr>
                <td style="height: 100px;"></td>
                <td style="height: 100px;"></td>
            </tr>
            <tr>
                <td style="text-align: center;">(Ký và ghi rõ họ tên)</td>
                <td style="text-align: center;">{{name}}</td>
            </tr>
        </table>
    `,
    NDA: `
        <h1 style="text-align: center; color: #1e293b; font-size: 24pt;">THỎA THUẬN BẢO MẬT THÔNG TIN (NDA)</h1>
        <p style="text-align: center;">(Dành cho nhân sự vị trí {{position}})</p>
        <br/>
        <p>Thỏa thuận này được lập giữa Công ty TalentOS và <strong>Ông/Bà {{name}}</strong>.</p>
        <br/>
        <p><strong>1. Định nghĩa thông tin bảo mật:</strong> Bao gồm nhưng không giới hạn ở mã nguồn, dữ liệu khách hàng, chiến lược kinh doanh và các bí mật công nghệ của TalentOS.</p>
        <p><strong>2. Cam kết:</strong> Bên nhận thông tin cam kết tuyệt đối không tiết lộ, sao chép hoặc sử dụng thông tin bảo mật cho bất kỳ mục đích nào khác ngoài công việc được giao.</p>
        <p><strong>3. Hiệu lực:</strong> Thỏa thuận có hiệu lực kể từ ngày ký và tiếp tục có hiệu lực ngay cả sau khi chấm dứt hợp đồng lao động.</p>
        <br/>
        <p>Người cam kết:</p>
        <br/>
        <p><strong>{{name}}</strong></p>
    `,
    EVALUATION: `
        <h1 style="text-align: center; color: #059669; font-size: 20pt;">PHIẾU ĐÁNH GIÁ ỨNG VIÊN CHUYÊN SÂU</h1>
        <hr/>
        <p><strong>Ứng viên:</strong> {{name}}</p>
        <p><strong>Vị trí ứng tuyển:</strong> {{position}}</p>
        <p><strong>Ngày đánh giá:</strong> {{date}}</p>
        <br/>
        <table style="width: 100%; border: 1px solid #e2e8f0; border-collapse: collapse;">
            <tr style="background-color: #f8fafc;">
                <th style="padding: 10px; border: 1px solid #e2e8f0; text-align: left;">Tiêu chí</th>
                <th style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">Điểm (1-5)</th>
                <th style="padding: 10px; border: 1px solid #e2e8f0; text-align: left;">Nhận xét</th>
            </tr>
            <tr>
                <td style="padding: 10px; border: 1px solid #e2e8f0;">Kỹ năng chuyên môn</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
            </tr>
            <tr>
                <td style="padding: 10px; border: 1px solid #e2e8f0;">Kỹ năng giao tiếp</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
            </tr>
            <tr>
                <td style="padding: 10px; border: 1px solid #e2e8f0;">Độ phù hợp văn hóa</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
                <td style="padding: 10px; border: 1px solid #e2e8f0;"></td>
            </tr>
        </table>
        <br/>
        <p><strong>Kết luận cuối cùng:</strong> ............................................................</p>
        <p><strong>Người đánh giá:</strong> ............................................................</p>
    `
};

interface CandidateDetailModalProps {
    candidate: Candidate;
    onClose: () => void;
    isOpen?: boolean;
}

export default function CandidateDetailModal({ candidate, onClose, isOpen }: CandidateDetailModalProps) {
    const [activeTab, setActiveTab] = useState<'info' | 'applications' | 'resume' | 'interview' | 'test' | 'notes' | 'emails' | 'onboarding' | 'probation' | 'documents'>('info');
    const [isScheduling, setIsScheduling] = useState(false);
    const [logs, setLogs] = useState<any[]>([]);
    const [newNote, setNewNote] = useState('');
    const [isSavingNote, setIsSavingNote] = useState(false);
    
    // Suggestion / Mention State
    const [showMentionList, setShowMentionList] = useState(false);
    const [mentionQuery, setMentionQuery] = useState('');
    const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
    const [mentionUsers, setMentionUsers] = useState<Profile[]>([]);
    const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
    
    // Test Center states
    const [attempts, setAttempts] = useState<TestAttempt[]>([]);
    const [templates, setTemplates] = useState<TestTemplate[]>([]);
    const [isAssigningTest, setIsAssigningTest] = useState(false);
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [isTalentPool, setIsTalentPool] = useState(candidate.is_talent_pool || false);
    const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
    
    // Phase 12 Interview states
    const [addresses, setAddresses] = useState<any[]>([]);
    const [recruiters, setRecruiters] = useState<any[]>([]);
    const [interviewers, setInterviewers] = useState<Profile[]>([]);
    const [applications, setApplications] = useState<Application[]>([]);
    const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
    const [emailLogs, setEmailLogs] = useState<any[]>([]);
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [allTickets, setAllTickets] = useState<Ticket[]>([]); // NEW
    const [allSources, setAllSources] = useState<any[]>([]); // NEW
    const [allProjects, setAllProjects] = useState<Project[]>([]); // NEW
    const [uniqueDepartments, setUniqueDepartments] = useState<string[]>([]); // NEW
    
    // Editing states
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Candidate>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [pendingOffer, setPendingOffer] = useState<any>(null);
    const [isLoadingOffer, setIsLoadingOffer] = useState(false);
    const [approvalNotes, setApprovalNotes] = useState('');
    const [showOfferPreview, setShowOfferPreview] = useState(false);
    const [isSendTestModalOpen, setIsSendTestModalOpen] = useState(false);
    const [isSyncingLinkedIn, setIsSyncingLinkedIn] = useState(false);
    const [candidateDocs, setCandidateDocs] = useState<any[]>([]);
    const [isDocLoading, setIsDocLoading] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<{ name: string, url: string, initialContent?: string } | null>(null);

    const handleToggleTalentPool = async () => {
        try {
            const newState = !isTalentPool;
            const updated = await candidateApi.updateTalentPoolStatus(candidate.id, newState);
            if (updated) {
                setIsTalentPool(newState);
                toast.success(newState ? "Đã đưa ứng viên vào Talent Pool!" : "Đã gỡ ứng viên khỏi Talent Pool");
            }
        } catch (error) {
            toast.error("Lỗi cập nhật Talent Pool");
        }
    };

    useEffect(() => {
        loadEvaluations();
        loadLogs();
        loadUsers();
        loadAttempts();
        loadTemplates();
        loadRecruiters();
        loadAddresses();
        loadApplications();
        loadEmailLogs();
        loadPendingOffer();
        loadCandidateDocs();
        loadAllTickets(); // NEW
        loadAllSources(); // NEW
        loadAllProjects(); // NEW
        if (candidate.is_talent_pool !== undefined) {
            setIsTalentPool(candidate.is_talent_pool);
        }
    }, [candidate.id, candidate.is_talent_pool]);

    const loadPendingOffer = async () => {
        setIsLoadingOffer(true);
        try {
            const offers = await offerApi.getByCandidate(candidate.id);
            const pending = offers.find(o => o.status === 'Pending Approval' || o.status === 'Approved' || o.status === 'Rejected');
            setPendingOffer(pending || null);
        } catch (error) {
            console.error("Error loading offer:", error);
        } finally {
            setIsLoadingOffer(false);
        }
    };

    const handleApproveOffer = async () => {
        if (!pendingOffer) return;
        const loadingToast = toast.loading("Đang phê duyệt Offer...");
        try {
            const res = await approveOfferAction(pendingOffer.id, candidate.recruiter || '', candidate.name, approvalNotes);
            if (res.success) {
                toast.success("Đã phê duyệt Offer thành công!", { id: loadingToast });
                loadPendingOffer();
                loadLogs();
            } else {
                toast.error(res.message, { id: loadingToast });
            }
        } catch (error) {
            toast.error("Lỗi khi phê duyệt", { id: loadingToast });
        }
    };

    const handleRejectOffer = async () => {
        if (!pendingOffer || !approvalNotes) {
            toast.error("Vui lòng nhập lý do từ chối");
            return;
        }
        const loadingToast = toast.loading("Đang từ chối Offer...");
        try {
            const res = await rejectOfferAction(pendingOffer.id, candidate.recruiter || '', candidate.name, approvalNotes);
            if (res.success) {
                toast.success("Đã từ chối Offer.", { id: loadingToast });
                loadPendingOffer();
                loadLogs();
            } else {
                toast.error(res.message, { id: loadingToast });
            }
        } catch (error) {
            toast.error("Lỗi khi từ chối", { id: loadingToast });
        }
    };

    const loadRecruiters = async () => {
        try {
            const data = await recruiterApi.getAll();
            setRecruiters(data || []);
        } catch (error) {
            console.error("Failed to load recruiters");
        }
    };

    const loadAddresses = async () => {
        try {
            const data = await companyApi.getAddresses();
            setAddresses(data || []);
        } catch (error) {
            console.error("Failed to load addresses");
        }
    };

    const loadAttempts = async () => {
        try {
            const data = await testApi.getAttemptsByCandidate(candidate.id);
            if (data) setAttempts(data);
        } catch (error) {
            console.error("Failed to load test attempts");
        }
    };

    const loadApplications = async () => {
        try {
            const data = await applicationApi.getByCandidate(candidate.id);
            setApplications(data || []);
            if (data && data.length > 0) {
                setSelectedApplicationId(data[0].id);
            }
        } catch (error) {
            console.error("Failed to load applications");
        }
    };

    const loadTemplates = async () => {
        try {
            const data = await testApi.getTemplates();
            setTemplates(data);
        } catch (error) {
            console.error("Failed to load templates");
        }
    };

    const handleAssignTest = async () => {
        if (!selectedTemplateId) return;
        setIsAssigningTest(true);
        try {
            await testApi.assignTest(candidate.id, selectedTemplateId);
            toast.success("Đã gán đề thi cho ứng viên!");
            loadAttempts();
            setSelectedTemplateId('');
        } catch (error) {
            toast.error("Lỗi khi gán đề thi");
        } finally {
            setIsAssigningTest(false);
        }
    };

    const loadEvaluations = async () => {
        try {
            const data = await evaluationApi.getByCandidate(candidate.id);
            setEvaluations(data || []);
        } catch (error) {
            console.error("Failed to load evaluations");
        }
    };

    const loadLogs = async () => {
        try {
            // Lọc log theo ứng viên VÀ application (nếu có)
            const data = await activityApi.getByCandidate(candidate.id);
            setLogs(data || []);
        } catch (error) {
            console.error("Failed to load activities");
        }
    };

    const loadAllTickets = async () => {
        try {
            const data = await ticketApi.getAll();
            setAllTickets(data || []);
            
            // Trích xuất phòng ban duy nhất từ Tickets + Projects + Hardcoded list
            const ticketDepts = (data || []).map(t => t.department).filter(Boolean);
            const standardDepts = ['Human Resources', 'Phòng Kỹ thuật', 'Phòng Tuyển dụng', 'Phòng Kinh doanh', 'Phòng Marketing', 'Phòng Kế toán', 'Phòng Hành chính'];
            
            const depts = Array.from(new Set([...ticketDepts, ...standardDepts])) as string[];
            setUniqueDepartments(depts.sort());
        } catch (error) {
            console.error("Failed to load tickets");
        }
    };

    const loadAllSources = async () => {
        try {
            const data = await sourcesApi.getAll();
            setAllSources(data || []);
        } catch (error) {
            console.error("Failed to load sources");
        }
    };

    const loadAllProjects = async () => {
        try {
            const data = await projectApi.getAll();
            setAllProjects(data || []);
        } catch (error) {
            console.error("Failed to load projects");
        }
    };

    const loadEmailLogs = async () => {
        try {
            const data = await emailApi.getLogsByCandidate(candidate.id);
            setEmailLogs(data || []);
        } catch (error) {
            console.error("Failed to load email logs");
        }
    };

    const handleSendActionEmail = async (type: 'interview' | 'reject') => {
        setIsSendingEmail(true);
        try {
            const subject = type === 'interview' ? `Thư mời phỏng vấn - ${candidate.name}` : `Thư cảm ơn - ${candidate.name}`;
            const content = type === 'interview' 
                ? `Chào {{candidate_name}}, chúng tôi trân trọng mời bạn tham gia buổi phỏng vấn cho vị trí {{job_position}}...` 
                : `Chào {{candidate_name}}, cảm ơn bạn đã quan tâm đến vị trí {{job_position}}, tuy nhiên...`;

            const result = await sendCandidateEmail({
                candidate_id: candidate.id,
                subject,
                content
            });

            if (result.success) {
                toast.success("Đã gửi email thành công!");
                loadEmailLogs();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("Lỗi khi gửi email.");
        } finally {
            setIsSendingEmail(false);
        }
    };

    const loadUsers = async () => {
        try {
            const data = await profileApi.getAll();
            setUsers(data || []);
            // Filter managers for interviews
            const users = data || [];
            setAllProfiles(users);
            setInterviewers(users.filter((u: Profile) => u.role === 'Manager' || u.role === 'Admin'));
        } catch (error) {
            console.error("Failed to load users for tagging");
        }
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        const cursorPosition = e.target.selectionStart;
        setNewNote(value);

        const lastAtChar = value.lastIndexOf('@', cursorPosition - 1);
        if (lastAtChar !== -1) {
            const query = value.substring(lastAtChar + 1, cursorPosition);
            if (!query.includes(' ')) {
                setMentionQuery(query);
                setShowMentionList(true);
                // Simple positioning
                setMentionPosition({ top: -180, left: 20 }); 
                
                const filtered = allProfiles.filter(u => 
                    (u.full_name?.toLowerCase().includes(query.toLowerCase()) || 
                     u.username?.toLowerCase().includes(query.toLowerCase()))
                );
                setMentionUsers(filtered);
                return;
            }
        }
        setShowMentionList(false);
    };

    const insertMention = (user: Profile) => {
        const lastAtChar = newNote.lastIndexOf('@');
        const before = newNote.substring(0, lastAtChar);
        const after = newNote.substring(lastAtChar + mentionQuery.length + 1);
        const mentionText = `@${user.username || user.full_name?.replace(/\s/g, '_').toLowerCase()} `;
        setNewNote(before + mentionText + after);
        setShowMentionList(false);
    };

    const handleSaveNote = async () => {
        if (!newNote.trim()) return;
        setIsSavingNote(true);
        try {
            const result = await addCandidateNoteAction({
                candidateId: candidate.id,
                content: newNote
            });
            if (result.success) {
                toast.success("Đã lưu ghi chú!");
                setNewNote('');
                loadLogs();
            } else {
                toast.error(result.message || "Lỗi khi lưu.");
            }
        } catch (error) {
            toast.error("Lỗi kết nối.");
        } finally {
            setIsSavingNote(false);
        }
    };

    const [interviewData, setInterviewData] = useState({
        summary: `Phỏng vấn chuyên môn - ${candidate.name}`,
        startTime: '',
        endTime: '',
        description: `Buổi phỏng vấn vị trí ${candidate.position?.includes(':') ? candidate.position.split(':').pop() : (candidate.position || '')} cho ứng viên ${candidate.name}.`,
        location: '',
        type: 'Online' as 'Online' | 'Onsite',
        recruiter_id: '',
        interviewer_ids: [] as string[]
    });

    const handleToggleInterviewer = (id: string) => {
        const current = interviewData.interviewer_ids;
        if (current.includes(id)) {
            setInterviewData({ ...interviewData, interviewer_ids: current.filter(i => i !== id) });
        } else {
            setInterviewData({ ...interviewData, interviewer_ids: [...current, id] });
        }
    };

    const handleSchedule = async () => {
        if (!interviewData.startTime || !interviewData.endTime) {
            toast.error("Vui lòng chọn thời gian phỏng vấn.");
            return;
        }
        setIsScheduling(true);
        try {
            // Get interviewer emails
            const attendeeEmails = interviewers
                .filter(i => interviewData.interviewer_ids.includes(i.id))
                .map(i => i.email);
            
            // Add candidate email
            if (candidate.email) attendeeEmails.push(candidate.email);

            const result = await scheduleInterviewAction({
                candidateId: candidate.id,
                summary: interviewData.summary,
                description: interviewData.description,
                startTime: new Date(interviewData.startTime).toISOString(),
                endTime: new Date(interviewData.endTime).toISOString(),
                attendees: attendeeEmails,
                type: interviewData.type,
                location: interviewData.location,
                // New fields for Phase 12+
                interviewer_ids: interviewData.interviewer_ids,
                recruiter_id: interviewData.recruiter_id,
                application_id: selectedApplicationId || undefined
            });

            if (result.success) {
                toast.success("Đã đặt lịch và tạo Google Meet!");
                loadLogs();
            } else {
                toast.error(result.message || "Lỗi khi đặt lịch.");
            }
        } catch (error) {
            toast.error("Lỗi kết nối máy chủ Google.");
        } finally {
            setIsScheduling(false);
        }
    };

    const handleViewCV = () => {
        if (candidate.cv_url) {
            window.open(candidate.cv_url, '_blank');
        } else {
            toast.error("Không tìm thấy link CV gốc.");
        }
    };

    const handleToggleEdit = () => {
        if (!isEditing) {
            setEditForm(candidate);
        }
        setIsEditing(!isEditing);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // 1. Update Candidate Info
            const { _temp_app_stage, _temp_app_ticket, ...candidateUpdate } = editForm as any;
            const updated = await candidateApi.update(candidate.id, candidateUpdate);
            if (updated) {
                Object.assign(candidate, updated); 
            }

            // 2. Update Application Info (Stage and Ticket)
            if (selectedApplicationId && (_temp_app_stage || _temp_app_ticket)) {
                const appUpdate: any = {};
                // If it's a UUID, it's stage_id, else it's status string
                if (_temp_app_stage) {
                    if (_temp_app_stage.length > 20) {
                        appUpdate.stage_id = _temp_app_stage;
                    } else {
                        appUpdate.status = _temp_app_stage;
                    }
                }
                if (_temp_app_ticket) {
                    appUpdate.ticket_id = _temp_app_ticket;
                }

                const updatedApp = await applicationApi.update(selectedApplicationId, appUpdate);
                if (updatedApp) {
                    // Update local state
                    setApplications(applications.map(a => a.id === selectedApplicationId ? { ...a, ...updatedApp } : a));
                    toast.success("Đã cập nhật trạng thái đơn ứng tuyển!");
                }
            }

            toast.success("Cập nhật hồ sơ thành công!");
            setIsEditing(false);
            loadLogs(); // Refresh timeline
        } catch (error) {
            console.error("Save Error:", error);
            toast.error("Lỗi khi cập nhật hồ sơ");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSyncLinkedIn = async () => {
        if (!candidate.linkedin_url) {
            toast.error("Vui lòng cung cấp link LinkedIn của ứng viên trước.");
            return;
        }
        setIsSyncingLinkedIn(true);
        try {
            const mockData = await linkedinApi.getProfileByUrl(candidate.linkedin_url);
            const updated = await linkedinApi.syncProfile(candidate.id, mockData);
            if (updated) {
                toast.success("Đã đồng bộ thông tin từ LinkedIn!");
                Object.assign(candidate, updated);
            }
        } catch (error) {
            toast.error("Lỗi khi đồng bộ LinkedIn.");
        } finally {
            setIsSyncingLinkedIn(false);
        }
    };

    const loadCandidateDocs = async () => {
        setIsDocLoading(true);
        try {
            const res = await listTalentDocs();
            if (res.success) {
                // Lọc file có tên chứa tên ứng viên cho đơn giản (Phát triển tiếp: search query chính xác hơn)
                const filtered = (res.files || []).filter((f: any) => 
                    f.name.toLowerCase().includes(candidate.name.toLowerCase())
                );
                setCandidateDocs(filtered);
            }
        } catch (error) {
            console.error("Load Candidate Docs Error:", error);
        } finally {
            setIsDocLoading(false);
        }
    };

    const handleCreateCandidateDoc = async (templateName: string, templateKey: string) => {
        // Kiểm tra xem đây có phải mẫu nội bộ không
        const isInternalTemplate = ['PROBATION_CONTRACT', 'NDA', 'EVALUATION'].includes(templateKey);
        
        if (isInternalTemplate) {
            const templateHtml = DOCUMENT_TEMPLATES[templateKey as keyof typeof DOCUMENT_TEMPLATES];
            // Thay thế biến
            const processedHtml = templateHtml
                .replace(/{{name}}/g, candidate.name)
                .replace(/{{position}}/g, candidate.position || 'Nhân viên')
                .replace(/{{date}}/g, new Date().toLocaleDateString('vi-VN'))
                .replace(/{{email}}/g, candidate.email || '')
                .replace(/{{phone}}/g, candidate.phone || '')
                .replace(/{{school}}/g, candidate.school || '')
                .replace(/{{major}}/g, candidate.major || '')
                .replace(/{{experience}}/g, candidate.experience || '');

            setSelectedDoc({ 
                name: `${templateName} - ${candidate.name}`, 
                url: '', 
                initialContent: processedHtml 
            });
            setIsEditorOpen(true);
            toast.success(`Đã chuẩn bị ${templateName} trong Smart Editor!`);
            return;
        }

        const loadingToast = toast.loading(`Đang tạo ${templateName}...`);
        try {
            const { generateDocFromTemplate } = await import('@/app/actions/docs');
            const result = await generateDocFromTemplate({
                templateId: templateKey,
                title: `${templateName} - ${candidate.name} - ${new Date().toLocaleDateString('vi-VN')}`,
                variables: {
                    candidate_name: candidate.name,
                    position: candidate.position || '',
                    email: candidate.email || '',
                    phone: candidate.phone || '',
                    school: candidate.school || '',
                    major: candidate.major || '',
                    experience: candidate.experience || '',
                    applied_date: new Date().toLocaleDateString('vi-VN')
                }
            });

            if (result.success) {
                toast.success(`Đã tạo ${templateName} thành công!`, { id: loadingToast });
                setSelectedDoc({ name: `${templateName} - ${candidate.name}`, url: result.url || '' });
                setIsEditorOpen(true);
                loadCandidateDocs();
            } else {
                toast.error(result.message || "Lỗi khi tạo tài liệu.", { id: loadingToast });
            }
        } catch (error) {
            toast.error("Lỗi hệ thống.", { id: loadingToast });
        }
    };

    const handleExportProfile = () => {
        const text = `
THÔNG TIN ỨNG VIÊN: ${candidate.name}
-------------------------
Vị trí: ${candidate.position?.includes(':') ? candidate.position.split(':').pop() : (candidate.position || '')}
Email: ${candidate.email}
Di động: ${candidate.phone}
-------------------------
Học vấn: ${candidate.school || 'Không rõ'} - ${candidate.major || 'Không rõ'}
Kinh nghiệm: 
${candidate.experience || 'Không có'}
-------------------------
Tổng quan đánh giá (AI):
${candidate.ai_summary || 'Chưa có dữ liệu phân tích'}
        `.trim();
        
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Profile_${candidate.name}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Đã xuất Profile dạng Text.");
    };

    const handleUpdateContract = () => {
        setIsOfferModalOpen(true);
    };

    const tabs = [
        { id: 'info', name: 'Thông tin chung', icon: User },
        { id: 'applications', name: 'Đơn ứng tuyển', icon: Layout },
        { id: 'resume', name: 'Hồ sơ tuyển dụng', icon: Briefcase },
        { id: 'interview', name: 'Lịch hẹn & Đánh giá', icon: Calendar },
        { id: 'probation', name: 'Thử việc', icon: UserCheck },
        { id: 'test', name: 'Test Center', icon: BrainCircuit },
        { id: 'notes', name: 'Ghi chú', icon: Clock },
        { id: 'emails', name: 'Liên lạc', icon: Mail },
        { id: 'documents', name: 'Văn bản', icon: FileText },
        { id: 'onboarding', name: 'Onboarding', icon: ShieldCheck },
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/20">
                {/* Header */}
                <div className="bg-[#10b981] p-6 flex justify-between items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                            <User className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl font-black tracking-tight uppercase">Hồ sơ: {candidate.name}</h2>
                                <button
                                    onClick={handleToggleTalentPool}
                                    title={isTalentPool ? "Gỡ ứng viên khỏi Talent Pool" : "Đưa ứng viên vào Talent Pool"}
                                    className={`p-1.5 rounded-xl transition-all ${isTalentPool ? 'bg-amber-400 text-white shadow-lg shadow-amber-400/50' : 'bg-white/20 text-white/50 hover:bg-white/40 hover:text-white'}`}
                                >
                                    <Star className={`w-4 h-4 ${isTalentPool ? 'fill-current' : ''}`} />
                                </button>
                                {candidate.linkedin_url && (
                                    <button
                                        onClick={handleSyncLinkedIn}
                                        disabled={isSyncingLinkedIn}
                                        title="Đồng bộ thông tin từ LinkedIn"
                                        className="p-1.5 bg-blue-600/40 text-white rounded-xl hover:bg-blue-600 transition-all flex items-center gap-2"
                                    >
                                        {isSyncingLinkedIn ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Linkedin className="w-4 h-4" />}
                                    </button>
                                )}
                            </div>
                            <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest mt-0.5">ID: C177169180{candidate.id.replace(/-/g, '').slice(0, 8)}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs Navigation */}
                <div className="bg-slate-50 px-8 py-3 flex gap-2 border-b border-slate-100 overflow-x-auto whitespace-nowrap custom-scrollbar">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-black transition-all uppercase tracking-widest ${
                                activeTab === tab.id 
                                ? 'bg-white text-blue-600 shadow-xl shadow-blue-500/10' 
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.name}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
                    {activeTab === 'info' && (() => {
                        const selectedApp = applications.find(app => app.id === selectedApplicationId);
                        return (
                            <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
                                {/* Fig 2: Thông tin cá nhân & Học vấn */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                    <div className="space-y-6">
                                        <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                            <div className="w-2 h-10 bg-emerald-500 rounded-full"></div>
                                            THÔNG TIN CÁ NHÂN
                                        </h3>
                                        
                                        {/* Offer Approval Banner */}
                                        {pendingOffer && (
                                            <div className={`p-6 rounded-[2rem] border animate-in slide-in-from-top-4 duration-500 ${
                                                pendingOffer.status === 'Pending Approval' ? 'bg-amber-50 border-amber-100' :
                                                pendingOffer.status === 'Approved' ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'
                                            }`}>
                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                                                            pendingOffer.status === 'Pending Approval' ? 'bg-amber-500' :
                                                            pendingOffer.status === 'Approved' ? 'bg-emerald-500' : 'bg-rose-500'
                                                        }`}>
                                                            {pendingOffer.status === 'Pending Approval' ? <Clock size={24} /> : 
                                                             pendingOffer.status === 'Approved' ? <CheckCircle2 size={24} /> : <X size={24} />}
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                                                TRẠNG THÁI OFFER: {pendingOffer.status === 'Pending Approval' ? 'CHỜ PHÊ DUYỆT' : 
                                                                                pendingOffer.status === 'Approved' ? 'ĐÃ PHÊ DUYỆT' : 'BỊ TỪ CHỐI'}
                                                            </h4>
                                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                                                                Lương gross: {pendingOffer.basic_salary?.toLocaleString()} VNĐ • Ngày nhận việc: {new Date(pendingOffer.onboarding_date).toLocaleDateString('vi-VN')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    
                                                    {pendingOffer.status === 'Pending Approval' && (
                                                        <div className="flex flex-col gap-2">
                                                            <div className="flex gap-2">
                                                                <button 
                                                                    onClick={() => setShowOfferPreview(true)}
                                                                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase hover:bg-slate-50 transition-all flex items-center gap-2"
                                                                >
                                                                    <Eye size={14} /> Xem dự thảo
                                                                </button>
                                                                <input 
                                                                    placeholder="Nhập nhận xét / lý do..."
                                                                    className="px-4 py-2 bg-white border border-amber-200 rounded-xl text-xs font-bold w-48 outline-none focus:ring-2 focus:ring-amber-500/10"
                                                                    value={approvalNotes}
                                                                    onChange={(e) => setApprovalNotes(e.target.value)}
                                                                />
                                                            </div>
                                                            <div className="flex gap-2 justify-end">
                                                                <button onClick={handleApproveOffer} className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200">Phê duyệt</button>
                                                                <button onClick={handleRejectOffer} className="px-4 py-2 bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-rose-600 transition-all shadow-lg shadow-rose-200">Từ chối</button>
                                                            </div>
                                                        </div>
                                                    )}
                                                    
                                                    {pendingOffer.status !== 'Pending Approval' && (
                                                        <div className="flex items-center gap-3">
                                                            <button 
                                                                onClick={() => setShowOfferPreview(true)}
                                                                className="px-6 py-3 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase hover:shadow-lg transition-all flex items-center gap-2"
                                                            >
                                                                <FileText size={16} className="text-blue-500" /> Xem thư mời
                                                            </button>
                                                            {pendingOffer.approval_notes && (
                                                                <div className="max-w-xs text-right">
                                                                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Ghi chú từ Manager:</p>
                                                                    <p className="text-xs font-bold text-slate-600 italic">"{pendingOffer.approval_notes}"</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Team Voting Section */}
                                        <div className="mb-2">
                                            <VotingSystem candidateId={candidate.id} currentUser={candidate} /> 
                                        </div>

                                        <div className="grid grid-cols-1 gap-4">
                                            <InfoField 
                                                label="Họ và tên ứng viên" 
                                                value={isEditing ? editForm.name : candidate.name} 
                                                isEditing={isEditing}
                                                onChange={(val) => setEditForm({...editForm, name: val})}
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giới tính</label>
                                                    {isEditing ? (
                                                        <select 
                                                            value={editForm.gender || ''}
                                                            onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                                                            className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                        >
                                                            <option value="">Chọn giới tính...</option>
                                                            <option value="Nam">Nam</option>
                                                            <option value="Nữ">Nữ</option>
                                                            <option value="Khác">Khác</option>
                                                        </select>
                                                    ) : (
                                                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                            {candidate.gender || 'Chưa cập nhật'}
                                                        </div>
                                                    )}
                                                </div>
                                                <InfoField 
                                                    label="Năm sinh" 
                                                    value={isEditing ? editForm.birth_year : (candidate.birth_year || '---')} 
                                                    isEditing={isEditing}
                                                    type="number"
                                                    onChange={(val) => setEditForm({...editForm, birth_year: parseInt(val)})}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <InfoField 
                                                    label="Số điện thoại" 
                                                    value={isEditing ? editForm.phone : candidate.phone} 
                                                    isEditing={isEditing}
                                                    onChange={(val) => setEditForm({...editForm, phone: val})}
                                                />
                                                <InfoField 
                                                    label="Email liên hệ" 
                                                    value={isEditing ? editForm.email : candidate.email} 
                                                    isEditing={isEditing}
                                                    onChange={(val) => setEditForm({...editForm, email: val})}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                            <div className="w-2 h-10 bg-blue-500 rounded-full"></div>
                                            HỌC VẤN & CHUYÊN MÔN
                                        </h3>
                                        <div className="grid grid-cols-1 gap-4">
                                            <InfoField 
                                                label="Tên trường" 
                                                value={isEditing ? editForm.school : (candidate.school || '---')} 
                                                isEditing={isEditing}
                                                onChange={(val) => setEditForm({...editForm, school: val})}
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <InfoField 
                                                    label="Trình độ học vấn" 
                                                    value={isEditing ? editForm.education_level : (candidate.education_level || '---')} 
                                                    isEditing={isEditing}
                                                    onChange={(val) => setEditForm({...editForm, education_level: val})}
                                                />
                                                <InfoField 
                                                    label="Chuyên ngành" 
                                                    value={isEditing ? editForm.major : (candidate.major || '---')} 
                                                    isEditing={isEditing}
                                                    onChange={(val) => setEditForm({...editForm, major: val})}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kinh nghiệm làm việc</label>
                                                {isEditing ? (
                                                    <textarea 
                                                        value={editForm.experience || ''}
                                                        onChange={(e) => setEditForm({...editForm, experience: e.target.value})}
                                                        className="w-full bg-white border-2 border-emerald-500 rounded-2xl p-4 text-sm font-bold text-slate-600 leading-relaxed min-h-[120px] outline-none"
                                                    />
                                                ) : (
                                                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-600 leading-relaxed min-h-[100px]">
                                                        {candidate.experience || 'Chưa cung cấp tóm tắt kinh nghiệm.'}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Fig 3: Vị trí & Trạng thái */}
                                <div className="space-y-8 pt-10 border-t border-slate-100">
                                    <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <div className="w-2 h-10 bg-amber-500 rounded-full"></div>
                                        VỊ TRÍ & TRẠNG THÁI
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phòng ban</label>
                                            {isEditing ? (
                                                <select 
                                                    value={editForm.department || ''}
                                                    onChange={(e) => setEditForm({...editForm, department: e.target.value})}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn phòng ban...</option>
                                                    {uniqueDepartments.map(dept => (
                                                        <option key={dept} value={dept}>{dept}</option>
                                                    ))}
                                                    <option value="Khác">Khác...</option>
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {candidate.department || '---'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vị trí ứng tuyển</label>
                                            {isEditing ? (
                                                <select 
                                                    value={editForm.position || ''}
                                                    onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn vị trí...</option>
                                                    {(() => {
                                                        const ticketPositions = allTickets.map(t => t.position).filter(Boolean);
                                                        const standardPositions = [
                                                            'Frontend Developer', 'Backend Developer', 'Fullstack Developer', 
                                                            'Mobile Developer', 'UI/UX Designer', 'Product Manager', 
                                                            'QA/QC Engineer', 'DevOps Engineer', 'HR Manager', 
                                                            'HR Executive', 'Recruiter', 'Accountant', 'Sales Executive'
                                                        ];
                                                        return Array.from(new Set([...ticketPositions, ...standardPositions])).sort().map(pos => (
                                                            <option key={pos} value={pos}>{pos}</option>
                                                        ));
                                                    })()}
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {candidate.position || '---'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nhân viên tuyển dụng</label>
                                            {isEditing ? (
                                                <select 
                                                    value={editForm.recruiter || ''}
                                                    onChange={(e) => setEditForm({...editForm, recruiter: e.target.value})}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn nhân viên...</option>
                                                    {recruiters.map(r => (
                                                        <option key={r.id} value={r.name}>{r.name}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {candidate.recruiter || '---'}
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nguồn ứng viên</label>
                                            {isEditing ? (
                                                <select 
                                                    value={editForm.source || ''}
                                                    onChange={(e) => setEditForm({...editForm, source: e.target.value})}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn nguồn...</option>
                                                    {allSources.map(s => (
                                                        <option key={s.id} value={s.name}>{s.name}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {candidate.source || (selectedApp?.source) || '---'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái (Quy trình)</label>
                                            {isEditing ? (
                                                <select 
                                                    value={selectedApp?.stage_id || selectedApp?.status || ''}
                                                    onChange={(e) => {
                                                        if (!selectedApp) return;
                                                        setEditForm({...editForm, _temp_app_stage: e.target.value} as any);
                                                    }}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn trạng thái...</option>
                                                    <option value="Applied">Ứng tuyển (Applied)</option>
                                                    <option value="Screening">Sơ vấn (Screening)</option>
                                                    <option value="Interview">Phỏng vấn (Interview)</option>
                                                    <option value="Offer">Offer</option>
                                                    <option value="Hired">Đã nhận việc (Hired)</option>
                                                    <option value="Rejected">Từ chối (Rejected)</option>
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-black text-blue-600 uppercase">
                                                    {selectedApp?.stage?.name || selectedApp?.status || '---'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tình trạng liên hệ</label>
                                            {isEditing ? (
                                                <select 
                                                    value={editForm.contact_status || ''}
                                                    onChange={(e) => setEditForm({...editForm, contact_status: e.target.value})}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn tình trạng...</option>
                                                    <option value="Mới tiếp nhận">Mới tiếp nhận</option>
                                                    <option value="Đã liên lạc">Đã liên lạc</option>
                                                    <option value="Đang trao đổi">Đang trao đổi</option>
                                                    <option value="Không bắt máy">Không bắt máy</option>
                                                    <option value="Đã kết thúc">Đã kết thúc</option>
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {candidate.contact_status || '---'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thuộc yêu cầu (Ticket)</label>
                                            {isEditing ? (
                                                <select 
                                                    value={selectedApp?.ticket_id || ''}
                                                    onChange={(e) => {
                                                        if (!selectedApp) return;
                                                        setEditForm({...editForm, _temp_app_ticket: e.target.value} as any);
                                                    }}
                                                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none"
                                                >
                                                    <option value="">Chọn Ticket...</option>
                                                    {allTickets.map(t => (
                                                        <option key={t.id} value={t.id}>[{t.id.slice(0,8)}] {t.position}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                    {selectedApp?.ticket_id ? (allTickets.find(t => t.id === selectedApp.ticket_id)?.position || `Ticket #${selectedApp.ticket_id.slice(0,8)}`) : '---'}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vị trí tuyển dụng (Job)</label>
                                            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                {selectedApp?.project?.name || '---'}
                                            </div>
                                        </div>
                                        <InfoField 
                                            label="Lương mong muốn (VNĐ)" 
                                            value={isEditing ? editForm.salary_expectation : (candidate.salary_expectation || '---')} 
                                            isEditing={isEditing}
                                            onChange={(val) => setEditForm({...editForm, salary_expectation: val})}
                                        />

                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày ứng tuyển</label>
                                            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                {selectedApp?.applied_at ? new Date(selectedApp.applied_at).toLocaleDateString('vi-VN') : '---'}
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Người tạo hồ sơ</label>
                                            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                                                {candidate.created_by ? (allProfiles.find(u => u.id === candidate.created_by)?.full_name || candidate.created_by) : 'Hệ thống'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                    {activeTab === 'applications' && (
                        <div className="space-y-8 animate-in slide-in-from-left-4 duration-500">
                            <div className="flex justify-between items-center bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                <div>
                                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Các vị trí đang ứng tuyển</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Ứng viên có thể ứng tuyển nhiều vị trí cùng lúc</p>
                                </div>
                                <button className="bg-indigo-500 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-2 hover:bg-indigo-600">
                                    <Plus size={14} /> Gán vị trí mới
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {applications.map(app => (
                                    <div 
                                        key={app.id}
                                        onClick={() => setSelectedApplicationId(app.id)}
                                        className={`p-6 rounded-[2.5rem] border-2 transition-all cursor-pointer relative group ${selectedApplicationId === app.id ? 'border-emerald-500 bg-blue-50/30' : 'border-slate-100 bg-white hover:border-slate-200 shadow-sm'}`}
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm group-hover:scale-110 transition-transform">
                                                <Target className={selectedApplicationId === app.id ? 'text-emerald-500' : 'text-slate-400'} size={24} />
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                                app.status === 'Hired' ? 'bg-blue-500 text-white' : 
                                                app.status === 'Rejected' ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'
                                            }`}>
                                                {app.status}
                                            </span>
                                        </div>
                                        <h4 className="font-black text-slate-800 text-md uppercase tracking-tight mb-1">{app.project?.name || 'Vị trí chưa xác định'}</h4>
                                        <p className="text-xs font-bold text-slate-400 mb-4 italic">Applied at: {new Date(app.applied_at).toLocaleDateString()}</p>
                                        
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-500 w-1/3"></div>
                                            </div>
                                            <span className="text-[9px] font-black text-slate-400 uppercase">Stage: {app.stage?.name || 'Screening'}</span>
                                        </div>
                                        
                                        {selectedApplicationId === app.id && (
                                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
                                                <CheckCircle2 size={14} />
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {applications.length === 0 && (
                                    <div className="col-span-2 py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center opacity-50">
                                        <Layout className="w-12 h-12 text-slate-300 mb-4" />
                                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Không có dữ liệu đơn ứng tuyển</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'resume' && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500 h-full flex flex-col">
                            <div className="flex-1 flex flex-col items-center justify-center p-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                                    <FileText className="w-12 h-12 text-slate-200" />
                                </div>
                                <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Chưa có bản xem trước CV</p>
                                <div className="flex gap-4 mt-8">
                                    <button onClick={handleViewCV} className="px-8 py-3 bg-white border border-slate-200 rounded-2xl font-black text-xs text-slate-600 hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 uppercase tracking-widest">
                                        <Eye size={16} /> Xem trực tuyến
                                    </button>
                                    <button onClick={handleViewCV} className="px-8 py-3 bg-blue-500 text-white rounded-2xl font-black text-xs hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 flex items-center gap-2 uppercase tracking-widest">
                                        <Download size={16} /> Tải xuống CV gốc
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'interview' && (
                        <div className="space-y-8 animate-in zoom-in-95 duration-500">
                            {/* ĐẶT LỊCH PHỎNG VẤN TRỰC TUYẾN/ONSITE */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <Calendar className="w-4 h-4 text-emerald-500" /> Lên lịch phỏng vấn mới
                                    </h3>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setInterviewData({...interviewData, type: 'Onsite'})}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${interviewData.type === 'Onsite' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200/50' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                        >
                                            Onsite
                                        </button>
                                        <button
                                            onClick={() => setInterviewData({...interviewData, type: 'Online'})}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${interviewData.type === 'Online' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200/50' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                        >
                                            Online
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Bắt đầu</label>
                                        <input 
                                            type="datetime-local" 
                                            value={interviewData.startTime}
                                            onChange={(e) => setInterviewData({...interviewData, startTime: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kết thúc</label>
                                        <input 
                                            type="datetime-local" 
                                            value={interviewData.endTime}
                                            onChange={(e) => setInterviewData({...interviewData, endTime: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                {interviewData.type === 'Onsite' ? (
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Địa điểm / Phòng họp</label>
                                        <select 
                                            value={interviewData.location}
                                            onChange={(e) => setInterviewData({...interviewData, location: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 appearance-none"
                                        >
                                            <option value="">Chọn địa điểm công ty...</option>
                                            {addresses.map(addr => (
                                                <option key={addr.id} value={addr.address}>{addr.address}</option>
                                            ))}
                                            <option value="custom">-- Nhập địa chỉ khác --</option>
                                        </select>
                                        {interviewData.location === 'custom' && (
                                            <input 
                                                type="text" 
                                                placeholder="Nhập địa chỉ cụ thể..."
                                                className="w-full mt-2 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 animate-in fade-in"
                                                onChange={(e) => setInterviewData({...interviewData, location: e.target.value})}
                                            />
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
                                        <Video className="w-5 h-5 text-blue-500 mt-1" />
                                        <div>
                                            <p className="text-[11px] text-blue-700 font-bold leading-relaxed">
                                                Link Google Meet sẽ được tự động tạo và gửi đến email ứng viên sau khi bạn xác nhận đặt lịch.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                            <UserCheck size={12} className="text-emerald-500" /> Người liên hệ (Recruiter)
                                        </label>
                                        <select 
                                            value={interviewData.recruiter_id}
                                            onChange={(e) => setInterviewData({...interviewData, recruiter_id: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none appearance-none"
                                        >
                                            <option value="">Chọn chuyên viên liên hệ...</option>
                                            {recruiters.map(r => (
                                                 <option key={r.id} value={r.id}>{r.name} ({r.role?.includes(':') ? r.role.split(':').pop() : (r.role || 'Recruiter')})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                            <Users size={12} className="text-emerald-500" /> Ban phỏng vấn (Manager)
                                        </label>
                                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 max-h-40 overflow-y-auto space-y-2 text-left">
                                            {interviewers.map(inter => (
                                                <label key={inter.id} className="flex items-center gap-3 p-2 hover:bg-white rounded-xl transition-all cursor-pointer group text-left">
                                                    <input 
                                                        type="checkbox"
                                                        checked={interviewData.interviewer_ids.includes(inter.id)}
                                                        onChange={() => handleToggleInterviewer(inter.id)}
                                                        className="w-4 h-4 rounded-md border-slate-200 text-emerald-500 focus:ring-emerald-500/20"
                                                    />
                                                    <div className="flex flex-col text-left">
                                                        <span className="text-xs font-bold text-slate-700 group-hover:text-blue-600">{inter.full_name}</span>
                                                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{inter.department} - {inter.position?.includes(':') ? inter.position.split(':').pop() : inter.position}</span>
                                                    </div>
                                                </label>
                                            ))}
                                            {interviewers.length === 0 && (
                                                <p className="text-[10px] text-slate-400 font-bold italic p-4 text-center">Không tìm thấy Account có quyền Manager.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    onClick={handleSchedule}
                                    disabled={isScheduling}
                                    className="w-full py-4 bg-blue-500 text-white rounded-2xl font-black text-xs hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 uppercase tracking-widest"
                                >
                                    {isScheduling ? <Loader2 size={16} className="animate-spin" /> : <Calendar size={16} />}
                                    {isScheduling ? 'Đang xử lý...' : 'Xác nhận đặt lịch & Gửi Mail'}
                                </button>
                            </div>

                             <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <Calendar className="w-4 h-4 text-emerald-500" /> Bảng điểm đánh giá Scorecard
                                    </h3>
                                    <div className="flex gap-2">
                                        <select className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-emerald-500/20 outline-none">
                                             <option value="">Chọn Mẫu (Template)...</option>
                                             <option value="1">Đánh giá Kỹ năng Frontend (React)</option>
                                             <option value="2">Đánh giá Văn hóa Công ty (Culture Fit)</option>
                                        </select>
                                        <span className="bg-blue-100 text-blue-600 text-[9px] px-4 py-1.5 rounded-full font-black uppercase tracking-[0.15em] flex items-center">Giai đoạn: Vòng 1</span>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-3xl border border-slate-100">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-900 text-white">
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Tiêu chí</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-center">NV tuyển dụng</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-center">Manager</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Nhận xét</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-50">
                                            {evaluations.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-8 text-center text-xs font-bold text-slate-400 italic">
                                                        Chưa có dữ liệu đánh giá từ Manager cho ứng viên này.
                                                    </td>
                                                </tr>
                                            ) : (
                                                evaluations.map(eva => (
                                                    <ScoreRow key={eva.id} criteria={eva.criteria || 'Kỹ năng chung'} s1={eva.score} s2={eva.score} note={eva.comments || eva.notes || ''} />
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-blue-50/50 p-8 rounded-[2.5rem] border border-emerald-100">
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <TrendingUp size={14} /> Nhận xét tổng quát
                                    </p>
                                    <p className="text-sm text-slate-600 font-bold italic leading-relaxed">"Ứng viên rất tiềm năng, có phong cách làm việc chuyên nghiệp và kinh nghiệm thực chiến dày dặn."</p>
                                </div>
                                <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white flex flex-col justify-center">
                                    <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-4">Trạng thái hiện tại</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-black uppercase tracking-tight text-emerald-400">PASSED - OFFER</span>
                                        <button className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                                            <Edit size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'test' && (
                        <div className="space-y-8 animate-in zoom-in-95 duration-500">
                            {/* Gán bài thi mới banner */}
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-10 rounded-[2.5rem] shadow-xl text-white flex justify-between items-center overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                                    <Brain size={120} />
                                </div>
                                <div className="space-y-4 relative z-10">
                                    <h3 className="text-xl font-black tracking-tight">MỜI LÀM BÀI TEST MỚI</h3>
                                    <p className="text-blue-100 text-xs font-bold max-w-sm">Chọn các đề thi từ thư viện để ứng viên làm bài trực tuyến. Kết quả sẽ được tự động đồng bộ vào hồ sơ.</p>
                                    <button 
                                        onClick={() => setIsSendTestModalOpen(true)}
                                        className="px-8 py-3 bg-white text-blue-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                                    >
                                        <Zap size={16} className="inline mr-2" /> Tạo lời mời ngay
                                    </button>
                                </div>
                                <div className="w-32 h-32 bg-white/10 backdrop-blur-md rounded-full -mr-16 flex items-center justify-center border border-white/20">
                                    <Send size={48} className="text-white/40" />
                                </div>
                            </div>

                            {/* Danh sách bài thi đã gán */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 mb-8">
                                    <BookOpen className="w-4 h-4 text-blue-500" /> Lịch sử làm bài của ứng viên
                                </h3>

                                <div className="space-y-4">
                                    {attempts.length === 0 ? (
                                        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                            <HelpCircle size={40} className="mx-auto mb-4 opacity-10" />
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Chưa có bài kiểm tra nào được gán cho ứng viên này</p>
                                        </div>
                                    ) : (
                                        attempts.map(attempt => (
                                            <div key={attempt.id} className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-xl transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl ${attempt.status === 'Completed' ? 'bg-blue-500 text-white shadow-lg shadow-emerald-500/30' : attempt.status === 'In Progress' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-200 text-slate-400'}`}>
                                                        {attempt.status === 'Completed' ? <Target size={24} /> : <Clock size={24} />}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-slate-900 mb-1">{attempt.template?.name || 'Đề thi đã bị xóa'}</h4>
                                                        <div className="flex gap-3 items-center">
                                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${attempt.status === 'Completed' ? 'bg-blue-100 text-blue-600' : attempt.status === 'In Progress' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>
                                                                {attempt.status}
                                                            </span>
                                                            <span className="text-slate-300">•</span>
                                                            <span className="text-[10px] font-bold text-slate-400">Gán lúc: {new Date(attempt.created_at).toLocaleDateString('vi-VN')}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-10">
                                                    {attempt.status === 'Completed' && (
                                                        <div className="text-right">
                                                            <div className="text-2xl font-black text-slate-900">{attempt.score}<span className="text-slate-300 text-sm">/100</span></div>
                                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm số</div>
                                                        </div>
                                                    )}
                                                    
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                                        <button 
                                                            onClick={() => {
                                                                const url = `${window.location.origin}/test-portal/${attempt.id}`;
                                                                navigator.clipboard.writeText(url);
                                                                toast.success("Đã copy link bài thi!");
                                                            }}
                                                            className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-emerald-500 hover:border-blue-200 transition-all shadow-sm"
                                                            title="Copy link làm bài"
                                                        >
                                                            <LinkIcon size={16} />
                                                        </button>
                                                        {attempt.status === 'Completed' && (
                                                            <button className="p-3 bg-slate-900 text-white rounded-xl hover:bg-blue-500 transition-all shadow-lg" title="Xem chi tiết bài làm">
                                                                <Eye size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <div className="space-y-8 animate-in slide-in-from-top-4 duration-500">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <Clock className="w-4 h-4" /> Dòng thời gian hoạt động & Nhật ký
                                </h3>
                                
                                <div className="space-y-6">
                                    {logs.length === 0 ? (
                                        <div className="p-12 text-center text-slate-300 font-bold uppercase text-[10px] tracking-widest border-2 border-dashed border-slate-50 rounded-[2rem]">
                                            Chưa có ghi nhận hoạt động nào
                                        </div>
                                    ) : (
                                        logs.map(log => (
                                            <HistoryItem 
                                                key={log.id}
                                                user={log.user?.full_name || log.user?.username || 'System'} 
                                                time={new Date(log.created_at).toLocaleString('vi-VN')} 
                                                content={log.action === 'ADD_NOTE' ? log.context?.snippet : `Thực hiện hành động: ${log.action}`} 
                                            />
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4 pt-8 border-t border-slate-100">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <Plus className="w-4 h-4" /> Thêm phản hồi / Ghi chú
                                    </h3>
                                    <span className="text-[10px] font-bold text-slate-400">Gõ @ để nhắc tên người dùng</span>
                                </div>
                                <div className="relative group">
                                    <textarea 
                                        value={newNote}
                                        onChange={handleTextChange}
                                        placeholder="Nhập ghi chú quan trọng... Ví dụ: Cc @binh_hr xem hồ sơ này"
                                        className="w-full h-32 bg-slate-50 border border-slate-100 rounded-[2rem] p-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                    />
                                    
                                    {showMentionList && mentionUsers.length > 0 && (
                                        <div className="absolute bottom-full left-6 mb-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in slide-in-from-bottom-2 duration-200">
                                            <div className="p-3 bg-slate-50 border-b border-slate-100 text-[9px] font-black uppercase text-slate-400 tracking-widest">Gợi ý người dùng</div>
                                            <div className="max-h-48 overflow-y-auto">
                                                {mentionUsers.map(user => (
                                                    <button
                                                        key={user.id}
                                                        onClick={() => insertMention(user)}
                                                        className="w-full flex items-center gap-3 p-3 hover:bg-emerald-50 transition-colors group"
                                                    >
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-black text-xs uppercase group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                                            {user.full_name?.charAt(0) || user.username?.charAt(0)}
                                                        </div>
                                                        <div className="text-left">
                                                            <p className="text-xs font-black text-slate-800">{user.full_name}</p>
                                                            <p className="text-[9px] text-slate-400 font-bold">@{user.username}</p>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <button 
                                        onClick={handleSaveNote}
                                        disabled={isSavingNote || !newNote.trim()}
                                        className="absolute bottom-4 right-4 bg-blue-500 text-white px-6 py-2.5 rounded-xl font-black text-xs hover:bg-blue-600 disabled:opacity-50 shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
                                    >
                                        {isSavingNote ? <Loader2 size={14} className="animate-spin"/> : <Zap size={14}/>} Gửi ghi chú
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'emails' && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                            {/* Email Sending Actions */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 mb-6">
                                    <Send className="w-4 h-4 text-emerald-500" /> Gửi thông báo cho ứng viên
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <button 
                                        onClick={() => handleSendActionEmail('interview')}
                                        disabled={isSendingEmail}
                                        className="p-8 bg-emerald-50 border border-emerald-100 rounded-3xl group hover:bg-emerald-500 transition-all flex flex-col items-center gap-4"
                                    >
                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm group-hover:scale-110 transition-all">
                                            <Calendar size={24} />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-black text-emerald-600 group-hover:text-white uppercase tracking-widest text-xs">Mời phỏng vấn</p>
                                            <p className="text-[10px] text-emerald-500/70 group-hover:text-white/80 font-bold mt-1">Gửi thư mời chính thức kèm thời gian</p>
                                        </div>
                                    </button>

                                    <button 
                                        onClick={() => handleSendActionEmail('reject')}
                                        disabled={isSendingEmail}
                                        className="p-8 bg-rose-50 border border-rose-100 rounded-3xl group hover:bg-rose-500 transition-all flex flex-col items-center gap-4"
                                    >
                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-rose-500 shadow-sm group-hover:scale-110 transition-all">
                                            <X size={24} />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-black text-rose-600 group-hover:text-white uppercase tracking-widest text-xs">Thư cảm ơn</p>
                                            <p className="text-[10px] text-rose-500/70 group-hover:text-white/80 font-bold mt-1">Thông báo kết quả chưa phù hợp</p>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Email History Logs */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 mb-8">
                                    <Mail className="w-4 h-4 text-blue-500" /> Lịch sử Email đã gửi
                                </h3>
                                <div className="space-y-4">
                                    {emailLogs.length === 0 ? (
                                        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 opacity-50">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chưa có lịch sử liên lạc qua email</p>
                                        </div>
                                    ) : (
                                        emailLogs.map(log => (
                                            <div key={log.id} className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-xl transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm group-hover:text-blue-500">
                                                        <Mail size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-slate-900 mb-1">{log.subject}</h4>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gửi lúc: {new Date(log.created_at).toLocaleString('vi-VN')}</p>
                                                    </div>
                                                </div>
                                                <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">SENT</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'onboarding' && <OnboardingTab candidate={candidate} />}
                    
                    {activeTab === 'probation' && (
                        <ProbationTab candidate={candidate} />
                    )}

                    {activeTab === 'documents' && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                             <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-10 rounded-[2.5rem] shadow-xl text-white flex justify-between items-center overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                                    <FileText size={120} />
                                </div>
                                <div className="space-y-4 relative z-10">
                                    <h3 className="text-xl font-black tracking-tight uppercase">Soạn thảo văn bản mới</h3>
                                    <p className="text-emerald-100 text-xs font-bold max-w-sm">Tự động điền dữ liệu ứng viên vào các mẫu văn bản chuyên nghiệp.</p>
                                    
                                    <div className="flex flex-wrap gap-3">
                                        <button 
                                            onClick={() => handleCreateCandidateDoc('Hợp đồng thử việc', 'PROBATION_CONTRACT')}
                                            className="px-6 py-2.5 bg-white text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-50 transition-all flex items-center gap-2"
                                        >
                                            <Files size={14} /> Hợp đồng thử việc
                                        </button>
                                        <button 
                                            onClick={() => handleCreateCandidateDoc('NDA', 'NDA')}
                                            className="px-6 py-2.5 bg-white/20 text-white border border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/40 transition-all flex items-center gap-2"
                                        >
                                            <ShieldCheck size={14} /> NDA Bảo mật
                                        </button>
                                        <button 
                                            onClick={() => handleCreateCandidateDoc('Phiếu đánh giá', 'EVALUATION')}
                                            className="px-6 py-2.5 bg-white/20 text-white border border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/40 transition-all flex items-center gap-2"
                                        >
                                            <Star size={14} /> Phiếu đánh giá
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <Clock className="w-4 h-4 text-emerald-500" /> Văn bản của ứng viên này
                                    </h3>
                                    <button onClick={loadCandidateDocs} className="p-2 text-slate-400 hover:text-primary transition-colors">
                                        <RefreshCcw size={16} className={isDocLoading ? "animate-spin" : ""} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {isDocLoading ? (
                                        <div className="py-12 flex flex-col items-center justify-center gap-4 text-slate-400">
                                             <Loader2 size={32} className="animate-spin text-primary" />
                                             <p className="text-[10px] font-black uppercase">Đang tìm kiếm trên Cloud...</p>
                                        </div>
                                    ) : candidateDocs.length === 0 ? (
                                        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                            <FileText size={40} className="mx-auto mb-4 opacity-10" />
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Chưa có văn bản nào được tạo cho ứng viên này</p>
                                        </div>
                                    ) : (
                                        candidateDocs.map(doc => (
                                            <div key={doc.id} className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-xl transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                                        <img src={doc.iconLink} alt="doc icon" className="w-8 h-8 opacity-70" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-slate-900 mb-1">{doc.name}</h4>
                                                        <div className="flex gap-3 items-center">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Ngày tạo: {new Date(doc.createdTime).toLocaleDateString('vi-VN')}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                                    <a 
                                                        href={doc.webViewLink} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-600 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all flex items-center gap-2"
                                                    >
                                                        <ExternalLink size={14} /> Mở Docs
                                                    </a>
                                                    <button className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="bg-white p-8 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <button 
                        onClick={onClose}
                        className="px-10 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-black transition-all text-xs uppercase"
                    >
                        Quay lại
                    </button>
                    
                    <div className="flex items-center gap-3">
                        <button onClick={handleExportProfile} className="flex items-center gap-2 px-8 py-4 bg-[#0ea5e9] hover:bg-[#0284c7] text-white rounded-2xl font-black transition-all shadow-lg shadow-sky-100 text-xs uppercase">
                            <Download size={18} /> Xuất Profile
                        </button>
                        <button onClick={handleToggleEdit} className="flex items-center gap-2 px-8 py-4 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-2xl font-black transition-all shadow-lg shadow-amber-100 text-xs uppercase">
                            <Edit size={18} /> {isEditing ? "Hủy chỉnh sửa" : "Cập nhật hồ sơ"}
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={isSaving || !isEditing}
                            className={`flex items-center gap-2 px-10 py-4 bg-[#10b981] hover:bg-[#059669] text-white rounded-2xl font-black transition-all shadow-lg shadow-blue-100 text-xs uppercase disabled:opacity-50 disabled:grayscale transition-all`}
                        >
                            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <RefreshCcw size={18} />} 
                            Lưu thay đổi
                        </button>
                    </div>
                </div>
            </div>

            {isOfferModalOpen && (
                <OfferModal 
                    candidate={candidate}
                    onClose={() => setIsOfferModalOpen(false)}
                    onSuccess={loadPendingOffer}
                />
            )}

            {showOfferPreview && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar relative">
                        <button 
                            onClick={() => setShowOfferPreview(false)}
                            className="absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all z-20"
                        >
                            <X size={24} />
                        </button>
                        <OfferLetterPreview 
                            offer={pendingOffer}
                            candidate={candidate}
                        />
                    </div>
                </div>
            )}

            {isSendTestModalOpen && (
                <SendTestModal 
                    candidate={candidate}
                    onClose={() => setIsSendTestModalOpen(false)}
                    onSuccess={loadAttempts}
                />
            )}

            {selectedDoc && (
                <DocumentEditorModal 
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    docUrl={selectedDoc.url}
                    title={selectedDoc.name}
                    initialContent={(selectedDoc as any).initialContent}
                />
            )}
        </div>
    );
}

function ScoreRow({ criteria, s1, s2, note }: { criteria: string, s1: number, s2: number, note: string }) {
    return (
        <tr className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4 text-xs font-bold text-slate-600">{criteria}</td>
            <td className="px-6 py-4 text-center font-black text-blue-600">{s1}</td>
            <td className="px-6 py-4 text-center font-black text-blue-600">{s2}</td>
            <td className="px-6 py-4 text-[11px] text-slate-400 font-medium italic">{note}</td>
        </tr>
    );
}

function InfoField({ label, value, isEditing, onChange, type = "text" }: { label: string, value: any, isEditing?: boolean, onChange?: (val: any) => void, type?: string }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
            {isEditing ? (
                <input 
                    type={type}
                    value={value ?? ''}
                    onChange={(e) => onChange?.(e.target.value)}
                    className="bg-white border-2 border-emerald-500 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
                />
            ) : (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700">
                    {value || '---'}
                </div>
            )}
        </div>
    );
}

function HistoryItem({ user, time, content }: { user: string, time: string, content: string }) {
    return (
        <div className="flex gap-5">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-slate-400" />
            </div>
            <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-slate-900">{user}</span>
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{time}</span>
                </div>
                <p className="text-sm text-slate-600 bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm leading-relaxed">
                    {content}
                </p>
            </div>
        </div>
    );
}

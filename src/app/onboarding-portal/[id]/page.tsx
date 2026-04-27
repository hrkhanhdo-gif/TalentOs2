'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { hrisApi, profileApi, candidateApi, recruiterApi } from '@/lib/database';
import { OnboardingProcess, OnboardingSubmission } from '@/lib/types';
import { 
    Zap, 
    CheckCircle2, 
    User, 
    Briefcase, 
    FileText, 
    ShieldCheck, 
    Upload, 
    Check, 
    ChevronRight, 
    ChevronLeft,
    Building2,
    Heart,
    Target,
    Users,
    Loader2,
    Shield,
    Banknote,
    Phone,
    MapPin,
    AlertCircle,
    Edit,
    RefreshCcw
} from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { toast } from 'react-hot-toast';

const STEPS = [
    { id: 1, name: 'Chào mừng', icon: Heart, description: 'Welcome aboard' },
    { id: 2, name: 'Về TalentOS', icon: Building2, description: 'Our culture & values' },
    { id: 3, name: 'Hồ sơ nhân sự', icon: User, description: 'Profile & Forms' },
    { id: 4, name: 'Quy định nội bộ', icon: ShieldCheck, description: 'Policy & Handbook' },
    { id: 5, name: 'Hồ sơ cần nộp', icon: FileText, description: 'Required Docs' },
    { id: 6, name: 'Hoàn tất', icon: CheckCircle2, description: 'Confirmation' },
];

export default function OnboardingPortal() {
    const { id } = useParams();
    const router = useRouter();
    const [process, setProcess] = useState<OnboardingProcess | null>(null);
    const [submission, setSubmission] = useState<Partial<OnboardingSubmission>>({});
    const [recruiterInfo, setRecruiterInfo] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeStep, setActiveStep] = useState(1);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (id) loadData();
    }, [id]);

    async function loadData() {
        try {
            setIsLoading(true);
            const processData = await hrisApi.getOnboardingProcess(id as string);
            if (!processData) {
                toast.error("Liên kết không hợp lệ");
                return;
            }
            setProcess(processData);
            setActiveStep(processData.current_step || 1);
            
            const submissionData = await hrisApi.getSubmission(processData.id);
            if (submissionData) setSubmission(submissionData);

            // Fetch candidate and recruiter info
            const candidateData = await candidateApi.getById(processData.candidate_id || id as string);
            if (candidateData) {
                if (candidateData.recruiter) {
                    const recruiters = await recruiterApi.getAll();
                    // @ts-ignore
                    const assignedRecruiter = recruiters.find((r: any) => r.name === candidateData.recruiter);
                    if (assignedRecruiter) {
                        setRecruiterInfo({
                            name: assignedRecruiter.name,
                            contact: assignedRecruiter.phone || assignedRecruiter.email || 'Liên hệ qua email công ty',
                            role: assignedRecruiter.role || 'Recruiter'
                        });
                    }
                } else if (candidateData.created_by) {
                    const profiles = await profileApi.getAll();
                    // @ts-ignore
                    const creator = profiles.find((p: any) => p.id === candidateData.created_by);
                    if (creator) {
                        setRecruiterInfo({
                            name: creator.full_name || creator.username,
                            contact: creator.email || 'Liên hệ qua email công ty',
                            role: creator.position || creator.role || 'HR'
                        });
                    }
                }
            }
        } catch (error) {
            console.error("Load data error:", error);
            toast.error("Không thể tải thông tin onboarding");
        } finally {
            setIsLoading(false);
        }
    }

    const handleNext = async () => {
        if (activeStep === 3) {
            // Validate step 3 before saving
            if (!submission.full_name || !submission.phone || !submission.personal_email) {
                toast.error("Vui lòng điền các thông tin bắt buộc (*)");
                return;
            }
            
            try {
                setIsSaving(true);
                await hrisApi.upsertSubmission(process!.id, submission);
                await hrisApi.updateOnboardingStep(process!.id, activeStep + 1);
                setActiveStep(activeStep + 1);
            } catch (error) {
                toast.error("Lỗi khi lưu thông tin");
            } finally {
                setIsSaving(false);
            }
        } else if (activeStep < 6) {
            await hrisApi.updateOnboardingStep(process!.id, activeStep + 1);
            setActiveStep(activeStep + 1);
        }
    };

    const handleBack = () => {
        if (activeStep > 1) setActiveStep(activeStep - 1);
    };

    const handleFinish = async () => {
        try {
            setIsSaving(true);
            await hrisApi.updateOnboardingStep(process!.id, 6, 'Completed');
            setActiveStep(6);
            toast.success("Hồ sơ đã được gửi thành công!");
        } catch (error) {
            toast.error("Lỗi khi nộp hồ sơ");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (!process) {
        return (
            <div className="h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-black text-slate-900 uppercase">Liên kết không tồn tại</h1>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-white flex overflow-hidden font-sans">
            {/* Sidebar Branding & Steps */}
            <aside className="w-[400px] bg-[#1a2d4b] relative overflow-hidden flex flex-col shrink-0">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                
                <div className="relative z-10 p-12 flex flex-col h-full">
                    <div className="mb-20">
                         <Logo light={true} />
                    </div>

                    <div className="space-y-4 flex-1">
                        {STEPS.map((step) => (
                            <div 
                                key={step.id}
                                className={`flex items-center gap-6 p-4 rounded-3xl transition-all duration-500 ${activeStep === step.id ? 'bg-white/10 shadow-lg border border-white/5' : activeStep > step.id ? 'opacity-60' : 'opacity-30'}`}
                            >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${activeStep === step.id ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 rotate-12' : activeStep > step.id ? 'bg-white text-blue-600' : 'bg-white/10 text-white/50'}`}>
                                    {activeStep > step.id ? <Check size={20} /> : <step.icon size={20} />}
                                </div>
                                <div>
                                    <div className="text-xs font-black text-white/50 uppercase tracking-widest mb-0.5">Step 0{step.id}</div>
                                    <div className="text-sm font-black text-white uppercase tracking-tight">{step.name}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto">
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">© 2026 TalentOS &bull; Advanced Talent Sourcing</p>
                    </div>
                </div>

                {/* Vertical Step Connection Line */}
                <div className="absolute left-18 top-44 bottom-32 w-[2px] bg-gradient-to-b from-blue-500/50 via-white/10 to-transparent ml-[2.4rem] -z-0"></div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 bg-slate-50/50 flex flex-col relative overflow-hidden">
                <div className="p-20 flex-1 overflow-y-auto custom-scrollbar">
                    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
                        {activeStep === 1 && <StepWelcome />}
                        {activeStep === 2 && <StepCulture />}
                        {activeStep === 3 && <StepProfile submission={submission} setSubmission={setSubmission} />}
                        {activeStep === 4 && <StepPolicies />}
                        {activeStep === 5 && <StepDocuments />}
                        {activeStep === 6 && <StepConfirmation resetToStep1={() => setActiveStep(1)} goToStep3={() => setActiveStep(3)} recruiterInfo={recruiterInfo} />}
                    </div>
                </div>

                {/* Footer Actions */}
                {activeStep < 6 && (
                    <footer className="bg-white border-t border-slate-100 p-8 flex justify-between items-center shadow-xl">
                        {activeStep > 1 ? (
                            <button 
                                onClick={handleBack}
                                className="px-10 py-5 bg-white border border-slate-200 text-slate-500 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center gap-3"
                            >
                                <ChevronLeft size={16} /> Quay lại
                            </button>
                        ) : <div />}

                        {activeStep < 5 ? (
                            <button 
                                onClick={handleNext}
                                disabled={isSaving}
                                className="px-12 py-5 bg-blue-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20 flex items-center gap-3 active:scale-[0.98]"
                            >
                                {isSaving ? 'Đang lưu...' : 'Tiếp theo'} <ChevronRight size={16} />
                            </button>
                        ) : activeStep === 5 ? (
                            <button 
                                onClick={handleFinish}
                                disabled={isSaving}
                                className="px-12 py-5 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-blue-600 transition-all shadow-2xl flex items-center gap-3 active:scale-[0.98]"
                            >
                                {isSaving ? 'Đang nộp hồ sơ...' : 'Nộp hồ sơ ngay'} <Zap size={16} className="fill-white" />
                            </button>
                        ) : null}
                    </footer>
                )}
            </main>
        </div>
    );
}

function StepWelcome() {
    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 shadow-sm">Chào mừng thành viên mới</span>
                <h1 className="text-5xl font-black text-slate-900 leading-tight">Bắt đầu hành trình của bạn tại <br/><span className="text-blue-500">TalentOS Global</span></h1>
                <p className="text-xl text-slate-400 font-bold leading-relaxed max-w-2xl">Chúng tôi rất vui mừng được chào đón bạn gia nhập đội ngũ. Hãy bắt đầu quy trình nhận việc trực tuyến để chuẩn bị tốt nhất cho ngày đầu tiên nhé!</p>
            </div>

            <div className="grid grid-cols-3 gap-8">
                {[
                    { title: 'Tài liệu', desc: 'Chuẩn bị và nộp hồ sơ online', icon: FileText, color: 'bg-blue-600' },
                    { title: 'Thông tin', desc: 'Khai báo thông tin nhân sự', icon: User, color: 'bg-blue-500' },
                    { title: 'Văn hóa', desc: 'Tìm hiểu về quy định nội bộ', icon: ShieldCheck, color: 'bg-amber-500' },
                ].map((item, i) => (
                    <div key={i} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:-translate-y-2 transition-transform duration-500">
                        <div className={`w-14 h-14 ${item.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20`}>
                            <item.icon size={24} />
                        </div>
                        <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">{item.title}</h4>
                        <p className="text-sm text-slate-400 font-bold">{item.desc}</p>
                    </div>
                ))}
            </div>
            
            <div className="bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl text-white flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black tracking-tight mb-2 uppercase">Ready to join the crew?</h3>
                    <p className="text-white/50 font-bold">Hãy dành ra khoảng 10 phút để hoàn thiện toàn bộ quy trình.</p>
                </div>
                <div className="flex -space-x-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="w-12 h-12 rounded-full border-4 border-slate-900 overflow-hidden bg-slate-800">
                            <img src={`https://i.pravatar.cc/150?img=${i+10}`} alt="team" />
                        </div>
                    ))}
                    <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-blue-500 flex items-center justify-center text-xs font-black">+20</div>
                </div>
            </div>
        </div>
    );
}

function StepCulture() {
    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">Giá trị cốt lõi</span>
                <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Văn hóa & Giá trị của chúng tôi</h2>
            </div>

            <div className="grid grid-cols-2 gap-8">
                {[
                    { title: 'Đổi mới sáng tạo', desc: 'Không ngừng học hỏi và kiến tạo ra những giá trị mới cho khách hàng.', icon: Zap, bg: 'bg-blue-50', text: 'text-blue-600' },
                    { title: 'Minh bạch', desc: 'Chia sẻ thông tin cởi mở và trung thực trong mọi hoạt động của công ty.', icon: Eye, bg: 'bg-blue-50', text: 'text-blue-600' },
                    { title: 'Khách hàng là trọng tâm', desc: 'Mọi sản phẩm chúng tôi làm ra đều xuất phát từ nhu cầu của khách hàng.', icon: Target, bg: 'bg-rose-50', text: 'text-rose-600' },
                    { title: 'Cùng nhau phát triển', desc: 'Tập trung phát triển con người, giúp mỗi thành viên đạt được mục tiêu cá nhân.', icon: Users, bg: 'bg-amber-50', text: 'text-amber-600' },
                ].map((item, i) => (
                    <div key={i} className={`p-10 rounded-[3rem] ${item.bg} border border-white flex flex-col items-start gap-4 hover:shadow-2xl transition-all duration-500`}>
                        <div className={`w-14 h-14 ${item.text} bg-white rounded-2xl flex items-center justify-center shadow-sm`}>
                            <item.icon size={28} />
                        </div>
                        <h4 className={`text-xl font-black uppercase tracking-tight ${item.text}`}>{item.title}</h4>
                        <p className="text-slate-500 font-bold leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StepProfile({ submission, setSubmission }: { submission: any, setSubmission: any }) {
    return (
        <div className="space-y-12 pb-20">
            <div className="space-y-4">
                <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Khai báo hồ sơ cá nhân</h2>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">THÔNG TIN CỦA BẠN SẼ ĐƯỢC BẢO MẬT TUYỆT ĐỐI THEO CHÍNH SÁCH CÔNG TY</p>
            </div>

            <div className="space-y-10">
                {/* Thông tin cơ bản */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/20 space-y-8">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"><User size={16}/></div> 1. Thông tin cơ bản
                    </h3>
                    <div className="grid grid-cols-2 gap-8">
                        <InputGroup label="Họ và tên (*)" value={submission.full_name} onChange={(v) => setSubmission({...submission, full_name: v})} placeholder="Nhập đầy đủ họ tên..." />
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giới tính</label>
                            <select 
                                value={submission.gender}
                                onChange={(e) => setSubmission({...submission, gender: e.target.value})}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none"
                            >
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>
                        </div>
                        <InputGroup label="Số điện thoại (*)" value={submission.phone} onChange={(v) => setSubmission({...submission, phone: v})} placeholder="090..." />
                        <InputGroup label="Email cá nhân (*)" value={submission.personal_email} onChange={(v) => setSubmission({...submission, personal_email: v})} placeholder="example@gmail.com" />
                    </div>
                </div>

                {/* Định danh & Địa chỉ */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/20 space-y-8">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"><MapPin size={16}/></div> 2. Định danh & Địa chỉ
                    </h3>
                    <div className="grid grid-cols-2 gap-8">
                        <InputGroup label="Số CCCD/Passport" value={submission.id_number} onChange={(v) => setSubmission({...submission, id_number: v})} />
                        <InputGroup label="Ngày cấp" type="date" value={submission.id_issue_date} onChange={(v) => setSubmission({...submission, id_issue_date: v})} />
                        <div className="col-span-2">
                            <InputGroup label="Địa chỉ thường trú (Trên CCCD)" value={submission.permanent_address} onChange={(v) => setSubmission({...submission, permanent_address: v})} />
                        </div>
                        <div className="col-span-2">
                            <InputGroup label="Địa chỉ tạm trú hiện tại" value={submission.current_address} onChange={(v) => setSubmission({...submission, current_address: v})} />
                        </div>
                    </div>
                </div>

                {/* Tài khoản ngân hàng */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/20 space-y-8">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center"><Banknote size={16}/></div> 3. Tài khoản lương
                    </h3>
                    <div className="grid grid-cols-2 gap-8">
                        <InputGroup label="Tên ngân hàng" value={submission.bank_name} onChange={(v) => setSubmission({...submission, bank_name: v})} placeholder="Vd: Vietcombank, Techcombank..." />
                        <InputGroup label="Số tài khoản" value={submission.bank_account_number} onChange={(v) => setSubmission({...submission, bank_account_number: v})} />
                        <InputGroup label="Chủ tài khoản (Viết hoa)" value={submission.bank_account_name} onChange={(v) => setSubmission({...submission, bank_account_name: v})} placeholder="NGUYEN VAN A" />
                        <InputGroup label="Chi nhánh" value={submission.bank_branch} onChange={(v) => setSubmission({...submission, bank_branch: v})} />
                    </div>
                </div>

                {/* Liên hệ khẩn cấp */}
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/20 space-y-8">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center"><Phone size={16}/></div> 4. Liên hệ khẩn cấp
                    </h3>
                    <div className="grid grid-cols-3 gap-8">
                        <InputGroup label="Họ tên người liên hệ" value={submission.emergency_contact_name} onChange={(v) => setSubmission({...submission, emergency_contact_name: v})} />
                        <InputGroup label="Số điện thoại" value={submission.emergency_contact_phone} onChange={(v) => setSubmission({...submission, emergency_contact_phone: v})} />
                        <InputGroup label="Mối quan hệ" value={submission.emergency_contact_relation} onChange={(v) => setSubmission({...submission, emergency_contact_relation: v})} placeholder="Vd: Bố, Mẹ, Vợ..." />
                    </div>
                </div>
            </div>
        </div>
    );
}

function StepPolicies() {
    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Quy định & Chính sách</h2>
                <p className="text-slate-400 font-bold leading-relaxed max-w-2xl">Hãy đọc kỹ các quy định chung của công ty để đảm bảo sự hòa nhập tốt nhất.</p>
            </div>

            <div className="space-y-6">
                {[
                    { title: 'Thời giờ làm việc', content: 'Từ thứ Hai đến thứ Sáu, 08:30 - 18:00. Nghỉ trưa 1.5 giờ.' },
                    { title: 'Trang phục công sở', content: 'Lịch sự, chuyên nghiệp. Khuyến khích mặc đồng phục công ty vào thứ Hai.' },
                    { title: 'Bảo mật thông tin', content: 'Tuân thủ NDA và các quy định về bảo vệ dữ liệu khách hàng & công ty.' },
                    { title: 'Chế độ phúc lợi', content: 'Thưởng KPI tháng, bảo hiểm sức khỏe PVI, teambuilding hàng quý.' },
                ].map((p, i) => (
                    <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/10 flex items-start gap-6 group hover:border-blue-200 transition-all">
                        <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shrink-0 font-black">{i+1}</div>
                        <div>
                            <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2 group-hover:text-blue-500 transition-colors uppercase">{p.title}</h4>
                            <p className="text-slate-500 font-bold">{p.content}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-8 bg-blue-50 rounded-3xl border border-blue-100 flex items-center gap-6">
                <Shield className="text-blue-500" size={32} />
                <p className="text-sm text-blue-700 font-bold italic">Bằng cách tiếp tục, bạn xác nhận đã đọc và đồng ý với các quy định trên của TalentOS.</p>
            </div>
        </div>
    );
}

function StepDocuments() {
    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Checklist hồ sơ cần nộp</h2>
                <p className="text-slate-400 font-bold leading-relaxed max-w-2xl">Bạn cần chuẩn bị các bản cứng/bản công chứng sau đây để nộp vào ngày đầu tiên đi làm.</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
                {[
                    'Sơ yếu lý lịch có xác nhận địa phương',
                    'Bản sao công chứng CCCD/Passport',
                    'Bản sao công chứng Bằng tốt nghiệp',
                    'Giấy khám sức khỏe (trong 6 tháng)',
                    'Bản sao công chứng Sổ hộ khẩu',
                    '3 Ảnh thẻ 3x4 (Phông nền trắng/xanh)',
                ].map((doc, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/20 flex items-center gap-4 group">
                        <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center transition-colors group-hover:bg-blue-500 group-hover:text-white">
                            <Upload size={18} />
                        </div>
                        <span className="text-sm font-black text-slate-600 group-hover:text-slate-900">{doc}</span>
                    </div>
                ))}
            </div>

            <div className="p-10 bg-slate-900 rounded-[3rem] text-white flex gap-6 items-center">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center"><Download size={24} className="text-blue-400"/></div>
                <div>
                    <h4 className="text-xl font-black uppercase tracking-tight mb-1">Download Sổ tay nhân viên</h4>
                    <p className="text-white/50 font-bold text-sm">Tài liệu chi tiết về quy trình và văn hóa làm việc tại TalentOS.</p>
                </div>
            </div>
        </div>
    );
}

function StepConfirmation({ resetToStep1, goToStep3, recruiterInfo }: { resetToStep1: () => void, goToStep3: () => void, recruiterInfo: any }) {
    return (
        <div className="space-y-10 text-center py-20">
            <div className="w-32 h-32 bg-blue-500 text-white rounded-[3rem] flex items-center justify-center mx-auto shadow-2xl shadow-blue-500/30 animate-bounce">
                <CheckCircle2 size={64} />
            </div>
            <div className="space-y-4">
                <h1 className="text-5xl font-black text-slate-900 uppercase tracking-tight">Tuyệt vời!</h1>
                <p className="text-2xl text-slate-400 font-bold leading-relaxed max-w-2xl mx-auto">Hồ sơ của bạn đã được tiếp nhận và xử lý. Chúc mừng bạn đã chính thức trở thành một phần của <span className="text-blue-500">TalentOS Global</span>.</p>
            </div>
            
            <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 max-w-md mx-auto space-y-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Thông tin liên hệ phụ trách</h3>
                <div className="flex items-center gap-4 justify-center">
                     <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 shrink-0">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(recruiterInfo?.name || 'HR')}&background=random`} alt="HR" />
                    </div>
                    <div className="text-left">
                        <div className="font-black text-slate-900">{recruiterInfo?.name || 'Bộ phận Nhân sự'}</div>
                        <div className="text-xs font-bold text-slate-400">{recruiterInfo?.role || 'Phòng Nhân sự'} - {recruiterInfo?.contact || 'Liên hệ hệ thống'}</div>
                    </div>
                </div>
                <div className="space-y-3 pt-4 border-t border-slate-100">
                    <button 
                        onClick={goToStep3}
                        className="w-full py-4 bg-blue-50 text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
                    >
                        <Edit size={16} /> Điều chỉnh hồ sơ
                    </button>
                    <button 
                        onClick={resetToStep1}
                        className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <RefreshCcw size={16} /> Quay về Step 1
                    </button>
                </div>
            </div>
        </div>
    );
}

function InputGroup({ label, value, onChange, placeholder = "", type = "text" }: { label: string, value?: string, onChange: (v: string) => void, placeholder?: string, type?: string }) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
            <input 
                type={type}
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-sans"
            />
        </div>
    );
}

// Helper icons
function Eye(props: any) { return <Target {...props} /> }
function Download(props: any) { return <FileText {...props} /> }

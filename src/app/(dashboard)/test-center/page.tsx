'use client';

import React, { useState, useEffect } from 'react';
import { testApi, testSessionApi, scorecardApi, evaluationApi } from '@/lib/database';
import { TestQuestion, TestTemplate, TestSession, ScorecardTemplate } from '@/lib/types';
import { 
    BookOpen, 
    Plus, 
    Search, 
    Filter, 
    MoreVertical, 
    BrainCircuit, 
    FileText, 
    CheckCircle2, 
    Clock, 
    BarChart3,
    ArrowUpRight,
    Loader2,
    Database,
    Sparkles,
    Globe,
    ExternalLink,
    Calendar,
    Users,
    Lock,
    ClipboardList,
    Star,
    Target,
    LayoutGrid,
    SearchCode,
    MessageSquare,
    UserCheck
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import QuestionModal from '@/components/test-center/QuestionModal';
import TemplateModal from '@/components/test-center/TemplateModal';
import AIQuestionModal from '@/components/test-center/AIQuestionModal';
import SessionModal from '@/components/test-center/SessionModal';
import AIInterviewTab from '@/components/test-center/AIInterviewTab';
import { ScorecardBuilderModal } from '@/components/scorecards/builder-modal';
import { useAppContext } from '@/context/AppContext';

export default function TestCenterPage() {
    const { t } = useAppContext();
    const [mission, setMission] = useState<'tests' | 'evaluations'>('tests');
    
    // Test Mission States
    const [questions, setQuestions] = useState<TestQuestion[]>([]);
    const [templates, setTemplates] = useState<TestTemplate[]>([]);
    const [sessions, setSessions] = useState<TestSession[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'templates' | 'questions' | 'sessions' | 'ai-interview'>('templates');
    
    // Evaluation Mission States
    const [scorecardTemplates, setScorecardTemplates] = useState<ScorecardTemplate[]>([]);
    const [allEvaluations, setAllEvaluations] = useState<any[]>([]);
    const [isScorecardModalOpen, setIsScorecardModalOpen] = useState(false);
    
    // Modal states
    const [showQuestionModal, setShowQuestionModal] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [showAIModal, setShowAIModal] = useState(false);
    const [showSessionModal, setShowSessionModal] = useState(false);

    const [editingQuestion, setEditingQuestion] = useState<TestQuestion | undefined>(undefined);
    const [editingTemplate, setEditingTemplate] = useState<TestTemplate | undefined>(undefined);
    const [editingSession, setEditingSession] = useState<TestSession | undefined>(undefined);

    useEffect(() => {
        const init = async () => {
            const { getUser } = await import('@/lib/supabase');
            await getUser();
            loadData();
        };
        init();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [qData, tData, sData, scData, evData] = await Promise.all([
                testApi.getQuestions(),
                testApi.getTemplates(),
                testSessionApi.getAll(),
                scorecardApi.getAll(),
                evaluationApi.getAll()
            ]);
            setQuestions(qData);
            setTemplates(tData);
            setSessions(sData);
            setScorecardTemplates(scData);
            setAllEvaluations(evData);
        } catch (error) {
            console.error("Error loading center data:", error);
            toast.error("Không thể tải dữ liệu");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
            {/* Mission Selector */}
            <div className="flex justify-center mb-4">
                <div className="bg-slate-100 p-1.5 rounded-[2rem] flex gap-1 shadow-inner">
                    <button 
                        onClick={() => setMission('tests')}
                        className={`flex items-center gap-3 px-8 py-3 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${mission === 'tests' ? 'bg-white text-primary shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <LayoutGrid size={16} /> Nhiệm vụ 1: Bài test & Kết quả
                    </button>
                    <button 
                        onClick={() => setMission('evaluations')}
                        className={`flex items-center gap-3 px-8 py-3 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${mission === 'evaluations' ? 'bg-white text-primary shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <UserCheck size={16} /> Nhiệm vụ 2: Đánh giá ứng viên
                    </button>
                </div>
            </div>

            {mission === 'tests' ? (
                <>
                    {/* Header section for Tests */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                <Database className="text-primary w-10 h-10" />
                                Đề thi & Kết quả
                            </h1>
                            <p className="text-slate-500 font-bold mt-2 text-lg">Hệ thống quản lý kho đề thi và kết quả làm bài tập trung.</p>
                        </div>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setShowAIModal(true)}
                                className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-3xl font-black text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200/50 uppercase tracking-widest active:scale-[0.98] group"
                            >
                                <Sparkles size={18} className="text-primary group-hover:animate-pulse" /> AI SOẠN ĐỀ
                            </button>
                            <button 
                                onClick={() => {
                                    if (activeTab === 'templates') setShowTemplateModal(true);
                                    else if (activeTab === 'questions') setShowQuestionModal(true);
                                    else if (activeTab === 'sessions') setShowSessionModal(true);
                                    else setActiveTab('ai-interview');
                                }}
                                className="flex items-center gap-3 px-10 py-4 bg-primary text-white rounded-3xl font-black text-sm hover:opacity-90 transition-all shadow-xl shadow-primary/20 uppercase tracking-widest active:scale-[0.98]"
                            >
                                <Plus size={20} /> 
                                {activeTab === 'templates' && t('create_template')}
                                {activeTab === 'questions' && t('create_question')}
                                {activeTab === 'sessions' && 'TIẾP NHẬN ĐỢT THI'}
                                {activeTab === 'ai-interview' && 'HẸN LỊCH PHỎNG VẤN AI'}
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards for Tests */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StatsCard 
                            icon={<BrainCircuit className="text-primary" />} 
                            label={t('total_questions')} 
                            value={questions.length.toString()} 
                            trend="+5 trong tuần này"
                            color="primary"
                        />
                        <StatsCard 
                            icon={<FileText className="text-primary" />} 
                            label={t('test_templates')} 
                            value={templates.length.toString()} 
                            trend={t('active')}
                            color="primary"
                        />
                        <StatsCard 
                            icon={<CheckCircle2 className="text-amber-500" />} 
                            label={t('completed_tests')} 
                            value="0" 
                            trend={t('syncing')}
                            color="amber"
                        />
                        <StatsCard 
                            icon={<BarChart3 className="text-purple-500" />} 
                            label={t('average_score')} 
                            value="--/--" 
                            trend="N/A"
                            color="purple"
                        />
                    </div>

                    {/* Main Content for Tests */}
                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 overflow-hidden min-h-[600px] flex flex-col transition-all">
                        <div className="px-8 pt-8 flex gap-2 border-b border-slate-50 bg-slate-50/30">
                            <button onClick={() => setActiveTab('templates')} className={`px-8 py-4 rounded-t-[2rem] text-sm font-black transition-all uppercase tracking-widest flex items-center gap-2 ${activeTab === 'templates' ? 'bg-white text-primary' : 'text-slate-400'}`}>
                                <BookOpen size={16} /> {t('templates_list')}
                            </button>
                            <button onClick={() => setActiveTab('questions')} className={`px-8 py-4 rounded-t-[2rem] text-sm font-black transition-all uppercase tracking-widest flex items-center gap-2 ${activeTab === 'questions' ? 'bg-white text-primary' : 'text-slate-400'}`}>
                                <Database size={16} /> {t('questions_bank')}
                            </button>
                            <button onClick={() => setActiveTab('sessions')} className={`px-8 py-4 rounded-t-[2rem] text-sm font-black transition-all uppercase tracking-widest flex items-center gap-2 ${activeTab === 'sessions' ? 'bg-white text-primary' : 'text-slate-400'}`}>
                                <Globe size={16} /> ĐỢT THI CÔNG KHAI
                            </button>
                            <button onClick={() => setActiveTab('ai-interview')} className={`px-8 py-4 rounded-t-[2rem] text-sm font-black transition-all uppercase tracking-widest flex items-center gap-2 ${activeTab === 'ai-interview' ? 'bg-white text-primary' : 'text-slate-400'}`}>
                                <Sparkles size={16} /> PHỎNG VẤN AI
                            </button>
                        </div>

                        <div className="p-10 flex-1">
                            {activeTab === 'templates' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center mb-8">
                                        <div className="relative w-96">
                                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                            <input type="text" placeholder={t('search_templates_placeholder')} className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-slate-700 outline-none" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {templates.length === 0 ? <EmptyState message={t('templates_empty')} /> : templates.map(t => <TemplateCard key={t.id} template={t} onEdit={() => { setEditingTemplate(t); setShowTemplateModal(true); }} />)}
                                    </div>
                                </div>
                            )}
                            {activeTab === 'questions' && (
                                <div className="space-y-6">
                                    {/* ... existing questions table content ... */}
                                    <div className="overflow-hidden rounded-3xl border border-slate-100">
                                        <table className="w-full text-left">
                                            <thead className="bg-emerald-500 text-white">
                                                <tr>
                                                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">{t('question_content')}</th>
                                                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">{t('type')}</th>
                                                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">{t('category')}</th>
                                                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">{t('difficulty')}</th>
                                                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                                {questions.length === 0 ? <tr><td colSpan={5} className="px-8 py-20 text-center"><EmptyState message={t('questions_empty')} /></td></tr> : questions.map(q => <QuestionRow key={q.id} question={q} onEdit={() => { setEditingQuestion(q); setShowQuestionModal(true); }} />)}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                            {activeTab === 'sessions' && <div className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Phần quản lý Đợt thi đang được phát triển...</div>}
                            {activeTab === 'ai-interview' && <AIInterviewTab />}
                        </div>
                    </div>
                </>
            ) : (
                <>
                    {/* Header section for Evaluations */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                <Target className="text-indigo-600 w-10 h-10" />
                                Đánh giá ứng viên
                            </h1>
                            <p className="text-slate-500 font-bold mt-2 text-lg">Số hóa tiêu chuẩn tuyển dụng và lưu trữ đánh giá chuyên sâu.</p>
                        </div>
                        <button 
                            onClick={() => setIsScorecardModalOpen(true)}
                            className="flex items-center gap-3 px-10 py-4 bg-indigo-600 text-white rounded-3xl font-black text-sm hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 uppercase tracking-widest active:scale-[0.98]"
                        >
                            <Plus size={20} /> TẠO SCORECARD MỚI
                        </button>
                    </div>

                    {/* Stats for Evaluations */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StatsCard 
                            icon={<ClipboardList className="text-indigo-600" />} 
                            label="Tổng số Mẫu" 
                            value={scorecardTemplates.length.toString()} 
                            trend="Templates"
                            color="primary"
                        />
                        <StatsCard 
                            icon={<Star className="text-amber-500" />} 
                            label="Lượt đánh giá" 
                            value={allEvaluations.length.toString()} 
                            trend="Phỏng vấn"
                            color="amber"
                        />
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm col-span-2 flex items-center gap-6">
                            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
                                <SearchCode size={32} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-900 uppercase tracking-tight">Data-driven Hiring</h3>
                                <p className="text-xs font-bold text-slate-500 mt-1">Số hóa tiêu chuẩn tuyển dụng giúp báo cáo chuẩn xác hơn.</p>
                            </div>
                        </div>
                    </div>

                    {/* Main Content for Evaluations */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Templates List */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden flex flex-col min-h-[500px]">
                                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                        <ClipboardList size={18} className="text-indigo-500" /> DANH SÁCH MẪU SCORECARD
                                    </h2>
                                    <div className="relative w-64">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                                        <input type="text" placeholder="Tìm mẫu..." className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-bold outline-none" />
                                    </div>
                                </div>
                                <div className="p-8">
                                    <table className="w-full text-left">
                                        <thead className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <tr>
                                                <th className="pb-4">Tên Form</th>
                                                <th className="pb-4">Phân loại</th>
                                                <th className="pb-4 text-center">Tiêu chí</th>
                                                <th className="pb-4 text-right"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {scorecardTemplates.map(tpl => (
                                                <tr key={tpl.id} className="group hover:bg-slate-50/50 transition-colors">
                                                    <td className="py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                                                                <FileText size={14} />
                                                            </div>
                                                            <span className="text-sm font-black text-slate-700">{tpl.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4">
                                                        <span className="px-3 py-1 bg-slate-100 text-[10px] font-black text-slate-500 rounded-lg uppercase tracking-widest">{tpl.category || 'Interview'}</span>
                                                    </td>
                                                    <td className="py-4 text-center">
                                                        <span className="text-xs font-black text-slate-900">{tpl.items?.length || 0}</span>
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <button className="p-2 opacity-0 group-hover:opacity-100 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-all">
                                                            <EditIcon size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Recent Evaluations Sidebar */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden p-8">
                                <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 mb-8">
                                    <MessageSquare size={18} className="text-emerald-500" /> ĐÁNH GIÁ GẦN ĐÂY
                                </h2>
                                <div className="space-y-6">
                                    {allEvaluations.length === 0 ? (
                                        <div className="text-center py-10">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Chưa có đánh giá nào</p>
                                        </div>
                                    ) : (
                                        allEvaluations.slice(0, 5).map(evalItem => (
                                            <div key={evalItem.id} className="flex gap-4 p-4 rounded-3xl bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-100 transition-all hover:shadow-xl shadow-slate-200/50 group">
                                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                                                    <Users size={20} className="text-slate-400 group-hover:text-primary transition-colors" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-sm font-black text-slate-900 truncate pr-2">{evalItem.candidate?.name}</h4>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Bởi: {evalItem.evaluator?.full_name}</p>
                                                    <div className="flex items-center justify-between mt-3">
                                                        <div className="flex items-center gap-1">
                                                            <Star size={12} className="text-amber-400 fill-current" />
                                                            <span className="text-xs font-black text-slate-700">{evalItem.overall_score || '--'}</span>
                                                        </div>
                                                        <span className="text-[9px] font-black text-slate-300 uppercase">{new Date(evalItem.created_at).toLocaleDateString('vi-VN')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <button className="w-full mt-8 py-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">
                                    XEM TẤT CẢ ĐÁNH GIÁ
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Modals from Mission 1 */}
            {showQuestionModal && <QuestionModal question={editingQuestion} onClose={() => { setShowQuestionModal(false); setEditingQuestion(undefined); }} onSuccess={loadData} />}
            {showAIModal && <AIQuestionModal onClose={() => setShowAIModal(false)} onSuccess={loadData} />}
            {showTemplateModal && <TemplateModal template={editingTemplate} onClose={() => { setShowTemplateModal(false); setEditingTemplate(undefined); }} onSuccess={loadData} />}
            {showSessionModal && <SessionModal session={editingSession} templates={templates} onClose={() => { setShowSessionModal(false); setEditingSession(undefined); }} onSuccess={loadData} />}
            
            {/* Modal from Mission 2 */}
            <ScorecardBuilderModal isOpen={isScorecardModalOpen} onClose={() => setIsScorecardModalOpen(false)} onRefresh={loadData} />
        </div>
    );
}

function StatsCard({ icon, label, value, trend, color }: { icon: React.ReactNode, label: string, value: string, trend: string, color: string }) {
    const colorClasses: any = {
        primary: 'bg-primary/10 text-primary',
        emerald: 'bg-primary/10 text-primary',
        amber: 'bg-amber-50 text-amber-600',
        purple: 'bg-purple-50 text-purple-600'
    };

    return (
        <div className="bg-white  p-8 rounded-[2.5rem] border border-slate-100  shadow-sm hover:shadow-xl  transition-all group">
            <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${colorClasses[color]}`}>
                    {icon}
                </div>
                <div className="text-[10px] font-black text-slate-300  uppercase tracking-widest">{trend}</div>
            </div>
            <div className="text-4xl font-black text-slate-900  mb-2">{value}</div>
            <div className="text-xs font-black text-slate-400  uppercase tracking-[0.2em]">{label}</div>
        </div>
    );
}

function TemplateCard({ template, onEdit }: { template: TestTemplate, onEdit: () => void }) {
    const { t } = useAppContext();
    return (
        <div className="bg-slate-50/50  p-8 rounded-[2.5rem] border border-slate-100  hover:bg-white  hover:shadow-2xl hover:shadow-slate-200/50  transition-all group relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="w-12 h-12 bg-white  rounded-2xl flex items-center justify-center shadow-sm">
                    <FileText className="text-primary" size={20} />
                </div>
                <button onClick={onEdit} className="p-2 hover:bg-slate-100  rounded-xl transition-colors">
                    <MoreVertical size={16} className="text-slate-400" />
                </button>
            </div>

            <h3 className="text-lg font-black text-slate-900  mb-2 truncate pr-4">{template.name}</h3>
            <p className="text-xs text-slate-500  font-bold leading-relaxed mb-8 line-clamp-2 h-8">{template.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white  px-4 py-3 rounded-2xl border border-slate-100 ">
                    <div className="text-[10px] font-black text-slate-300  uppercase tracking-widest mb-1">Duration</div>
                    <div className="text-sm font-black text-slate-700  flex items-center gap-2">
                        <Clock size={14} className="text-primary" /> {template.duration_minutes}m
                    </div>
                </div>
                <div className="bg-white  px-4 py-3 rounded-2xl border border-slate-100 ">
                    <div className="text-[10px] font-black text-slate-300  uppercase tracking-widest mb-1">Questions</div>
                    <div className="text-sm font-black text-slate-700  flex items-center gap-2">
                        <BrainCircuit size={14} className="text-primary" /> {template.questions?.length || 0}
                    </div>
                </div>
            </div>

            <button onClick={onEdit} className="mt-auto w-full py-4 bg-slate-900  text-white rounded-2xl font-black text-[10px] hover:bg-slate-800  transition-all uppercase tracking-widest flex items-center justify-center gap-2">
                CHỈNH SỬA / CHI TIẾT <ArrowUpRight size={14} />
            </button>
        </div>
    );
}

function QuestionRow({ question, onEdit }: { question: TestQuestion, onEdit: () => void }) {
    const { t } = useAppContext();
    const difficultyColors: any = {
        Easy: 'bg-primary/10 text-primary',
        Medium: 'bg-amber-100 text-amber-600',
        Hard: 'bg-rose-100 text-rose-600'
    };

    return (
        <tr className="hover:bg-slate-50  transition-colors group">
            <td className="px-8 py-6">
                <div className="max-w-xl">
                    <p className="text-sm font-black text-slate-700  line-clamp-2 leading-relaxed">{question.content}</p>
                </div>
            </td>
            <td className="px-8 py-6">
                <span className="px-4 py-2 bg-slate-100  text-slate-600  rounded-xl text-[10px] font-black uppercase tracking-widest">
                    {question.type}
                </span>
            </td>
            <td className="px-8 py-6">
                <p className="text-[10px] font-black text-slate-400  uppercase tracking-widest">{question.category}</p>
            </td>
            <td className="px-8 py-6">
                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${difficultyColors[question.difficulty]}`}>
                    {question.difficulty === 'Easy' ? t('easy') : question.difficulty === 'Medium' ? t('medium') : t('hard')}
                </span>
            </td>
            <td className="px-8 py-6 text-right">
                <button onClick={onEdit} className="p-2 hover:bg-primary hover:text-white  rounded-xl transition-all">
                    <EditIcon size={16} />
                </button>
            </td>
        </tr>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center w-full col-span-full">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Search className="text-slate-200" size={32} />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">{message}</p>
        </div>
    );
}

function EditIcon({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>
        </svg>
    );
}

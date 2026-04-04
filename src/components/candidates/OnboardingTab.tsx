'use client';

import React, { useState, useEffect } from 'react';
import { 
    Zap, 
    Send, 
    Link as LinkIcon, 
    CheckCircle2, 
    Clock, 
    User, 
    Calendar, 
    Plus, 
    Trash2, 
    Loader2,
    ShieldCheck,
    Target,
    Users,
    ChevronDown,
    Building
} from 'lucide-react';
import { hrisApi } from '@/lib/database';
import { OnboardingProcess, OnboardingSubmission, ProbationRecord, ProbationTask, Candidate } from '@/lib/types';
import { toast } from 'react-hot-toast';

interface OnboardingTabProps {
    candidate: Candidate;
}

export default function OnboardingTab({ candidate }: OnboardingTabProps) {
    const [process, setProcess] = useState<OnboardingProcess | null>(null);
    const [submission, setSubmission] = useState<OnboardingSubmission | null>(null);
    const [probation, setProbation] = useState<ProbationRecord | null>(null);
    const [tasks, setTasks] = useState<ProbationTask[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        loadData();
    }, [candidate.id]);

    async function loadData() {
        try {
            setIsLoading(true);
            const processData = await hrisApi.getOnboardingProcess(candidate.id);
            if (processData) {
                setProcess(processData);
                const submissionData = await hrisApi.getSubmission(processData.id);
                setSubmission(submissionData);
            }
            
            const probationData = await hrisApi.getProbationRecord(candidate.id);
            if (probationData) {
                setProbation(probationData);
                const tasksData = await hrisApi.getProbationTasks(probationData.id);
                setTasks(tasksData);
            }
        } catch (error) {
            console.error("Load HRIS data error:", error);
        } finally {
            setIsLoading(false);
        }
    }

    const startOnboarding = async () => {
        try {
            setIsCreating(true);
            const newProcess = await hrisApi.createOnboardingProcess(candidate.id);
            setProcess(newProcess);
            toast.success("Đã khởi tạo quy trình Onboarding!");
        } catch (error) {
            toast.error("Lỗi khi tạo quy trình");
        } finally {
            setIsCreating(false);
        }
    }

    const handleToggleTask = async (taskId: string, current: boolean) => {
        try {
            await hrisApi.toggleTask(taskId, !current);
            setTasks(tasks.map(t => t.id === taskId ? { ...t, is_completed: !current } : t));
        } catch (error) {
            toast.error("Lỗi khi cập nhật công việc");
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in zoom-in-95 duration-500 pb-20">
            {/* Onboarding Section */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8">
                <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center"><Zap size={16}/></div> 1. Quy trình Onboarding
                    </h3>
                    {process && (
                         <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${process.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                            {process.status}
                        </span>
                    )}
                </div>

                {!process ? (
                    <div className="flex flex-col items-center justify-center py-10 bg-slate-50/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                        <Building className="w-12 h-12 text-slate-200 mb-4" />
                        <p className="text-sm font-bold text-slate-400 mb-6">Ứng viên chưa được khởi tạo quy trình nhận việc</p>
                        <button 
                            onClick={startOnboarding}
                            disabled={isCreating}
                            className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-3"
                        >
                            {isCreating ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                            Khởi tạo Onboarding
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Progress Bar */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
                                <span>Tiến độ khai báo (Step {process.current_step}/6)</span>
                                <span>{Math.round((process.current_step / 6) * 100)}%</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-emerald-500 transition-all duration-1000 shadow-lg" 
                                    style={{ width: `${(process.current_step / 6) * 100}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Link Cổng Onboarding của ứng viên</p>
                                <p className="text-sm font-bold text-slate-700 truncate">{window.location.origin}/onboarding-portal/{candidate.id}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    const url = `${window.location.origin}/onboarding-portal/${candidate.id}`;
                                    navigator.clipboard.writeText(url);
                                    toast.success("Đã copy link portal!");
                                }}
                                className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-sm flex items-center gap-2"
                            >
                                <LinkIcon size={14} /> Copy Link
                            </button>
                        </div>

                        {submission && (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-center gap-4">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm"><CheckCircle2 size={18}/></div>
                                    <div>
                                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Họ tên khai báo</p>
                                        <p className="text-sm font-black text-slate-700">{submission.full_name}</p>
                                    </div>
                                </div>
                                <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center gap-4">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-500 shadow-sm"><Users size={18}/></div>
                                    <div>
                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Ngân hàng</p>
                                        <p className="text-sm font-black text-slate-700">{submission.bank_name}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Probation Section */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8">
                <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"><ShieldCheck size={16}/></div> 2. Theo dõi Thử việc (60 Ngày)
                    </h3>
                    {probation && (
                         <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${probation.status === 'Active' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {probation.status}
                        </span>
                    )}
                </div>

                {!probation ? (
                    <div className="flex flex-col items-center justify-center py-10 bg-slate-50/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                        <Calendar className="w-12 h-12 text-slate-200 mb-4" />
                        <p className="text-sm font-bold text-slate-400 mb-6">Chưa có thông tin hợp đồng thử việc</p>
                        <button className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl flex items-center gap-3">
                            <Plus size={16} /> Thiết lập thời gian thử việc
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="grid grid-cols-2 gap-8">
                             <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thời gian thử việc</label>
                                <div className="text-base font-black text-slate-700">{new Date(probation.start_date).toLocaleDateString('vi-VN')} - {new Date(probation.end_date).toLocaleDateString('vi-VN')}</div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Người hướng dẫn (Mentor)</label>
                                <div className="text-base font-black text-slate-700">Nguyễn Thành Luân</div>
                            </div>
                        </div>

                        {/* Checklist */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Danh mục công việc cần hoàn thành</h4>
                                <span className="text-[10px] font-black text-blue-500">{tasks.filter(t => t.is_completed).length} / {tasks.length}</span>
                            </div>
                            <div className="space-y-3">
                                {tasks.map((task) => (
                                    <div 
                                        key={task.id} 
                                        onClick={() => handleToggleTask(task.id, task.is_completed)}
                                        className={`flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer ${task.is_completed ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-slate-50 hover:border-slate-200'}`}
                                    >
                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${task.is_completed ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                            {task.is_completed ? <CheckCircle2 size={14} /> : <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />}
                                        </div>
                                        <span className={`text-sm font-bold ${task.is_completed ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{task.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-8 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-500 shadow-sm"><Target size={20}/></div>
                                <div>
                                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Đánh giá 60 ngày</h4>
                                    <p className="text-xs font-bold text-slate-400">Tạo form đánh giá và quyết định nhận việc chính thức</p>
                                </div>
                            </div>
                            <button className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                Bắt đầu đánh giá
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

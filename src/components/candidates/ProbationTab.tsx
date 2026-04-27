'use client';

import React, { useState, useEffect } from 'react';
import { 
    CheckCircle2, Circle, Clock, Calendar, 
    UserCheck, AlertCircle, Save, Plus, 
    TrendingUp, FileText, ChevronRight, Loader2,
    CheckSquare, Square, Star
} from 'lucide-react';
import { Candidate, ProbationRecord, ProbationTask, Profile } from '@/lib/types';
import { hrisApi, profileApi } from '@/lib/database';
import toast from 'react-hot-toast';

interface ProbationTabProps {
    candidate: Candidate;
}

export default function ProbationTab({ candidate }: ProbationTabProps) {
    const [record, setRecord] = useState<ProbationRecord | null>(null);
    const [tasks, setTasks] = useState<ProbationTask[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [managers, setManagers] = useState<Profile[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // Form states
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [mentorId, setMentorId] = useState('');

    useEffect(() => {
        loadProbationData();
        loadManagers();
    }, [candidate.id]);

    const loadManagers = async () => {
        try {
            const profiles = await profileApi.getAll();
            setManagers(profiles.filter(p => p.role === 'Manager' || p.role === 'Admin'));
        } catch (error) {
            console.error("Failed to load managers");
        }
    };

    const loadProbationData = async () => {
        setIsLoading(true);
        try {
            const res = await hrisApi.getProbationRecord(candidate.id);
            if (res) {
                setRecord(res);
                const taskRes = await hrisApi.getProbationTasks(res.id);
                setTasks(taskRes || []);
            }
        } catch (error) {
            console.error("Error loading probation data:", error);
        } finally {
            setIsLoading(true);
            // Artificial delay for smooth transition
            setTimeout(() => setIsLoading(false), 300);
        }
    };

    const handleCreateProbation = async () => {
        if (!startDate || !endDate) {
            toast.error("Vui lòng chọn ngày bắt đầu và kết thúc");
            return;
        }
        setIsCreating(true);
        try {
            const newRecord = await hrisApi.createProbationRecord({
                candidate_id: candidate.id,
                start_date: startDate,
                end_date: endDate,
                mentor_id: mentorId || undefined,
                status: 'Active'
            });
            if (newRecord) {
                toast.success("Đã kích hoạt lộ trình thử việc!");
                loadProbationData();
            }
        } catch (error: any) {
            toast.error("Lỗi: " + (error?.message || "Không thể tạo lộ trình thử việc"));
        } finally {
            setIsCreating(false);
        }
    };

    const handleToggleTask = async (taskId: string, currentStatus: boolean) => {
        try {
            await hrisApi.toggleTask(taskId, !currentStatus);
            setTasks(tasks.map(t => t.id === taskId ? { ...t, is_completed: !currentStatus } : t));
        } catch (error) {
            toast.error("Lỗi cập nhật công việc");
        }
    };

    const handleUpdateEvaluation = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!record) return;
        setIsSaving(true);
        const formData = new FormData(e.currentTarget);
        const score = Number(formData.get('score'));
        const comments = formData.get('comments') as string;
        const status = formData.get('status') as any;

        try {
            const updated = await hrisApi.updateProbationRecord(record.id, {
                evaluation_score: score,
                final_comments: comments,
                status: status
            });
            if (updated) {
                setRecord(updated);
                toast.success("Đã lưu kết quả đánh giá thử việc!");
            }
        } catch (error) {
            toast.error("Lỗi khi lưu đánh giá");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Đang tải lộ trình thử việc...</p>
            </div>
        );
    }

    if (!record) {
        return (
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-blue-50 border border-blue-100 p-8 rounded-[2rem] flex items-center gap-6">
                    <div className="w-16 h-16 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <UserCheck className="w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-blue-900 uppercase italic">Kích hoạt thử việc</h3>
                        <p className="text-blue-700/70 text-sm font-medium">Thiết lập lộ trình thử việc và danh sách công việc cho {candidate.name}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày bắt đầu</label>
                        <input 
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full h-14 bg-slate-50 border-none rounded-2xl px-6 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày kết thúc</label>
                        <input 
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full h-14 bg-slate-50 border-none rounded-2xl px-6 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Người hướng dẫn (Mentor)</label>
                    <select 
                        value={mentorId}
                        onChange={(e) => setMentorId(e.target.value)}
                        className="w-full h-14 bg-slate-50 border-none rounded-2xl px-6 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                    >
                        <option value="">Chọn người hướng dẫn...</option>
                        {managers.map(m => (
                            <option key={m.id} value={m.id}>{m.full_name}</option>
                        ))}
                    </select>
                </div>

                <button 
                    onClick={handleCreateProbation}
                    disabled={isCreating}
                    className="w-full h-16 bg-blue-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/40 transition-all active:scale-95 disabled:opacity-50"
                >
                    {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Kích hoạt lộ trình chuyên sâu
                </button>
            </div>
        );
    }

    const completedTasks = tasks.filter(t => t.is_completed).length;
    const progressPercent = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

    return (
        <div className="grid grid-cols-12 gap-10 animate-in fade-in duration-500">
            {/* Left Column: Info & Checklist */}
            <div className="col-span-12 lg:col-span-7 space-y-10">
                {/* Progress Header */}
                <div className="flex justify-between items-end">
                    <div>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic">LỘ TRÌNH THỬ VIỆC</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Tiến độ công việc: {completedTasks}/{tasks.length}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-4xl font-black text-blue-600 italic tracking-tighter">{Math.round(progressPercent)}%</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner">
                    <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-blue-500/50"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>

                {/* Checklist Section */}
                <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Danh mục Checklist tự động</h4>
                    <div className="space-y-3">
                        {tasks.map((task) => (
                            <div 
                                key={task.id}
                                onClick={() => handleToggleTask(task.id, task.is_completed)}
                                className={`flex items-center gap-4 p-5 rounded-[1.5rem] border-2 transition-all cursor-pointer group ${
                                    task.is_completed 
                                    ? 'bg-emerald-50 border-emerald-100' 
                                    : 'bg-white border-slate-100 hover:border-blue-200'
                                }`}
                            >
                                <div className={`transition-all ${task.is_completed ? 'text-emerald-500' : 'text-slate-300'}`}>
                                    {task.is_completed ? <CheckCircle2 className="w-6 h-6 fill-emerald-500 text-white" /> : <Circle className="w-6 h-6 group-hover:text-blue-400" />}
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold transition-all ${task.is_completed ? 'text-emerald-900 line-through' : 'text-slate-700'}`}>
                                        {task.title}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">
                                        Hạng mục: {task.category}
                                    </p>
                                </div>
                                {task.is_completed && task.completed_at && (
                                    <div className="text-[9px] font-bold text-emerald-400 bg-white/50 px-2 py-1 rounded-lg">
                                        {new Date(task.completed_at).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Column: Timeline & Evaluation */}
            <div className="col-span-12 lg:col-span-5 space-y-8">
                {/* Info Card */}
                <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] space-y-6 shadow-2xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TrendingUp className="w-32 h-32" />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                            <Clock className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Trạng thái</p>
                            <h4 className="text-xl font-black uppercase tracking-tighter italic">
                                {record.status === 'Active' ? 'Đang thực hiện' : 
                                 record.status === 'Passed' ? 'Đã đạt yêu cầu' : 'Chưa đạt'}
                            </h4>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-slate-400 text-[10px] font-medium uppercase">Dự kiến bắt đầu</p>
                            <p className="font-bold">{new Date(record.start_date).toLocaleDateString('vi-VN')}</p>
                        </div>
                        <div>
                            <p className="text-slate-400 text-[10px] font-medium uppercase">Dự kiến kết thúc</p>
                            <p className="font-bold">{new Date(record.end_date).toLocaleDateString('vi-VN')}</p>
                        </div>
                    </div>
                </div>

                {/* Evaluation Form */}
                <form onSubmit={handleUpdateEvaluation} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6">
                    <div className="flex items-center gap-3">
                        <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                        <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Đánh giá chung</h4>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm thử việc (1-100)</label>
                            <input 
                                name="score"
                                type="number"
                                min="0"
                                max="100"
                                defaultValue={record.evaluation_score || 0}
                                className="w-full h-12 bg-white border border-slate-200 rounded-xl px-4 font-bold focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhận xét chi tiết</label>
                            <textarea 
                                name="comments"
                                defaultValue={record.final_comments || ''}
                                rows={4}
                                className="w-full bg-white border border-slate-200 rounded-[1.5rem] p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                                placeholder="Nhập nhận xét về thái độ, kỹ năng, kết quả..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kết quả cuối cùng</label>
                            <select 
                                name="status"
                                defaultValue={record.status}
                                className="w-full h-12 bg-white border border-slate-200 rounded-xl px-4 font-bold appearance-none"
                            >
                                <option value="Active">Đang thử việc</option>
                                <option value="Passed">Đạt yêu cầu (Tiếp nhận chính thức)</option>
                                <option value="Failed">Không đạt yêu cầu</option>
                                <option value="Terminated">Chấm dứt trước hạn</option>
                            </select>
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={isSaving}
                        className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Cập nhật kết quả đánh giá
                    </button>
                    
                    <p className="text-center text-[9px] text-slate-400 font-bold uppercase italic">
                        Kết quả này sẽ được đồng bộ vào hồ sơ nhân sự chính thức
                    </p>
                </form>
            </div>
        </div>
    );
}

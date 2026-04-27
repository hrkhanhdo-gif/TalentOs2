'use client';

import { useState, useEffect } from 'react';
import { 
    X, 
    Briefcase, 
    CheckCircle2,
    Plus,
    Trash2,
    GripVertical,
    Loader2
} from 'lucide-react';
import { projectApi, profileApi } from '@/lib/database';
import { Profile, Project, PipelineStage } from '@/lib/types';

interface AddProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editProject?: Project | null;
}

const DEFAULT_STAGES = [
    { name: 'Ứng tuyển', color: '#10b981' },
    { name: 'Phỏng vấn', color: '#3b82f6' },
    { name: 'Mời nhận việc', color: '#f59e0b' },
    { name: 'Từ chối', color: '#ef4444' }
];

export function AddProjectModal({ isOpen, onClose, onSuccess, editProject }: AddProjectModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [managers, setManagers] = useState<Profile[]>([]);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        manager_id: '',
        quota: 1,
        budget: 0,
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        status: 'Active' as const
    });

    const [stages, setStages] = useState<{ id?: string, name: string, color: string }[]>(DEFAULT_STAGES);

    useEffect(() => {
        if (isOpen) {
            loadManagers();
            if (editProject) {
                // Chế độ Edit: Load dữ liệu cũ
                setFormData({
                    name: editProject.name || '',
                    code: editProject.code || '',
                    manager_id: editProject.manager_id || '',
                    quota: editProject.quota || 1,
                    budget: editProject.budget || 0,
                    start_date: editProject.start_date ? editProject.start_date.split('T')[0] : '',
                    end_date: editProject.end_date ? editProject.end_date.split('T')[0] : '',
                    status: editProject.status || 'Active'
                });
                // Load stages từ API
                loadProjectStages(editProject.id);
            } else {
                // Chế độ Tạo mới: Reset form
                setFormData({
                    name: '',
                    code: `PROJ_${Date.now()}`,
                    manager_id: '',
                    quota: 1,
                    budget: 0,
                    start_date: new Date().toISOString().split('T')[0],
                    end_date: '',
                    status: 'Active'
                });
                setStages(DEFAULT_STAGES);
            }
        }
    }, [isOpen, editProject]);

    const loadManagers = async () => {
        try {
            const data = await profileApi.getAll();
            setManagers(data.filter(u => u.role === 'Manager' || u.role === 'Admin' || u.role === 'Recruiter'));
        } catch (error) {
            console.error("Lỗi khi tải danh sách quản lý:", error);
        }
    };

    const loadProjectStages = async (projectId: string) => {
        try {
            const data = await projectApi.getStages(projectId);
            if (data && data.length > 0) {
                setStages(data.map(s => ({
                    id: s.id,
                    name: s.name,
                    color: s.color_code || '#94a3b8'
                })));
            } else {
                setStages(DEFAULT_STAGES);
            }
        } catch (error) {
            console.error("Lỗi khi tải stages:", error);
        }
    };

    const addStage = () => setStages([...stages, { name: 'Giai đoạn mới', color: '#94a3b8' }]);
    const removeStage = (index: number) => setStages(stages.filter((_, i) => i !== index));
    const updateStage = (index: number, name: string) => {
        const newStages = [...stages];
        newStages[index].name = name;
        setStages(newStages);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) return alert("Vui lòng nhập tên dự án");
        
        setIsLoading(true);
        try {
            if (editProject) {
                // Lệnh Update Project Info
                await projectApi.update(editProject.id, {
                    ...formData,
                    quota: Number(formData.quota),
                    budget: Number(formData.budget)
                });
                
                // Lưu ý: Việc update stages lẻ tẻ phức tạp hơn, ở đây ta sẽ xử lý đơn giản: 
                // Nếu User nhấn lưu thì ta ghi nhận log hoặc thông báo. 
                // Bản thiết kế này chưa hỗ trợ updateStages sâu trong một transaction.
                // Tuy nhiên ta vẫn để phần UI hiển thị để User biết quy trình hiện tại.
                
                alert("Cập nhật dự án thành công!");
            } else {
                // Lệnh Create
                await projectApi.create({
                    ...formData,
                    quota: Number(formData.quota),
                    budget: Number(formData.budget),
                    stages: stages
                });
                alert("Khởi tạo dự án thành công!");
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Lỗi khi lưu dự án:", error);
            alert("Có lỗi xảy ra, anh thử lại nhé!");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <form onSubmit={handleSubmit} className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
                
                {/* Header Teal */}
                <div className="bg-teal-500 p-4 flex justify-between items-center text-white sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-white" />
                        <h2 className="text-sm font-bold tracking-wide text-white uppercase">
                            {editProject ? 'Chỉnh sửa Dự án Tuyển dụng' : 'Thiết lập Dự án Tuyển dụng'}
                        </h2>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 hover:bg-teal-600 rounded-full transition-colors text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6 custom-scrollbar">
                    
                    <div className="bg-white border text-sm font-medium border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Tên Dự án <span className="text-rose-500">*</span></label>
                                <input 
                                    required
                                    placeholder="VD: Tuyển dụng Chuyên viên Kinh doanh Quý I/2026"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Mã Dự án</label>
                                <input 
                                    placeholder="VD: PROJ_001"
                                    value={formData.code}
                                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-teal-500/20 outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngày bắt đầu</label>
                                <input 
                                    type="date"
                                    value={formData.start_date}
                                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngày kết thúc</label>
                                <input 
                                    type="date"
                                    value={formData.end_date}
                                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Chỉ tiêu (Người)</label>
                                <input 
                                    type="number"
                                    min="1"
                                    value={formData.quota}
                                    onChange={(e) => setFormData({...formData, quota: Number(e.target.value)})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Ngân sách (VNĐ)</label>
                                <input 
                                    type="number"
                                    placeholder="20.000.000"
                                    value={formData.budget}
                                    onChange={(e) => setFormData({...formData, budget: Number(e.target.value)})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-teal-500/20 outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Quản trị Dự án</label>
                                <select 
                                    value={formData.manager_id}
                                    onChange={(e) => setFormData({...formData, manager_id: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none cursor-pointer"
                                >
                                    <option value="">-- Chọn người phụ trách --</option>
                                    {managers.map(m => (
                                        <option key={m.id} value={m.id}>{m.full_name || m.username}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">Trạng thái</label>
                                <select 
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none cursor-pointer"
                                >
                                    <option value="Active">Đang hoạt động</option>
                                    <option value="On Hold">Tạm dừng</option>
                                    <option value="Closed">Đã đóng</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Quy trình Tuyển dụng (Pipeline Stages) */}
                    <div className="bg-white border font-medium border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-slate-50 px-5 py-3 border-b flex justify-between items-center">
                            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-teal-500" /> Quy trình Tuyển dụng (Các bước phỏng vấn)
                            </h3>
                            {!editProject && (
                                <button 
                                    type="button"
                                    onClick={addStage}
                                    className="text-teal-600 border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                                >
                                    <Plus className="w-3 h-3" /> Thêm bước
                                </button>
                            )}
                        </div>
                        <div className="p-5 space-y-3">
                            {stages.map((stage, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl hover:border-teal-200 transition-all group animate-in slide-in-from-left-2 duration-200">
                                    <div className="flex items-center gap-3 w-1/2">
                                        <GripVertical className="w-4 h-4 text-slate-300" />
                                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: stage.color }}></div>
                                        <input
                                            type="text"
                                            disabled={!!editProject}
                                            value={stage.name}
                                            onChange={(e) => updateStage(idx, e.target.value)}
                                            className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 w-full disabled:text-slate-500"
                                        />
                                    </div>
                                    {!editProject && (
                                        <button 
                                            type="button"
                                            onClick={() => removeStage(idx)} 
                                            className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                            {editProject && (
                                <p className="text-[10px] text-slate-400 italic px-2 mt-2">Lưu ý: Để thay đổi quy trình của dự án đã có, vui lòng liên hệ Admin để tránh làm gián đoạn các ứng viên đang phỏng vấn.</p>
                            )}
                        </div>
                    </div>

                </div>

                {/* Footer Submit */}
                <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 sticky bottom-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="py-2.5 px-6 bg-white hover:bg-slate-100 text-slate-600 rounded-xl text-sm font-bold border border-slate-200 transition-all active:scale-95"
                    >
                        Đóng
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="py-2.5 px-10 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-200 disabled:opacity-50 transition-all active:scale-95 flex items-center justify-center gap-2 min-w-[160px]"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> {editProject ? 'Cập nhật Dự án' : 'Lưu Dự án'}</>}
                    </button>
                </div>
            </form>
        </div>
    );
}

'use client';

import { useState } from 'react';
import { 
    X, Sparkles, Upload, Loader2, CheckCircle2, 
    User, Briefcase, Calendar, Clock, Download, 
    Edit, Plus, Search, FileText, AtSign, RefreshCcw,
    Zap, AlertTriangle, TrendingUp, Eye
} from 'lucide-react';
import { geminiApi } from '@/lib/gemini';
import { candidateApi, systemSettingsApi, storageApi } from '@/lib/database';
import toast from 'react-hot-toast';
import { useEffect, useRef } from 'react';

export function AddCandidateModal({ isOpen, onClose, onRefresh, initialData }: { isOpen: boolean, onClose: () => void, onRefresh: () => void, initialData?: Candidate | null }) {
    const isEdit = !!initialData;
    const [activeTab, setActiveTab] = useState('general');
    const [isParsing, setIsParsing] = useState(false);
    const [isMatching, setIsMatching] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Form State
    const [formData, setFormData] = useState({
        name: '',
        gender: '',
        birth_year: '',
        phone: '',
        email: '',
        school: '',
        degree: '',
        major: '',
        experience: '',
        department: '',
        position: '',
        recruiter: '',
        source: '',
        status: 'New',
        contact_status: 'Mới tiếp nhận',
        ticket: '',
        job_id: '',
        salary: '',
        applied_date: new Date().toISOString().split('T')[0],
        cv_text: '',
        cv_url: '',
        cv_filename: '',
        cv_size: 0,
        ai_score: 0,
        ai_strength: '',
        ai_weakness: ''
    });

    const [departments, setDepartments] = useState<any[]>([]);
    const [positions, setPositions] = useState<any[]>([]);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const [deptData, posData] = await Promise.all([
                    systemSettingsApi.getByType('DEPARTMENT'),
                    systemSettingsApi.getByType('POSITION')
                ]);
                setDepartments(deptData || []);
                setPositions(posData || []);
            } catch (error) {
                console.error("Lỗi tải Settings:", error);
            }
        };
        if (isOpen) {
            loadInitialData();
            if (initialData) {
                setFormData({
                    name: initialData.name || '',
                    gender: initialData.gender || '',
                    birth_year: initialData.birth_year?.toString() || '',
                    phone: initialData.phone || '',
                    email: initialData.email || '',
                    school: initialData.school || '',
                    degree: initialData.education_level || '',
                    major: initialData.major || '',
                    experience: initialData.experience || '',
                    department: initialData.department || '',
                    position: initialData.position || '',
                    recruiter: initialData.recruiter || '',
                    source: initialData.source || '',
                    status: initialData.status || 'New',
                    contact_status: initialData.contact_status || 'Mới tiếp nhận',
                    ticket: '',
                    job_id: '',
                    salary: initialData.salary_expectation || '',
                    cv_text: initialData.resume_text || '',
                    cv_url: initialData.cv_url || '',
                    cv_filename: initialData.cv_filename || '',
                    cv_size: initialData.cv_size || 0,
                    ai_score: initialData.ai_ranking_score || 0,
                    ai_strength: initialData.ai_strength || '',
                    ai_weakness: initialData.ai_weakness || ''
                });
            } else {
                setFormData({
                    name: '', gender: '', birth_year: '', phone: '', email: '',
                    school: '', degree: '', major: '', experience: '',
                    department: '', position: '', recruiter: '', source: '',
                    status: 'New', contact_status: 'Mới tiếp nhận', ticket: '',
                    job_id: '', salary: '', cv_text: '', cv_url: '',
                    cv_filename: '', cv_size: 0, ai_score: 0,
                    ai_strength: '', ai_weakness: ''
                });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const tabs = [
        { id: 'general', name: 'Thông tin chung', icon: User },
        { id: 'recruitment', name: 'Hồ sơ tuyển dụng', icon: Briefcase },
        { id: 'interview', name: 'Lịch hẹn & Đánh giá', icon: Calendar },
        { id: 'notes', name: 'Ghi chú', icon: Clock },
    ];

    const handleParseAI = async () => {
        if (!formData.cv_text) return;
        setIsParsing(true);
        try {
            const data = await geminiApi.parseCV(formData.cv_text);
            setFormData(prev => ({
                ...prev,
                name: data.name || prev.name,
                email: data.email || prev.email,
                phone: data.phone || prev.phone,
                birth_year: data.birth_year || prev.birth_year,
                experience: data.experience || prev.experience,
                school: data.education || prev.school,
            }));
            alert('AI đã trích xuất dữ liệu thành công!');
        } catch (error) {
            console.error(error);
        } finally {
            setIsParsing(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Giới hạn 10MB
        if (file.size > 10 * 1024 * 1024) {
            toast.error("File quá lớn, anh chọn file dưới 10MB nhé!");
            return;
        }

        setIsUploading(true);
        const loadingToast = toast.loading('Đang tải hồ sơ lên hệ thống...');
        try {
            const result = await storageApi.uploadCV(file);
            if (result?.url) {
                setFormData(prev => ({ 
                    ...prev, 
                    cv_url: result.url,
                    cv_filename: result.filename,
                    cv_size: result.size
                }));
                toast.success('Tải CV lên thành công!', { id: loadingToast });
            }
        } catch (error) {
            console.error("Upload failed:", error);
            toast.error('Lỗi khi tải file. Anh thử lại nhé!', { id: loadingToast });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const dataToSave = {
                ...formData,
                birth_year: formData.birth_year ? parseInt(formData.birth_year) : null,
                salary_expectation: formData.salary,
                resume_text: formData.cv_text,
                ai_ranking_score: formData.ai_score,
                education_level: formData.degree
            };

            if (isEdit && initialData) {
                await candidateApi.update(initialData.id, dataToSave);
                toast.success('Đã cập nhật hồ sơ ứng viên!');
            } else {
                await candidateApi.create(dataToSave);
                toast.success('Đã tạo hồ sơ ứng viên thành công!');
            }
            onRefresh();
            onClose();
        } catch (error) {
            toast.error('Lỗi khi lưu: ' + error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/20">
                {/* Header */}
                <div className="bg-[#10b981] p-6 flex justify-between items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                            <Plus className={`w-6 h-6 ${isEdit ? 'rotate-45' : ''}`} />
                        </div>
                        <h2 className="text-xl font-black tracking-tight uppercase">{isEdit ? 'Chỉnh sửa ứng viên' : 'Thêm ứng viên mới'}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs Navigation */}
                <div className="bg-slate-50 px-8 py-3 flex gap-2 border-b border-slate-100">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black transition-all uppercase tracking-widest ${
                                activeTab === tab.id 
                                ? 'bg-white text-blue-600 shadow-xl shadow-emerald-500/10' 
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.name}
                        </button>
                    ))}
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
                    {activeTab === 'general' && (
                        <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Personal Info */}
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                    Thông tin cá nhân
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                    <FormField label="Họ tên ứng viên *" value={formData.name} onChange={v => setFormData({...formData, name: v})} placeholder="Nhập đầy đủ họ tên" />
                                    <FormSelect label="Giới tính" value={formData.gender} onChange={v => setFormData({...formData, gender: v})} options={['Nam', 'Nữ', 'Khác']} />
                                    <FormField label="Năm sinh" value={formData.birth_year} onChange={v => setFormData({...formData, birth_year: v})} placeholder="YYYY" />
                                    <FormField label="Số điện thoại *" value={formData.phone} onChange={v => setFormData({...formData, phone: v})} placeholder="090..." />
                                    <FormField label="Email *" value={formData.email} onChange={v => setFormData({...formData, email: v})} placeholder="email@example.com" />
                                </div>
                            </div>

                            {/* Education */}
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    Học vấn & Chuyên môn
                                </h3>
                                <div className="grid grid-cols-3 gap-6">
                                    <FormField label="Tên trường" value={formData.school} onChange={v => setFormData({...formData, school: v})} placeholder="VD: Đại học Kinh tế" />
                                    <FormSelect label="Trình độ học vấn" value={formData.degree} onChange={v => setFormData({...formData, degree: v})} options={['Đại học', 'Thạc sĩ', 'Tiến sĩ', 'Cao đẳng']} />
                                    <FormField label="Chuyên ngành" value={formData.major} onChange={v => setFormData({...formData, major: v})} placeholder="VD: Marketing" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kinh nghiệm làm việc</label>
                                    <textarea 
                                        value={formData.experience}
                                        onChange={e => setFormData({...formData, experience: e.target.value})}
                                        className="w-full h-32 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                        placeholder="Tóm tắt kinh nghiệm..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'recruitment' && (
                        <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                    Vị trí & Trạng thái
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
                                    <FormSelect 
                                        label="Phòng ban *" 
                                        value={formData.department} 
                                        onChange={v => setFormData({...formData, department: v})} 
                                        options={departments.map(d => d.key)} 
                                    />
                                    <FormSelect 
                                        label="Vị trí ứng tuyển *" 
                                        value={formData.position} 
                                        onChange={v => setFormData({...formData, position: v})} 
                                        options={positions.map(p => p.key.includes(':') ? p.key.split(':')[1] : p.key)} 
                                    />
                                    <FormSelect label="Trạng thái (Quy trình) *" value={formData.status} onChange={v => setFormData({...formData, status: v})} options={['New', 'Screening', 'Interview', 'Offer', 'Hired']} />
                                    <FormSelect label="Tình trạng liên hệ" value={formData.contact_status} onChange={v => setFormData({...formData, contact_status: v})} options={['Mới tiếp nhận', 'Đang liên hệ', 'Đã phỏng vấn', 'Từ chối']} />
                                    <FormField label="Lương mong muốn (VNĐ)" value={formData.salary} onChange={v => setFormData({...formData, salary: v})} placeholder="VD: 15.000.000" />
                                    <FormField label="Ngày ứng tuyển" value={formData.applied_date} onChange={v => setFormData({...formData, applied_date: v})} type="date" />
                                </div>
                            </div>

                            <div className="space-y-6 bg-slate-50 p-8 rounded-[2rem] border-2 border-dashed border-slate-200">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <FileText className="w-4 h-4" /> Quản lý hồ sơ CV
                                </h3>
                                <div className="flex gap-4">
                                    <div className="flex-1 relative">
                                        <textarea 
                                            value={formData.cv_text}
                                            onChange={e => setFormData({...formData, cv_text: e.target.value})}
                                            placeholder="Nhập link CV hoặc dán nội dung văn bản..."
                                            className="w-full h-24 bg-white border border-slate-200 rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                        />
                                        {formData.cv_url && (
                                            <div className="absolute bottom-2 left-2 right-2 bg-emerald-50 border border-emerald-100 p-2 rounded-xl flex items-center justify-between">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    <FileText size={14} className="text-emerald-500" />
                                                    <span className="text-[10px] font-bold text-emerald-700 truncate">{formData.cv_filename}</span>
                                                </div>
                                                <button 
                                                    onClick={() => setFormData(prev => ({ ...prev, cv_url: '', cv_filename: '', cv_size: 0 }))}
                                                    className="p-1 hover:bg-emerald-100 rounded-md text-emerald-500"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <button 
                                            onClick={() => formData.cv_url ? window.open(formData.cv_url, '_blank') : alert('Chưa có file CV')}
                                            className="px-6 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"
                                        >
                                            <Eye size={16} /> Xem
                                        </button>
                                        <button 
                                            onClick={handleParseAI}
                                            disabled={isParsing}
                                            className="px-6 py-2 bg-[#f59e0b] text-white rounded-xl text-xs font-black hover:bg-[#d97706] transition-all shadow-lg shadow-amber-100 flex items-center gap-2"
                                        >
                                            {isParsing ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />} 
                                            AI Parse
                                        </button>
                                    </div>
                                </div>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept=".pdf,.doc,.docx" 
                                    onChange={handleFileUpload} 
                                />
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploading}
                                    className="w-full bg-[#10b981] text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-100 hover:bg-[#059669] transition-all flex items-center justify-center gap-2 uppercase text-xs tracking-widest leading-none disabled:opacity-50"
                                >
                                    {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />} 
                                    {formData.cv_url ? 'Thay đổi hồ sơ (CV)' : 'Tải hồ sơ lên hệ thống'}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'interview' && (
                        <div className="space-y-10 animate-in zoom-in-95 duration-500 h-full flex flex-col">
                            <div className="grid grid-cols-2 gap-10">
                                <div className="space-y-6">
                                    <h3 className="text-[10px] font-black text-sky-500 uppercase tracking-[0.2em] flex items-center gap-3">
                                        <Clock className="w-4 h-4" /> Thiết lập lịch phỏng vấn
                                    </h3>
                                    <div className="space-y-4">
                                        <FormField label="Thời gian bắt đầu" type="datetime-local" value="" onChange={()=>{}} />
                                        <FormField label="Thời gian kết thúc" type="datetime-local" value="" onChange={()=>{}} />
                                        <FormField label="Email Manager phụ trách" placeholder="manager@company.com" value="" onChange={()=>{}} />
                                        <button className="w-full bg-[#0ea5e9] text-white font-black py-4 rounded-2xl shadow-lg shadow-sky-100 hover:bg-[#0284c7] transition-all flex items-center justify-center gap-2 uppercase text-xs tracking-widest">
                                            <AtSign size={18} /> Gửi Mail Mời Phỏng Vấn
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-[3rem] p-10 bg-slate-50/30">
                                     <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                        <FileText className="text-slate-300 w-8 h-8" />
                                     </div>
                                     <p className="text-slate-400 text-xs font-bold text-center leading-relaxed">Bạn có thể tạo yêu cầu đánh giá cho Manager sau khi buổi phỏng vấn kết thúc.</p>
                                     <button className="mt-6 px-8 py-3 bg-white border-2 border-emerald-400 text-blue-600 rounded-2xl font-black text-xs hover:bg-emerald-50 transition-all flex items-center gap-2">
                                        <Plus size={16} /> Tạo yêu cầu Đánh giá
                                     </button>
                                </div>
                            </div>

                            {/* AI Matching Section */}
                            <div className="mt-auto bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Zap size={120} />
                                </div>
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                            <TrendingUp className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-base font-black uppercase tracking-tight">Phân tích độ phù hợp (AI Matching)</h3>
                                    </div>
                                    <button className="bg-emerald-500 hover:bg-emerald-400 px-6 py-2.5 rounded-xl font-black text-xs uppercase transition-all flex items-center gap-2 active:scale-95 shadow-lg shadow-emerald-500/20">
                                        Phân tích ngay
                                    </button>
                                </div>
                                
                                <div className="space-y-6">
                                    <div className="flex items-center gap-6">
                                        <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                                            <div className="w-[0%] h-full bg-emerald-500"></div>
                                        </div>
                                        <span className="text-2xl font-black">0%</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <Zap size={12} fill="currentColor" /> Điểm mạnh
                                            </p>
                                            <p className="text-sm text-slate-400 italic">Chưa có dữ liệu phân tích.</p>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                                            <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <AlertTriangle size={12} fill="currentColor" /> Điểm yếu
                                            </p>
                                            <p className="text-sm text-slate-400 italic">Chưa có dữ liệu phân tích.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <div className="space-y-8 animate-in slide-in-from-top-4 duration-500">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <Clock className="w-4 h-4" /> Lịch sử hoạt động hồ sơ
                                </h3>
                                
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center shrink-0">
                                            <User className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-black text-slate-900">System Admin</span>
                                                <span className="text-[10px] font-bold text-slate-300">vừa xong</span>
                                            </div>
                                            <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                Hồ sơ ứng viên vừa được khởi tạo qua tính năng "Thêm ứng viên mới".
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-6 border-t border-slate-50">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <Plus className="w-4 h-4" /> Thêm ghi chú / Phản hồi
                                </h3>
                                <textarea 
                                    placeholder="Nhập ghi chú hoặc dùng @ để nhắc tên đồng nghiệp..."
                                    className="w-full h-32 bg-slate-50 border border-slate-100 rounded-[2rem] p-6 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all placeholder:text-slate-300 placeholder:font-normal"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="bg-white p-8 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <button 
                        onClick={onClose}
                        className="px-10 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-black transition-all text-xs uppercase"
                    >
                        Đóng
                    </button>
                    
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-8 py-4 bg-[#0ea5e9] hover:bg-[#0284c7] text-white rounded-2xl font-black transition-all shadow-lg shadow-sky-100 text-xs uppercase">
                            <Download size={18} /> Xuất Profile
                        </button>
                        <button className="flex items-center gap-2 px-8 py-4 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-2xl font-black transition-all shadow-lg shadow-amber-100 text-xs uppercase">
                            <Edit size={18} /> Cập nhật Hợp đồng
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-10 py-4 bg-[#10b981] hover:bg-[#059669] text-white rounded-2xl font-black transition-all shadow-lg shadow-emerald-100 text-xs uppercase disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />} 
                            {isEdit ? 'Cập nhật' : 'Tạo Hồ sơ'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function FormField({ label, value, onChange, placeholder, type = 'text' }: { label: string, value: string, onChange: (v: string) => void, placeholder?: string, type?: string }) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
            <input 
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-slate-300 placeholder:font-normal"
            />
        </div>
    );
}

function FormSelect({ label, value, onChange, options }: { label: string, value: string, onChange: (v: string) => void, options: string[] }) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
            <select 
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all appearance-none cursor-pointer"
            >
                <option value="">- Chọn -</option>
                {options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </div>
    );
}

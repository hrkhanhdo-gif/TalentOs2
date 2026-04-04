'use client';

import { useState } from 'react';
import { 
    X, 
    Briefcase, 
    FileText, 
    RefreshCcw,
    CheckCircle2,
    XCircle,
    Plus,
    Users
} from 'lucide-react';
import { ticketApi, profileApi, projectApi, systemSettingsApi, companyApi, recruiterApi } from '@/lib/database';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

interface AddTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editTicket?: any; // Bổ sung prop để nhận ticket cần sửa
}

export function AddTicketModal({ isOpen, onClose, onSuccess, editTicket }: AddTicketModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'info' | 'jd'>('info');
    
    // Form fields complex
    const [formData, setFormData] = useState({
        projectId: '',
        projectName: '',
        position: '',
        quantity: 1,
        department: '',
        level: 'Nhân viên',
        workType: 'Toàn thời gian',
        office: '',
        
        // Yêu cầu
        gender: 'Không yêu cầu',
        age: '',
        education: 'Không yêu cầu',
        major: '',
        experience: '',
        
        // Quản lý
        managerId: '',
        recruiterId: '',
        dateNeeded: '',
        deadline: '',
        
        // JD
        jdTitle: '',
        jdDescription: '',
        jdRequirements: '',
        jdBenefits: '',
        
         // Phase 14: Career Website
        isPublic: false,
        salaryRange: ''
    });

    // Dynamic Lists
    const [projects, setProjects] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [positions, setPositions] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [recruiters, setRecruiters] = useState<any[]>([]);
    const [addresses, setAddresses] = useState<any[]>([]);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const [projData, deptData, posData, userData, recData, addrData] = await Promise.all([
                    projectApi.getAll(),
                    systemSettingsApi.getByType('DEPARTMENT'),
                    systemSettingsApi.getByType('POSITION'),
                    profileApi.getAll(),
                    recruiterApi.getAll(),
                    companyApi.getAddresses()
                ]);
                setProjects(projData);
                setDepartments(deptData);
                setPositions(posData);
                setUsers(userData);
                setRecruiters(recData);
                setAddresses(addrData || []);

                // Nếu là chế độ EDIT, điền dữ liệu vào form
                if (editTicket) {
                    setFormData({
                        projectId: editTicket.project_id || '',
                        projectName: '',
                        position: editTicket.position || '',
                        quantity: editTicket.quantity || 1,
                        department: editTicket.department || '',
                        level: editTicket.level || 'Nhân viên',
                        workType: editTicket.work_type || 'Toàn thời gian',
                        office: editTicket.office || '',
                        gender: editTicket.gender || 'Không yêu cầu',
                        age: editTicket.age || '',
                        education: editTicket.education || 'Không yêu cầu',
                        major: editTicket.major || '',
                        experience: editTicket.experience || '',
                        managerId: editTicket.manager_id || '',
                        recruiterId: editTicket.recruiter_id || '',
                        dateNeeded: editTicket.date_needed || '',
                        deadline: editTicket.deadline || '',
                        jdTitle: editTicket.jd_title || '',
                        jdDescription: editTicket.jd_description || '',
                        jdRequirements: editTicket.requirements || editTicket.jd_requirements || '',
                        jdBenefits: editTicket.jd_benefits || '',
                        isPublic: editTicket.is_public || false,
                        salaryRange: editTicket.salary_range || ''
                    });
                }
            } catch (error) {
                console.error("Lỗi khi load dữ liệu động cho Ticket:", error);
            }
        };
        if (isOpen) {
            if (!editTicket) {
                // Reset form nếu là tạo mới
                setFormData({
                    projectId: '', projectName: '', position: '', quantity: 1, department: '',
                    level: 'Nhân viên', workType: 'Toàn thời gian', office: '', gender: 'Không yêu cầu',
                    age: '', education: 'Không yêu cầu', major: '', experience: '', managerId: '',
                    recruiterId: '', dateNeeded: '', deadline: '', jdTitle: '', jdDescription: '',
                    jdRequirements: '', jdBenefits: '', isPublic: false, salaryRange: ''
                });
            }
            loadInitialData();
        }
    }, [isOpen, editTicket]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const cleanPosition = formData.position.includes(':') ? formData.position.split(':').pop() : formData.position;

            const ticketData = {
                position: cleanPosition || formData.position,
                department: formData.department,
                quantity: formData.quantity,
                deadline: formData.deadline,
                requirements: formData.jdRequirements,
                is_public: formData.isPublic,
                salary_range: formData.salaryRange,
                project_id: formData.projectId || null,
                level: formData.level,
                work_type: formData.workType,
                office: formData.office,
                gender: formData.gender,
                age: formData.age,
                education: formData.education,
                major: formData.major,
                experience: formData.experience,
                manager_id: formData.managerId || null,
                recruiter_id: formData.recruiterId || null,
                date_needed: formData.dateNeeded,
                jd_title: formData.jdTitle,
                jd_description: formData.jdDescription,
                jd_benefits: formData.jdBenefits
            };

            if (editTicket) {
                await ticketApi.update(editTicket.id, ticketData);
                toast.success('Cập nhật yêu cầu thành công!');
            } else {
                await ticketApi.create({
                    ...ticketData,
                    status: 'Pending'
                });
                toast.success('Đã lưu & Gửi yêu cầu thành công!');
            }
            
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to save ticket:', error);
            toast.error('Có lỗi xảy ra. Anh thử lại nhé!');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
                
                {/* Header Primary */}
                <div className="bg-primary p-4 flex justify-between items-center text-white sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5" />
                        <h2 className="text-sm font-bold tracking-wide text-white">
                            {editTicket ? 'Chỉnh sửa Yêu cầu Tuyển dụng' : 'Phiếu Yêu cầu Tuyển dụng'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6 custom-scrollbar">
                    
                    {/* Báo Cáo Nhanh (Stats Cards) */}
                    <div className="grid grid-cols-4 gap-4">
                        <StatCard label="SỐ LƯỢNG TUYỂN" value="0/1" color="bg-primary/5 text-primary" />
                        <StatCard label="CHI PHÍ ĐÃ CHI" value="0 đ" color="bg-primary/10 text-primary" />
                        <StatCard label="DEADLINE" sub="Ngày nữa" value="243" color="bg-amber-50 text-amber-600" />
                        <StatCard label="HIỆU QUẢ (%)" sub="(Đúng hạn/Yêu cầu)" value="0.0%" color="bg-primary/5 text-primary" />
                    </div>

                    {/* Danh sách Ứng viên trúng tuyển */}
                    <div className="bg-white border text-sm font-medium border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-slate-50 px-5 py-3 border-b flex items-center justify-between">
                            <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                <UsersIcon className="w-4 h-4" /> Ứng viên đã nhận việc
                            </h3>
                            <div className="flex gap-2">
                                 <button className="bg-primary hover:opacity-90 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"><Plus className="w-3 h-3"/> Tạo Yêu cầu</button>
                                 <button className="bg-white border px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"><RefreshCcw className="w-3 h-3 text-slate-500"/></button>
                            </div>
                        </div>
                        <div className="p-10 text-center text-slate-400 text-xs italic bg-white border-b border-slate-100">
                             Chưa có ứng viên trúng tuyển.
                        </div>
                        <div className="px-5 py-3 text-xs font-bold text-primary uppercase tracking-widest hover:underline cursor-pointer transition-colors">
                             CHI TIẾT HIỆU SUẤT RECRUITER
                        </div>
                    </div>

                    {/* Block Phê duyệt Ticket */}
                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 shadow-sm space-y-4">
                        <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" /> Phê duyệt Ticket (Admin Only)
                        </h3>
                        <div className="flex items-end gap-4">
                             <div className="flex-1 space-y-1.5">
                                 <label className="text-[10px] font-bold text-sky-700 uppercase tracking-wider">Phân công Recruiter</label>
                                 <select 
                                    value={formData.recruiterId}
                                    onChange={(e) => setFormData({...formData, recruiterId: e.target.value})}
                                    className="w-full bg-white border border-sky-200 rounded-xl px-4 py-2.5 text-sm font-bold text-sky-900 shadow-sm outline-none"
                                 >
                                     <option value="">-- Chọn Recruiter --</option>
                                     
                                     {/* Nhóm 1: Chuyên viên tuyển dụng (từ bảng recruiters) */}
                                     {recruiters.length > 0 && (
                                         <optgroup label="Đội ngũ Tuyển dụng">
                                             {recruiters.map(r => (
                                                 <option key={r.id} value={r.id}>
                                                     {r.name} (Chuyên viên)
                                                 </option>
                                             ))}
                                         </optgroup>
                                     )}

                                     {/* Nhóm 2: Quản lý & Admin (từ bảng profiles) */}
                                     <optgroup label="Tài khoản Hệ thống">
                                         {users.map(u => (
                                             <option key={u.id} value={u.id}>
                                                 {u.full_name || u.username} ({u.role || 'Thành viên'})
                                             </option>
                                         ))}
                                     </optgroup>
                                 </select>
                             </div>
                             <button className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-90 transition-all">Duyệt</button>
                             <button className="bg-rose-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-rose-600 transition-colors">Từ chối</button>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                             <p className="text-xs text-primary font-bold">Quản lý Chi phí</p>
                             <button className="text-primary text-xs font-bold hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Thêm chi phí</button>
                        </div>
                    </div>

                    {/* Tabs Box */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="flex border-b border-slate-200">
                            <button 
                                onClick={() => setActiveTab('info')}
                                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${activeTab === 'info' ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                            >
                                <div className={`w-3 h-3 rounded-full ${activeTab === 'info' ? 'bg-primary' : 'bg-slate-300'}`}></div> Thông tin yêu cầu
                            </button>
                            <button 
                                onClick={() => setActiveTab('jd')}
                                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2 ${activeTab === 'jd' ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                            >
                                <Briefcase className={`w-4 h-4 ${activeTab === 'jd' ? 'text-primary' : 'text-slate-400'}`} /> Thông tin tuyển dụng (JD)
                            </button>
                        </div>

                        <div className="p-6">
                            {activeTab === 'info' ? (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-3 gap-6">
                                        <div className="space-y-1.5 col-span-2">
                                            <label className="text-xs font-bold text-slate-600">Dự án</label>
                                            <select 
                                                value={formData.projectId}
                                                onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                            >
                                                <option value="">-- Chọn dự án --</option>
                                                {projects.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-600">Vị trí/Chức danh</label>
                                            <select 
                                                value={formData.position}
                                                onChange={(e) => setFormData({...formData, position: e.target.value})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                            >
                                                <option value="">-- Chọn vị trí --</option>
                                                 {positions
                                                    .filter(p => !formData.department || (p.value?.deptId && departments.find(d => d.key === formData.department)?.id === p.value.deptId))
                                                    .map(p => {
                                                        const cleanName = p.key.includes(':') ? p.key.split(':').pop() : p.key;
                                                        return <option key={p.id} value={p.key}>{cleanName}</option>
                                                    })
                                                 }
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-600">Số lượng</label>
                                            <input type="number" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-600">Phòng ban</label>
                                             <select 
                                                value={formData.department}
                                                onChange={(e) => setFormData({...formData, department: e.target.value, position: ''})}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                            >
                                                <option value="">-- Chọn phòng ban --</option>
                                                {departments.map(d => (
                                                    <option key={d.id} value={d.key}>{d.key}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-600">Hình thức LV</label>
                                            <select value={formData.workType} onChange={(e) => setFormData({...formData, workType: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
                                                <option value="Toàn thời gian">Toàn thời gian</option>
                                                <option value="Bán thời gian">Bán thời gian</option>
                                                <option value="Thực tập">Thực tập</option>
                                                <option value="Freelance">Freelance</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5 col-span-2">
                                            <label className="text-xs font-bold text-slate-600">Văn phòng / Địa điểm</label>
                                            <select 
                                                value={formData.office} 
                                                onChange={(e) => setFormData({...formData, office: e.target.value})} 
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                            >
                                                <option value="">-- Chọn văn phòng --</option>
                                                {addresses.map(addr => (
                                                    <option key={addr.id} value={addr.address}>{addr.address}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div>
                                         <h4 className="text-sm font-bold text-blue-600 border-b border-blue-100 pb-2 mb-4">Yêu cầu sơ bộ ứng viên</h4>
                                         <div className="grid grid-cols-3 gap-4">
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Giới tính</label>
                                                   <select 
                                                        value={formData.gender} 
                                                        onChange={(e) => setFormData({...formData, gender: e.target.value})}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none"
                                                   >
                                                       <option value="Không yêu cầu">Không yêu cầu</option>
                                                       <option value="Nam">Nam</option>
                                                       <option value="Nữ">Nữ</option>
                                                   </select>
                                              </div>
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Độ tuổi</label>
                                                   <input 
                                                        value={formData.age} 
                                                        onChange={(e) => setFormData({...formData, age: e.target.value})}
                                                        placeholder="VD: 22 - 30"
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none" 
                                                   />
                                              </div>
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Trình độ</label>
                                                   <select 
                                                        value={formData.education} 
                                                        onChange={(e) => setFormData({...formData, education: e.target.value})}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-teal-500/20 outline-none"
                                                   >
                                                       <option value="Không yêu cầu">Không yêu cầu</option>
                                                       <option value="Đại học">Đại học</option>
                                                       <option value="Cao đẳng">Cao đẳng</option>
                                                       <option value="Thạc sĩ">Thạc sĩ</option>
                                                   </select>
                                              </div>
                                              <div className="space-y-1.5 col-span-2">
                                                   <label className="text-xs font-bold text-slate-600">Chuyên ngành</label>
                                                   <input 
                                                        value={formData.major} 
                                                        onChange={(e) => setFormData({...formData, major: e.target.value})}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none" 
                                                   />
                                              </div>
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Kinh nghiệm</label>
                                                   <input 
                                                        value={formData.experience} 
                                                        onChange={(e) => setFormData({...formData, experience: e.target.value})}
                                                        placeholder="VD: 2 năm"
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none" 
                                                   />
                                              </div>
                                         </div>
                                    </div>
                                    
                                    <div>
                                         <h4 className="text-sm font-bold text-blue-600 border-b border-blue-100 pb-2 mb-4">Thời gian & Quản lý</h4>
                                         <div className="grid grid-cols-3 gap-4">
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Quản lý trực tiếp</label>
                                                   <select 
                                                        value={formData.managerId}
                                                        onChange={(e) => setFormData({...formData, managerId: e.target.value})}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                                   >
                                                       <option value="">-- Chọn Quản lý --</option>
                                                       {users.filter(u => u.role === 'Manager' || u.role === 'Admin').map(u => (
                                                           <option key={u.id} value={u.id}>{u.full_name || u.username}</option>
                                                       ))}
                                                   </select>
                                              </div>
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Ngày cần NS</label>
                                                   <input type="date" value={formData.dateNeeded} onChange={(e) => setFormData({...formData, dateNeeded: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none" />
                                              </div>
                                              <div className="space-y-1.5">
                                                   <label className="text-xs font-bold text-slate-600">Hạn định tuyển</label>
                                                   <input type="date" value={formData.deadline} onChange={(e)=>setFormData({...formData, deadline: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:border-blue-500 outline-none transition-all" />
                                              </div>
                                         </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                     <div className="space-y-1.5">
                                         <label className="text-sm font-bold text-teal-600">Tiêu đề tin tuyển dụng</label>
                                         <input value={formData.jdTitle} onChange={(e) => setFormData({...formData, jdTitle: e.target.value})} className="w-full bg-white border-2 border-teal-200 rounded-xl px-4 py-2.5 font-bold text-slate-800 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                                         <p className="text-[10px] text-slate-400 italic mt-1">Gợi ý: Tên chức danh + Nơi làm việc (VD: Business Development Manager - HN)</p>
                                     </div>
                                     <div className="space-y-1.5">
                                         <label className="text-sm font-bold text-teal-600">Mô tả công việc</label>
                                         <textarea rows={4} value={formData.jdDescription} onChange={(e) => setFormData({...formData, jdDescription: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-4 text-sm font-medium text-slate-700 leading-relaxed focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                                     </div>
                                     <div className="space-y-1.5">
                                         <label className="text-sm font-bold text-rose-500">Yêu cầu công việc</label>
                                         <textarea rows={4} value={formData.jdRequirements} onChange={(e) => setFormData({...formData, jdRequirements: e.target.value})} className="w-full bg-rose-50/30 border border-rose-200 rounded-xl p-4 text-sm font-medium text-slate-700 leading-relaxed focus:ring-2 focus:ring-rose-500/20 outline-none transition-all" />
                                     </div>
                                     <div className="space-y-1.5">
                                         <label className="text-sm font-bold text-emerald-600">Quyền lợi</label>
                                         <textarea rows={4} value={formData.jdBenefits} onChange={(e) => setFormData({...formData, jdBenefits: e.target.value})} className="w-full bg-emerald-50/30 border border-emerald-200 rounded-xl p-4 text-sm font-medium text-slate-700 leading-relaxed focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all" />
                                     </div>

                                     {/* Phase 14: Career Settings */}
                                     <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                         <div className="space-y-1">
                                             <label className="text-sm font-black text-slate-700 uppercase tracking-tight">Đăng tuyển công khai</label>
                                             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hiển thị vị trí này trên trang Career Website</p>
                                         </div>
                                         <div className="flex items-center gap-4">
                                             <input 
                                                 type="text" 
                                                 placeholder="Ví dụ: 15 - 25 triệu"
                                                 value={formData.salaryRange}
                                                 onChange={(e) => setFormData({...formData, salaryRange: e.target.value})}
                                                 className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 w-40 outline-none"
                                             />
                                             <button 
                                                 type="button"
                                                 onClick={() => setFormData({...formData, isPublic: !formData.isPublic})}
                                                 className={`w-12 h-6 rounded-full transition-all relative ${formData.isPublic ? 'bg-blue-600' : 'bg-slate-200'}`}
                                             >
                                                 <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isPublic ? 'left-7' : 'left-1'}`}></div>
                                             </button>
                                         </div>
                                     </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* Footer Submit */}
                <div className="p-5 border-t border-slate-100 bg-white flex justify-center gap-4 sticky bottom-0 z-20 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
                    <button
                        type="button"
                        onClick={onClose}
                        className="py-2.5 px-8 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
                    >
                        <X className="w-4 h-4" /> Hủy
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="py-2.5 px-8 bg-primary hover:opacity-90 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                        {isLoading ? 'Đang lưu...' : <><CheckCircle2 className="w-4 h-4" /> {editTicket ? 'Cập nhật Yêu cầu' : 'Lưu & Gửi yêu cầu'}</>}
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, sub, value, color }: { label: string, sub?: string, value: string, color: string }) {
    return (
        <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center ${color} border-current/20`}>
             <p className="text-[10px] uppercase font-black tracking-widest opacity-80 mb-1">{label}</p>
             <p className="text-3xl font-black">{value}</p>
             {sub && <p className="text-[10px] font-bold mt-1 opacity-70">{sub}</p>}
        </div>
    )
}

// Bổ sung icon Users 
function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

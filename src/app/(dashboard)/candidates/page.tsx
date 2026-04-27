'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Users,
    Search,
    Filter,
    Plus,
    MoreHorizontal,
    Mail,
    Calendar,
    LayoutGrid,
    List,
    Download,
    Loader2,
    RefreshCcw,
    AtSign,
    FileText,
    Eye,
    Edit,
    Trash2,
    Briefcase
} from 'lucide-react';
import { AddCandidateModal } from '@/components/candidates/add-candidate-modal';
import CandidateDetailModal from '@/components/candidates/CandidateDetailModal';
import KanbanBoard from '@/components/kanban/kanban-board';
import { candidateApi, systemSettingsApi, projectApi, ticketApi, recruiterApi } from '@/lib/database';
import { Candidate } from '@/lib/types';
import { useAppContext } from '@/context/AppContext';
import { BulkActionBar } from '@/components/candidates/BulkActionBar';
import EmailComposeModal from '@/components/talentmail/EmailComposeModal';
import toast from 'react-hot-toast';

export default function CandidatesPage() {
    const { t, language } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
    const [activeTab, setActiveTab] = useState<'all' | 'talent_pool'>('all');
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters and Search
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterPosition, setFilterPosition] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterRecruiter, setFilterRecruiter] = useState('');
    const [filterProject, setFilterProject] = useState('');
    const [filterTicket, setFilterTicket] = useState('');

    const [projectOptions, setProjectOptions] = useState<string[]>([]);
    const [ticketOptions, setTicketOptions] = useState<string[]>([]);
    const [departmentOptions, setDepartmentOptions] = useState<string[]>([]);
    const [positionOptions, setPositionOptions] = useState<string[]>([]);
    const [recruiterOptions, setRecruiterOptions] = useState<string[]>([]);

    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isBulkProcessing, setIsBulkProcessing] = useState(false);
    const [isBulkEmailModalOpen, setIsBulkEmailModalOpen] = useState(false);
    
    // Individual Actions State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedEditCandidate, setSelectedEditCandidate] = useState<Candidate | null>(null);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [selectedEmailCandidate, setSelectedEmailCandidate] = useState<Candidate | null>(null);

    const refreshData = async () => {
        setLoading(true);
        try {
            const data = await candidateApi.getAll();
            setCandidates(data as Candidate[]);
            
            // Handle query param for direct link from AI Assistant
            const urlParams = new URLSearchParams(window.location.search);
            const candidateId = urlParams.get('id');
            if (candidateId) {
                const candidate = (data as Candidate[]).find(c => c.id === candidateId);
                if (candidate) {
                    setSelectedCandidate(candidate);
                    setIsDetailModalOpen(true);
                }
            }
        } catch (error) {
            console.error("Error fetching candidates:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadFiltersData = async () => {
        try {
            const depts = await systemSettingsApi.getByType('DEPARTMENT').catch(()=>[]);
            const pos = await systemSettingsApi.getByType('POSITION').catch(()=>[]);
            const recs = await recruiterApi.getAll().catch(()=>[]);
            const projs = await projectApi.getAll().catch(()=>[]);
            const ticks = await ticketApi.getAll().catch(()=>[]);

            setProjectOptions((projs as any[]).map(p => p.name).filter(Boolean));
            setTicketOptions((ticks as any[]).map(t => t.position).filter(Boolean));
            setDepartmentOptions((depts as any[]).map(d => d.key).filter(Boolean));
            setPositionOptions((pos as any[]).map(p => p.key?.includes(':') ? p.key.split(':')[1] : p.key).filter(Boolean));
            setRecruiterOptions((recs as any[]).map(r => r.name).filter(Boolean));
        } catch (e) {
            console.error('Lỗi khi tải dữ liệu bộ lọc:', e);
        }
    };

    useEffect(() => {
        const init = async () => {
            await refreshData();
            await loadFiltersData();
        };
        init();
    }, []);

    const toggleSelectAll = () => {
        const currentCandidates = activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates;
        if (selectedIds.length === currentCandidates.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(currentCandidates.map(c => c.id));
        }
    };

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleBulkMoveStage = async (stage: string) => {
        setIsBulkProcessing(true);
        try {
            await Promise.all(selectedIds.map(id => candidateApi.updateStatus(id, stage)));
            toast.success(`Đã chuyển ${selectedIds.length} ứng viên sang ${stage}`);
            setSelectedIds([]);
            refreshData();
        } catch (error) {
            toast.error("Lỗi khi chuyển trạng thái hàng loạt.");
        } finally {
            setIsBulkProcessing(false);
        }
    };

    const handleBulkArchive = async () => {
        if (!window.confirm(`Bạn có chắc muốn lưu trữ ${selectedIds.length} ứng viên này?`)) return;
        setIsBulkProcessing(true);
        try {
            await Promise.all(selectedIds.map(id => candidateApi.updateStatus(id, 'Archived')));
            toast.success(`Đã lưu trữ ${selectedIds.length} ứng viên.`);
            setSelectedIds([]);
            refreshData();
        } catch (error) {
            toast.error("Lỗi khi lưu trữ hàng loạt.");
        } finally {
            setIsBulkProcessing(false);
        }
    };

    const handleBulkDownload = () => {
        toast.success(`Đang nén ${selectedIds.length} tệp hồ sơ... Vui lòng đợi trong giây lát.`);
        // In a real app, this would trigger a server-side zip generation
        setTimeout(() => {
            toast.success("Tải xuống đã sẵn sàng!");
        }, 2000);
    };

    const handleViewCV = (cvUrl: string | undefined) => {
        if (cvUrl) {
            window.open(cvUrl, '_blank');
        } else {
            toast.error("Ứng viên này chưa có tệp CV đính kèm.");
        }
    };

    const handleDeleteCandidate = async (id: string, name: string) => {
        if (window.confirm(`Bạn có chắc chắn muốn xóa hồ sơ của ứng viên ${name}? Thao tác này không thể hoàn tác.`)) {
            try {
                await candidateApi.delete(id);
                toast.success(`Đã xóa hồ sơ ứng viên ${name}.`);
                refreshData();
            } catch (error) {
                toast.error("Lỗi khi xóa ứng viên.");
            }
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-[1.25rem] flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Users className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('candidates_list') || 'Danh sách Ứng viên'}</h1>
                        <p className="text-sm text-slate-500 font-bold mt-1">{t('candidates_desc') || 'Quản lý toàn bộ hồ sơ ứng viên trên hệ thống'}</p>
                    </div>
                </div>
                
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-slate-900 hover:bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-3 shadow-xl transition-all active:scale-95 text-xs uppercase tracking-widest"
                >
                    <Plus className="w-4 h-4" /> {t('add_cv') || 'Thêm Ứng viên'}
                </button>
            </div>

            {/* Main Control Bar */}
            <div className="flex flex-col xl:flex-row justify-between items-center bg-white p-3 rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 gap-4 relative z-10 w-full overflow-hidden">
                <div className="flex bg-slate-50 p-1.5 rounded-[1.5rem] w-full xl:w-auto overflow-x-auto custom-scrollbar">
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`px-6 py-3 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'all' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/50'}`}
                    >
                        Tất cả hồ sơ
                    </button>
                    <button
                        onClick={() => setActiveTab('talent_pool')}
                        className={`px-6 py-3 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'talent_pool' ? 'bg-amber-400 text-white shadow-md shadow-amber-400/30' : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'}`}
                    >
                        Talent Pool
                    </button>
                </div>

                <div className="flex gap-3 w-full xl:w-auto items-center xl:ml-auto">
                    <div className="relative group flex-1 md:w-80">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={'Tìm kiếm ứng viên...'}
                            className="pl-11 pr-4 py-3 bg-slate-50 hover:bg-slate-100 border border-transparent rounded-[1.25rem] w-full text-sm font-bold text-slate-700 focus:bg-white focus:border-blue-200 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:font-medium placeholder:text-slate-400"
                        />
                    </div>
                    
                    <div className="flex bg-slate-50 p-1.5 rounded-[1.5rem] shrink-0">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:bg-slate-200/50'}`}
                        >
                            <List className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('kanban')}
                            className={`p-3 rounded-xl transition-all ${viewMode === 'kanban' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:bg-slate-200/50'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-[1.5rem] text-slate-400 hover:text-slate-700 transition-all shrink-0" onClick={refreshData}>
                        <RefreshCcw className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <AddCandidateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onRefresh={refreshData}
            />

            <AddCandidateModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedEditCandidate(null);
                }}
                onRefresh={refreshData}
                initialData={selectedEditCandidate}
            />

            {selectedCandidate && (
                <CandidateDetailModal
                    isOpen={isDetailModalOpen}
                    onClose={() => {
                        setIsDetailModalOpen(false);
                        setSelectedCandidate(null);
                        // Clear query param
                        window.history.replaceState(null, '', '/candidates');
                    }}
                    candidate={selectedCandidate}
                />
            )}



            {(() => {
                // Filtering
                let filtered = activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates;

                if (searchQuery) {
                    const q = searchQuery.toLowerCase();
                    filtered = filtered.filter(c => 
                        (c.name?.toLowerCase().includes(q)) ||
                        (c.email?.toLowerCase().includes(q)) ||
                        (c.phone?.toLowerCase().includes(q))
                    );
                }

                if (filterDepartment) filtered = filtered.filter(c => c.department === filterDepartment);
                if (filterPosition)   filtered = filtered.filter(c => c.position === filterPosition);
                if (filterRecruiter)  filtered = filtered.filter(c => c.recruiter === filterRecruiter);
                if (filterStatus)     filtered = filtered.filter(c => c.contact_status === filterStatus);
                // @ts-ignore
                if (filterProject)    filtered = filtered.filter(c => c.project === filterProject || c.project_id === filterProject);
                // @ts-ignore
                if (filterTicket)     filtered = filtered.filter(c => c.ticket === filterTicket || c.ticket_id === filterTicket);

                const contactStatusOptions = ['Mới tiếp nhận', 'Đã liên lạc', 'Đang trao đổi', 'Không bắt máy', 'Đã kết thúc'];

                return (
                    <div className="space-y-6">
                        {/* BỘ LỌC ỨNG VIÊN */}
                        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/20">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-[0.8rem] bg-blue-50 text-blue-500 flex items-center justify-center">
                                        <Filter className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Bộ lọc nâng cao</h3>
                                </div>
                                <button 
                                    onClick={() => { setSearchQuery(''); setFilterDepartment(''); setFilterPosition(''); setFilterProject(''); setFilterTicket(''); setFilterRecruiter(''); setFilterStatus(''); }}
                                    className="text-[10px] font-black text-slate-400 hover:text-rose-500 uppercase tracking-widest flex items-center gap-1.5 transition-colors bg-slate-50 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-transparent hover:border-rose-100"
                                >
                                    <RefreshCcw className="w-3 h-3" /> Đặt lại
                                </button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                                <FilterSelect placeholder={'Dự án'} options={projectOptions} value={filterProject} onChange={setFilterProject} />
                                <FilterSelect placeholder={'Ticket'} options={ticketOptions} value={filterTicket} onChange={setFilterTicket} />
                                <FilterSelect placeholder={'Phòng ban'} options={departmentOptions} value={filterDepartment} onChange={setFilterDepartment} />
                                <FilterSelect placeholder={'Vị trí'} options={positionOptions} value={filterPosition} onChange={setFilterPosition} />
                                <FilterSelect placeholder={'Recruiter'} options={recruiterOptions} value={filterRecruiter} onChange={setFilterRecruiter} />
                                <FilterSelect placeholder={'Tình trạng liên hệ'} options={contactStatusOptions} value={filterStatus} onChange={setFilterStatus} />
                            </div>
                        </div>

                    {viewMode === 'kanban' ? (
                        <KanbanBoard 
                            // @ts-ignore
                            candidates={filtered} 
                            onCandidateClick={(c: Candidate) => {
                                setSelectedCandidate(c);
                                setIsDetailModalOpen(true);
                            }}
                        />
                    ) : (
                    <div className="bg-white  rounded-[2.5rem] border border-slate-100  shadow-2xl shadow-slate-200/50  overflow-hidden min-h-[500px]">
                        {/* TABLE - Premium Style */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50  text-[10px] font-black text-slate-400  uppercase tracking-[0.15em] border-b border-slate-100 ">
                                        <th className="px-8 py-5 w-10">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedIds.length > 0 && selectedIds.length === filtered.length}
                                                onChange={() => {
                                                    if (selectedIds.length === filtered.length) setSelectedIds([]);
                                                    else setSelectedIds(filtered.map(c => c.id));
                                                }}
                                                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/20"
                                            />
                                        </th>
                                        <th className="px-6 py-5">ID</th>
                                        <th className="px-6 py-5">{t('full_name') || 'Full Name'}</th>
                                        <th className="px-6 py-5">{t('position')}</th>
                                        <th className="px-6 py-5">{t('start_date')}</th>
                                        <th className="px-6 py-5">{t('status')}</th>
                                        <th className="px-8 py-5 text-right">{t('actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 ">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-32 text-center text-slate-400">
                                                <div className="flex flex-col items-center gap-4">
                                                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                                                    <span className="text-xs font-black uppercase tracking-widest">{t('loading_data')}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-32 text-center text-slate-400  font-bold italic">
                                                {t('no_data') || 'Không tìm thấy kết quả phù hợp'}
                                            </td>
                                        </tr>
                                    ) : filtered.map((candidate) => (
                                        <tr 
                                            key={candidate.id} 
                                            className={`hover:bg-slate-50/80 transition-all group cursor-pointer ${selectedIds.includes(candidate.id) ? 'bg-blue-50/50' : ''}`} 
                                            onClick={() => {
                                                setSelectedCandidate(candidate);
                                                setIsDetailModalOpen(true);
                                            }}
                                        >
                                            <td className="px-8 py-5" onClick={(e) => e.stopPropagation()}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedIds.includes(candidate.id)}
                                                    onChange={() => toggleSelect(candidate.id)}
                                                    className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/20"
                                                />
                                            </td>
                                            <td className="px-6 py-5 text-[11px] font-bold text-slate-400  transition-colors">
                                                C177{candidate.id.replace(/-/g, '').slice(0, 8).toUpperCase()}
                                            </td>
                                            <td className="px-6 py-5">
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedCandidate(candidate);
                                                        setIsDetailModalOpen(true);
                                                    }}
                                                    className="font-extrabold text-primary hover:underline transition-all text-left"
                                                >
                                                    {candidate.name}
                                                </button>
                                            </td>
                                            <td className="px-6 py-5 text-xs font-bold text-slate-600  transition-colors">
                                                {candidate.position || t('not_updated')}
                                            </td>
                                            <td className="px-6 py-5 text-xs font-bold text-slate-500  transition-colors">
                                                {new Date(candidate.created_at).toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN')}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="bg-primary text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-tighter shadow-sm flex items-center gap-1.5 w-max">
                                                    <div className="w-1 h-1 bg-white rounded-full"></div>
                                                    {candidate.status || t('new')}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-end gap-2 pr-2">
                                                    <ActionBtn 
                                                        icon={AtSign} 
                                                        color="hover:text-blue-500" 
                                                        onClick={() => {
                                                            setSelectedEmailCandidate(candidate);
                                                            setIsEmailModalOpen(true);
                                                        }}
                                                    />
                                                    <ActionBtn 
                                                        icon={FileText} 
                                                        color="hover:text-emerald-500" 
                                                        onClick={() => handleViewCV(candidate.cv_url)}
                                                    />
                                                    <ActionBtn 
                                                        icon={Eye} 
                                                        color="hover:text-sky-500" 
                                                        onClick={() => {
                                                            setSelectedCandidate(candidate);
                                                            setIsDetailModalOpen(true);
                                                        }}
                                                    />
                                                    <ActionBtn 
                                                        icon={Edit} 
                                                        color="hover:text-amber-500" 
                                                        onClick={() => {
                                                            setSelectedEditCandidate(candidate);
                                                            setIsEditModalOpen(true);
                                                        }}
                                                    />
                                                    <ActionBtn 
                                                        icon={Trash2} 
                                                        color="hover:text-rose-500" 
                                                        onClick={() => handleDeleteCandidate(candidate.id, candidate.name)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        <div className="p-6 bg-slate-50/50  border-t border-slate-100  flex justify-between items-center">
                            <span className="text-xs font-black text-slate-400  uppercase tracking-widest">
                                Đang hiển thị: <span className="text-slate-900 ">{filtered.length}</span> / {candidates.length} ứng viên
                            </span>
                        </div>
                    </div>
                    )}
                </div>
            );
            })()}

            <BulkActionBar 
                selectedCount={selectedIds.length}
                onClear={() => setSelectedIds([])}
                onMoveStage={handleBulkMoveStage}
                onSendEmail={() => setIsBulkEmailModalOpen(true)}
                onArchive={handleBulkArchive}
                onDownload={handleBulkDownload}
                isProcessing={isBulkProcessing}
            />

            {isBulkEmailModalOpen && (
                <EmailComposeModal 
                    onClose={() => setIsBulkEmailModalOpen(false)}
                    onSuccess={() => {
                        toast.success("Đã hoàn tất gửi email hàng loạt.");
                        setSelectedIds([]);
                        setIsBulkEmailModalOpen(false);
                    }}
                    initialData={{
                        to: candidates
                            .filter(c => selectedIds.includes(c.id))
                            .map(c => c.email)
                            .filter(Boolean)
                            .join(', ')
                    }}
                />
            )}

            {isEmailModalOpen && selectedEmailCandidate && (
                <EmailComposeModal 
                    onClose={() => {
                        setIsEmailModalOpen(false);
                        setSelectedEmailCandidate(null);
                    }}
                    onSuccess={() => {
                        toast.success(`Đã gửi email cho ${selectedEmailCandidate.name}`);
                        setIsEmailModalOpen(false);
                        setSelectedEmailCandidate(null);
                    }}
                    initialData={{
                        to: selectedEmailCandidate.email
                    }}
                />
            )}
        </div>
    );
}

function FilterSelect({ placeholder, options, value, onChange, disabled }: { placeholder: string, options?: string[], value?: string, onChange?: (val: string) => void, disabled?: boolean }) {
    return (
        <select 
            disabled={disabled}
            value={value || ""} 
            onChange={(e) => onChange?.(e.target.value)}
            className={`w-full bg-slate-50 hover:bg-slate-100 border border-transparent focus:border-blue-500/30 px-4 py-3 rounded-[1rem] text-xs font-bold text-slate-600 outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.6em_0.6em] bg-no-repeat bg-[position:right_1rem_center]`}
        >
            <option value="">{placeholder}</option>
            {options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    );
}

function ActionBtn({ icon: Icon, color, onClick }: { icon: any, color: string, onClick?: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={`p-2 bg-transparent text-slate-300 ${color} hover:bg-white hover:shadow-md rounded-lg transition-all border border-transparent hover:border-slate-100`}
        >
            <Icon className="w-4 h-4" />
        </button>
    );
}

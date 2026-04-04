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
import { candidateApi } from '@/lib/database';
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

    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isBulkProcessing, setIsBulkProcessing] = useState(false);
    const [isBulkEmailModalOpen, setIsBulkEmailModalOpen] = useState(false);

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

    useEffect(() => {
        refreshData();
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

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900  tracking-tight">{t('candidates_list')}</h1>
                        <p className="text-slate-500  font-medium">{t('candidates_desc')}</p>
                    </div>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder={t('search_candidate_placeholder')}
                            className="pl-10 pr-4 py-2.5 bg-white  border border-slate-200  rounded-xl w-64 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all shadow-sm "
                        />
                    </div>
                    
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-primary hover:opacity-90 text-white px-6 py-3 rounded-xl font-black flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" /> {t('add_cv')}
                    </button>

                    <button className="p-3 bg-white  border border-slate-200  rounded-xl text-slate-400 hover:text-primary hover:border-primary/20 transition-all shadow-sm">
                        <RefreshCcw className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <AddCandidateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onRefresh={refreshData}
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

            {/* Tabs & Chế độ xem */}
            <div className="flex justify-between items-center mb-2">
                <div className="bg-slate-100  p-1.5 rounded-2xl flex gap-1 shadow-inner">
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${activeTab === 'all' ? 'bg-white  shadow-md text-primary' : 'text-slate-500  hover:text-slate-700'}`}
                    >
                        {t('all_candidates')}
                    </button>
                    <button
                        onClick={() => setActiveTab('talent_pool')}
                        className={`px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${activeTab === 'talent_pool' ? 'bg-amber-100  shadow-md text-amber-600' : 'text-slate-500  hover:text-slate-700'}`}
                    >
                        ⭐ Talent Pool
                    </button>
                </div>

                <div className="bg-slate-100  p-1.5 rounded-2xl flex gap-1 shadow-inner">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${viewMode === 'list' ? 'bg-white  shadow-md text-primary' : 'text-slate-500  hover:text-slate-700'}`}
                    >
                        <List className="w-4 h-4" /> {t('list')}
                    </button>
                    <button
                        onClick={() => setViewMode('kanban')}
                        className={`px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${viewMode === 'kanban' ? 'bg-white  shadow-md text-primary' : 'text-slate-500  hover:text-slate-700'}`}
                    >
                        <LayoutGrid className="w-4 h-4" /> {t('kanban_board')}
                    </button>
                </div>
            </div>

            {viewMode === 'kanban' ? (
                <KanbanBoard 
                    // @ts-ignore
                    candidates={activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates} 
                    onCandidateClick={(c: Candidate) => {
                        setSelectedCandidate(c);
                        setIsDetailModalOpen(true);
                    }}
                />
            ) : (
                <div className="space-y-6">
                    {/* BỘ LỌC ỨNG VIÊN - Screenshot 1 Style */}
                    <div className="bg-white  p-6 rounded-[2rem] border border-slate-100  shadow-xl shadow-slate-200/40  space-y-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400  uppercase tracking-[0.2em] mb-2">
                            <Filter className="w-3 h-3" /> {t('kanban_filter')}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                            <FilterSelect placeholder={t('all_projects')} />
                            <FilterSelect placeholder={t('all_tickets')} />
                            <FilterSelect placeholder={t('department')} />
                            <FilterSelect placeholder={t('all_positions')} />
                            <FilterSelect placeholder={t('assignee')} />
                            <FilterSelect placeholder={t('all_statuses')} />
                        </div>
                        <div className="flex items-center gap-4 pt-2">
                             <div className="flex items-center gap-2 bg-slate-50  px-4 py-2 rounded-xl border border-slate-100 ">
                                <input type="date" className="bg-transparent border-none text-xs font-bold text-slate-600  outline-none" />
                                <span className="text-slate-300 ">→</span>
                                <input type="date" className="bg-transparent border-none text-xs font-bold text-slate-600  outline-none" />
                             </div>
                             <button className="text-xs font-black text-primary hover:underline uppercase tracking-widest ml-auto flex items-center gap-2">
                                <RefreshCcw className="w-3 h-3" /> {t('refresh')}
                             </button>
                        </div>
                    </div>

                    {/* TABLE - Premium Style */}
                    <div className="bg-white  rounded-[2.5rem] border border-slate-100  shadow-2xl shadow-slate-200/50  overflow-hidden min-h-[500px]">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50  text-[10px] font-black text-slate-400  uppercase tracking-[0.15em] border-b border-slate-100 ">
                                        <th className="px-8 py-5 w-10">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedIds.length > 0 && selectedIds.length === (activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates).length}
                                                onChange={toggleSelectAll}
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
                                    ) : (activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates).length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-32 text-center text-slate-400  font-bold italic">
                                                {t('no_data')}
                                            </td>
                                        </tr>
                                    ) : (activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates).map((candidate) => (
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
                                                    <ActionBtn icon={AtSign} color="hover:text-blue-500" />
                                                    <ActionBtn icon={FileText} color="hover:text-emerald-500" />
                                                    <ActionBtn 
                                                        icon={Eye} 
                                                        color="hover:text-sky-500" 
                                                        onClick={() => {
                                                            setSelectedCandidate(candidate);
                                                            setIsDetailModalOpen(true);
                                                        }}
                                                    />
                                                    <ActionBtn icon={Edit} color="hover:text-amber-500" />
                                                    <ActionBtn icon={Trash2} color="hover:text-rose-500" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        <div className="p-6 bg-slate-50/50  border-t border-slate-100  flex justify-between items-center">
                            <span className="text-xs font-black text-slate-400  uppercase tracking-widest">
                                {t('total_count')}: <span className="text-slate-900 ">{(activeTab === 'talent_pool' ? candidates.filter(c => c.is_talent_pool) : candidates).length}</span> {t('candidates')}
                            </span>
                        </div>
                    </div>
                </div>
            )}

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
        </div>
    );
}

function FilterSelect({ placeholder }: { placeholder: string }) {
    return (
        <select className="bg-slate-50/80  border border-slate-100  p-2.5 rounded-xl text-xs font-bold text-slate-500  outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white  transition-all appearance-none cursor-pointer">
            <option>{placeholder}</option>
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

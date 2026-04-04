'use client';

import { useState, useEffect } from 'react';
import {
    Briefcase,
    Search,
    Plus,
    MoreHorizontal,
    Calendar,
    ChevronRight,
    Loader2,
    FileText,
    TrendingUp,
    Users,
    CheckCircle2,
    XCircle,
    Eye,
    Edit3,
    Trash2,
    Hash,
    DollarSign,
    Target
} from 'lucide-react';
import { ProjectDetailModal } from '@/components/projects/project-detail-modal';
import { AddProjectModal } from '@/components/projects/add-project-modal';
import { AddTicketModal } from '@/components/tickets/add-ticket-modal';
import { TicketDetailModal } from '@/components/tickets/ticket-detail-modal';
import { projectApi, ticketApi } from '@/lib/database';
import { Project, Ticket } from '@/lib/types';
import { approveTicket, rejectTicket } from '@/app/actions/ticket';
import toast from 'react-hot-toast';
import { useAppContext } from '@/context/AppContext';

interface ConfirmState {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'approve' | 'reject';
}

export default function ProjectsPage() {
    const { t, language } = useAppContext();
    const [activeTab, setActiveTab] = useState<'projects' | 'tickets'>('projects');
    const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
    const [isAddTicketModalOpen, setIsAddTicketModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [isTicketDetailModalOpen, setIsTicketDetailModalOpen] = useState(false);
    const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
    const [ticketToEdit, setTicketToEdit] = useState<Ticket | null>(null);
    const [confirm, setConfirm] = useState<ConfirmState>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
        type: 'approve'
    });
    
    const [projects, setProjects] = useState<Project[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const loadData = async () => {
        setLoading(true);
        try {
            const [projData, ticketData] = await Promise.all([
                projectApi.getAll(),
                ticketApi.getAll()
            ]);
            setProjects(projData as Project[]);
            setTickets(ticketData as Ticket[]);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleEditProject = (project: Project) => {
        setProjectToEdit(project);
        setIsAddProjectModalOpen(true);
    };

    const handleCreateProject = () => {
        setProjectToEdit(null);
        setIsAddProjectModalOpen(true);
    };

    const onApprove = async (id: string) => {
        setConfirm({
            isOpen: true,
            title: t('confirm_approve_title'),
            message: t('confirm_approve_msg'),
            type: 'approve',
            onConfirm: async () => {
                const loadingToast = toast.loading(t('approving'));
                try {
                    const res = await approveTicket(id);
                    if (res.success) {
                        toast.success(res.message, { id: loadingToast });
                        loadData();
                    } else {
                        toast.error(res.message, { id: loadingToast });
                    }
                } catch (error) {
                    toast.error(t('error_occurred') || 'An error occurred', { id: loadingToast });
                }
                setConfirm(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const onReject = async (id: string) => {
        setConfirm({
            isOpen: true,
            title: t('confirm_reject_title'),
            message: t('confirm_reject_msg'),
            type: 'reject',
            onConfirm: async () => {
                const loadingToast = toast.loading(t('processing'));
                try {
                    const res = await rejectTicket(id);
                    if (res.success) {
                        toast.success(res.message, { id: loadingToast });
                        loadData();
                    } else {
                        toast.error(res.message, { id: loadingToast });
                    }
                } catch (error) {
                    toast.error(t('error_occurred') || 'An error occurred', { id: loadingToast });
                }
                setConfirm(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const handleDeleteTicket = async (id: string, position: string) => {
        setConfirm({
            isOpen: true,
            title: t('confirm_delete_ticket_title'),
            message: t('confirm_delete_ticket_msg').replace('{position}', position),
            type: 'reject',
            onConfirm: async () => {
                const loadingToast = toast.loading(t('deleting_ticket'));
                try {
                    await ticketApi.delete(id);
                    toast.success(t('success_delete_ticket') || 'Ticket deleted successfully', { id: loadingToast });
                    loadData();
                } catch (error) {
                    toast.error(t('error_occurred') || 'An error occurred', { id: loadingToast });
                }
                setConfirm(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const handleEditTicket = (ticket: Ticket) => {
        setTicketToEdit(ticket);
        setIsAddTicketModalOpen(true);
    };

    const filteredData = activeTab === 'projects' 
        ? projects.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.code?.toLowerCase().includes(searchTerm.toLowerCase()))
        : tickets.filter(t => t.position.toLowerCase().includes(searchTerm.toLowerCase()) || t.department.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-20">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900  tracking-tight mb-2 flex items-center gap-3">
                        {t('recruitment_mgmt_title')} <span className="text-slate-300  font-medium">({t('projects_tickets')})</span>
                    </h1>
                    
                    {/* Tabs chuyên dụng - Đồng bộ thiết kế cũ */}
                    <div className="flex bg-slate-100  p-1 rounded-2xl w-fit">
                        <button
                            onClick={() => setActiveTab('projects')}
                            className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                                activeTab === 'projects' 
                                ? 'bg-white  text-primary shadow-sm' 
                                : 'text-slate-500  hover:text-slate-700'
                            }`}
                        >
                            <Briefcase className="w-4 h-4" /> {t('recruitment_projects')}
                        </button>
                        <button
                            onClick={() => setActiveTab('tickets')}
                            className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                                activeTab === 'tickets' 
                                ? 'bg-white  text-primary shadow-sm' 
                                : 'text-slate-500  hover:text-slate-700'
                            }`}
                        >
                            <FileText className="w-4 h-4" /> {t('recruitment_tickets')}
                        </button>
                    </div>
                </div>

                <div className="flex gap-3 h-fit">
                    <button
                        onClick={() => { setTicketToEdit(null); setIsAddTicketModalOpen(true); }}
                        className="bg-white  hover:bg-slate-50  text-slate-700  px-6 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm border border-slate-200  transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5 text-primary" /> {t('create_ticket')}
                    </button>
                    <button
                        onClick={handleCreateProject}
                        className="bg-primary hover:opacity-90 text-white px-8 py-3 rounded-2xl text-sm font-black flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5 text-white" /> {t('create_project')}
                    </button>
                </div>
            </div>

            {/* Content Body */}
            <div className="bg-white  rounded-3xl border border-slate-200  shadow-xl shadow-slate-200/50  overflow-hidden">
                
                {/* Section Header */}
                <div className="p-6 border-b border-slate-100  bg-slate-50/30  flex items-center gap-4">
                    <div className="bg-primary/10 p-2.5 rounded-2xl text-primary">
                        <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-slate-900 ">{t('project_mgmt')}</h2>
                        <p className="text-xs text-slate-400  font-bold uppercase tracking-widest">{t('project_mgmt_desc')}</p>
                    </div>
                    <div className="ml-auto flex items-center gap-4">
                         <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={activeTab === 'projects' ? t('search_project_placeholder') : t('search_ticket_placeholder')}
                                className="bg-white  border border-slate-200  pl-10 pr-4 py-2.5 rounded-2xl text-sm font-medium w-80 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all "
                            />
                         </div>
                    </div>
                </div>

                {/* Table View - Đồng bộ thiết kế cũ */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80  border-b border-slate-100  text-[11px] font-black text-slate-400  uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-5 font-black">{t('code')}</th>
                                <th className="px-6 py-5 font-black">{t('position')}</th>
                                {activeTab === 'projects' ? (
                                    <>
                                        <th className="px-6 py-5 font-black text-center">{t('hired_total')}</th>
                                        <th className="px-6 py-5 font-black text-right">{t('cost_budget')}</th>
                                        <th className="px-6 py-5 font-black">{t('manager')}</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-5 font-black text-center">{t('quantity')}</th>
                                        <th className="px-6 py-5 font-black text-right">{t('cost')}</th>
                                        <th className="px-6 py-5 font-black">{t('project')}</th>
                                    </>
                                )}
                                <th className="px-6 py-5 font-black">{t('start_date')}</th>
                                <th className="px-6 py-5 font-black">{t('deadline')}</th>
                                <th className="px-6 py-5 font-black">{t('status')}</th>
                                <th className="px-6 py-5 font-black text-center">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 ">
                            {loading ? (
                                <tr>
                                    <td colSpan={10} className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                            <p className="text-xs font-black text-slate-400  uppercase tracking-widest">{t('loading_data')}</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredData.length > 0 ? (
                                filteredData.map((item: any) => {
                                    const ticketCode = item.id ? `TICK_${item.id.slice(0, 8).toUpperCase()}` : '-';
                                    const cleanPosition = item.position?.includes(':') ? item.position.split(':').pop() : item.position;

                                    return (
                                        <tr 
                                            key={item.id} 
                                            className="hover:bg-slate-50/80  transition-all group cursor-pointer"
                                            onClick={() => {
                                                if (activeTab === 'projects') {
                                                    setSelectedProject(item);
                                                    setIsDetailModalOpen(true);
                                                } else {
                                                    setSelectedTicket(item);
                                                    setIsTicketDetailModalOpen(true);
                                                }
                                            }}
                                        >
                                            <td className="px-6 py-5">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter bg-slate-100 px-2 py-1 rounded">
                                                    {activeTab === 'projects' ? (item.code || `PROJ_${item.id.slice(0, 4)}`) : ticketCode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-sm font-black text-slate-900  transition-colors">
                                                <div className="flex flex-col">
                                                    <span className="group-hover:text-primary transition-colors">
                                                        {activeTab === 'projects' ? (item.name.includes(':') ? item.name.split(':').pop() : item.name) : cleanPosition}
                                                    </span>
                                                    {activeTab === 'tickets' && (
                                                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                                            <Users className="w-3 h-3" /> {item.department}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            
                                            {activeTab === 'projects' ? (
                                                <>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className="text-sm font-black text-slate-700 ">0 / {item.quota}</span>
                                                    </td>
                                                    <td className="px-6 py-5 text-right">
                                                        <div className="flex flex-col items-end">
                                                            <span className="text-xs font-black text-primary">0 đ</span>
                                                            <span className="text-[10px] font-bold text-slate-400">/ {Number(item.budget || 0).toLocaleString()} đ</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary">
                                                                {item.manager?.username?.[0]?.toUpperCase() || 'A'}
                                                            </div>
                                                            <span className="text-xs font-bold text-slate-600 ">{item.manager?.full_name || item.manager?.username || 'Admin'}</span>
                                                        </div>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className="text-sm font-black text-primary">0 / {item.quantity}</span>
                                                    </td>
                                                    <td className="px-6 py-5 text-right">
                                                        <span className="text-xs font-black text-slate-700 ">0 đ</span>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                                                            <span className="text-[10px] font-bold text-slate-500  uppercase tracking-wide truncate max-w-[120px]">
                                                                {item.projects?.name || t('verified')}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </>
                                            )}

                                            <td className="px-6 py-5">
                                                <span className="text-xs font-bold text-slate-500">
                                                    {item.start_date ? new Date(item.start_date).toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN') : item.created_at ? new Date(item.created_at).toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN') : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`text-xs font-bold ${activeTab === 'tickets' && item.deadline && new Date(item.deadline) < new Date() ? 'text-rose-500' : 'text-slate-500'}`}>
                                                    {item.end_date || item.deadline ? new Date(item.end_date || item.deadline).toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN') : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                                    item.status === 'Active' || item.status === 'Approved'
                                                    ? 'bg-primary/10 text-primary border border-primary/20'
                                                    : item.status === 'Pending'
                                                    ? 'bg-amber-50 text-amber-600 border border-amber-100'
                                                    : 'bg-rose-50 text-rose-600 border border-rose-100'
                                                }`}>
                                                    {item.status === 'Active' ? 'ACTIVE' : item.status === 'Approved' ? 'APPROVED' : item.status?.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-center gap-2">
                                                    {activeTab === 'tickets' && (
                                                        <>
                                                            <button 
                                                                onClick={() => handleDeleteTicket(item.id, cleanPosition)}
                                                                className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-95"
                                                                title="Xóa"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleEditTicket(item)}
                                                                className="p-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-500 hover:text-white transition-all shadow-sm active:scale-95"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit3 className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                    
                                                    {activeTab === 'tickets' && item.status === 'Pending' && (
                                                        <>
                                                            <button 
                                                                onClick={() => onReject(item.id)}
                                                                className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-95"
                                                                title="Từ chối đề xuất"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                onClick={() => onApprove(item.id)}
                                                                className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all shadow-sm active:scale-95"
                                                                title="Duyệt đề xuất"
                                                            >
                                                                <CheckCircle2 className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                    {activeTab === 'projects' && (
                                                        <button 
                                                            onClick={() => {
                                                                setSelectedProject(item);
                                                                setIsDetailModalOpen(true);
                                                            }}
                                                            className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-95"
                                                        >
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={10} className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-4 text-slate-300 ">
                                            <Briefcase className="w-16 h-16 opacity-20" />
                                            <p className="text-sm font-bold italic">{t('no_data')}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modals */}
            <AddProjectModal
                isOpen={isAddProjectModalOpen}
                editProject={projectToEdit}
                onClose={() => setIsAddProjectModalOpen(false)}
                onSuccess={loadData}
            />

            <AddTicketModal
                isOpen={isAddTicketModalOpen}
                editTicket={ticketToEdit}
                onClose={() => { setIsAddTicketModalOpen(false); setTicketToEdit(null); }}
                onSuccess={loadData}
            />

            <ProjectDetailModal
                project={selectedProject}
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
            />

            <TicketDetailModal
                ticket={selectedTicket}
                isOpen={isTicketDetailModalOpen}
                onClose={() => setIsTicketDetailModalOpen(false)}
                onApprove={onApprove}
                onReject={onReject}
            />

            {/* Custom Confirm Modal */}
            {confirm.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white  w-full max-w-md rounded-3xl shadow-2xl p-6 border border-slate-200  animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${confirm.type === 'approve' ? 'bg-primary/10 text-primary' : 'bg-rose-100  text-rose-600'}`}>
                                {confirm.type === 'approve' ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900 ">{confirm.title}</h3>
                                <p className="text-sm font-bold text-slate-500  mt-2 leading-relaxed">{confirm.message}</p>
                            </div>
                            <div className="flex gap-3 w-full mt-4">
                                <button 
                                    onClick={() => setConfirm(prev => ({ ...prev, isOpen: false }))}
                                    className="flex-1 py-3 bg-slate-100  hover:bg-slate-200  text-slate-600  rounded-2xl text-sm font-black transition-all"
                                >
                                    {t('cancel')}
                                </button>
                                <button 
                                    onClick={confirm.onConfirm}
                                    className={`flex-1 py-3 text-white rounded-2xl text-sm font-black transition-all shadow-lg ${confirm.type === 'approve' ? 'bg-primary hover:opacity-90 shadow-primary/20' : 'bg-rose-500 hover:bg-rose-600 shadow-rose-100'}`}
                                >
                                    {t('confirm')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

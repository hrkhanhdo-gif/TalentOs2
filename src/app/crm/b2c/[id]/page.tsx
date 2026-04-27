'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import { 
    ArrowLeft, Users, Save, FileText, ExternalLink, 
    Brain, Zap, CreditCard, Clock, CheckCircle2, 
    ChevronDown, ChevronUp, Search, Filter, MessageSquare,
    Edit3
} from 'lucide-react';
import EditB2CModal from '@/components/crm/b2c/EditB2CModal';
import { formatVND, formatDate, formatDateTime, timeAgo, B2C_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from '@/lib/crm/utils';
import type { CrmPayment, CrmNote } from '@/lib/crm/types';

type Tab = 'profile' | 'finance' | 'cvs' | 'notes' | 'activities';

export default function B2CDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('profile');
    const [activityFilter, setActivityFilter] = useState<'all' | 'cv' | 'ai' | 'finance'>('all');
    const [expandedInterviews, setExpandedInterviews] = useState<string[]>([]);
    const [newNote, setNewNote] = useState('');
    const [noteLoading, setNoteLoading] = useState(false);
    const [noteLoading, setNoteLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const fetchData = async () => {
        const res = await fetch(`/api/crm/b2c/${id}`);
        if (res.ok) setData(await res.json());
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [id]);

    const handleStatusChange = async (newStatus: string) => {
        setSaving(true);
        await fetch(`/api/crm/b2c/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });
        await fetchData();
        setSaving(false);
    };

    const handleUpdateProfile = async (updatedFields: any) => {
        await fetch(`/api/crm/b2c/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedFields),
        });
        await fetchData();
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;
        setNoteLoading(true);
        await fetch('/api/crm/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entity_type: 'B2C', entity_id: id, content: newNote }),
        });
        setNewNote('');
        await fetchData();
        setNoteLoading(false);
    };

    if (loading) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex-1 flex flex-col">
                <CrmTopbar />
                <div className="flex-1 flex items-center justify-center text-slate-400">Không tìm thấy người dùng</div>
            </div>
        );
    }

    const statusCfg = B2C_STATUS_CONFIG[data.status as keyof typeof B2C_STATUS_CONFIG];

    const TABS: { key: Tab; label: string }[] = [
        { key: 'profile', label: 'Hồ sơ' },
        { key: 'activities', label: 'Hoạt động' },
        { key: 'finance', label: `Tài chính (${data.payments?.length || 0})` },
        { key: 'cvs', label: `CVs (${data.cvs?.length || 0})` },
        { key: 'notes', label: `Ghi chú (${data.notes?.length || 0})` },
    ];

    // Prepare Activities Timeline
    const getTimelineItems = () => {
        const items: any[] = [];

        // 1. CVs
        (data.cvs || []).forEach((cv: any) => {
            items.push({
                type: 'cv',
                date: cv.created_at,
                title: cv.cv_type === 'uploaded' ? 'Đã tải lên CV' : 'Đã tạo CV mới',
                subtitle: cv.title || 'CV không tên',
                details: `${cv.file_extension?.toUpperCase() || 'CV'} · ${cv.file_url ? 'Có file đính kèm' : 'Bản hệ thống'}`,
                icon: <FileText className="w-4 h-4 text-blue-500" />,
                iconBg: 'bg-blue-50'
            });
        });

        // 2. AI Logs (Scorer/Matching)
        (data.ai_logs || []).forEach((log: any) => {
            items.push({
                type: 'ai',
                date: log.created_at,
                title: log.feature === 'CV_SCORER' ? 'Phân tích CV Scorer' : 'So khớp CV với JD',
                subtitle: `Kết quả: ${log.overall_score}%`,
                details: log.additional_data?.target_role || log.additional_data?.category || 'Công cụ AI',
                icon: <Zap className="w-4 h-4 text-amber-500" />,
                iconBg: 'bg-amber-50'
            });
        });

        // 3. AI Interviews
        (data.interviews || []).forEach((session: any) => {
            items.push({
                type: 'ai',
                id: session.id,
                date: session.created_at,
                title: 'Phỏng vấn thử với AI',
                subtitle: `Vị trí: ${session.position} (${session.status === 'completed' ? 'Đã xong' : 'Đang diễn ra'})`,
                details: `Cấp độ: ${session.difficulty_level || 'Medium'}`,
                score: session.overall_score,
                questions: session.questions,
                icon: <Brain className="w-4 h-4 text-purple-500" />,
                iconBg: 'bg-purple-50'
            });
        });

        // 4. Finance
        (data.payments || []).forEach((pay: any) => {
            if (pay.status === 'success') {
                items.push({
                    type: 'finance',
                    date: pay.payment_date,
                    title: 'Nạp tiền vào ví',
                    subtitle: `Số tiền: +${formatVND(pay.amount)}`,
                    details: pay.description || pay.method || 'Thanh toán trực tuyến',
                    icon: <CreditCard className="w-4 h-4 text-emerald-500" />,
                    iconBg: 'bg-emerald-50'
                });
            }
        });

        return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    };

    const filteredItems = getTimelineItems().filter(item => {
        if (activityFilter === 'all') return true;
        return item.type === activityFilter;
    });

    const toggleInterviewExpand = (id: string) => {
        setExpandedInterviews(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title={data.full_name || data.email} />
            <main className="flex-1 p-6 space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <Link href="/crm/b2c" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Danh sách B2C
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-lg font-bold">
                                {(data.full_name || data.email).charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{data.full_name || '—'}</h2>
                                <p className="text-sm text-slate-500">{data.email}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border ${statusCfg?.bg} ${statusCfg?.color}`}>
                            {statusCfg?.label}
                        </span>
                        {data.status !== 'Banned' && (
                            <button onClick={() => handleStatusChange('Banned')} disabled={saving}
                                className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-colors">
                                Khóa tài khoản
                            </button>
                        )}
                        {data.status === 'Banned' && (
                            <button onClick={() => handleStatusChange('Active')} disabled={saving}
                                className="px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors">
                                Mở khóa
                            </button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-slate-200">
                    <nav className="flex gap-1">
                        {TABS.map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${activeTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                {activeTab === 'profile' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {/* Profile info */}
                        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-slate-700">Thông tin cá nhân</h3>
                                <button 
                                    onClick={() => setIsEditModalOpen(true)}
                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="Chỉnh sửa thông tin"
                                >
                                    <Edit3 size={16} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {[
                                    { label: 'Họ tên', value: data.full_name || '—' },
                                    { label: 'Email', value: data.email },
                                    { label: 'Điện thoại', value: data.phone || '—' },
                                    { label: 'Ngày tham gia', value: formatDate(data.created_at) },
                                    { label: 'Trạng thái', value: statusCfg?.label || data.status },
                                    { label: 'Gói hiện tại', value: data.current_package },
                                    { label: 'Hết hạn gói', value: formatDate(data.package_expires) },
                                    { label: 'Số dư ví', value: formatVND(data.wallet_balance || 0) },
                                ].map(item => (
                                    <div key={item.label}>
                                        <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                                        <p className="font-medium text-slate-800">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Quick stats */}
                        <div className="space-y-3">
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <p className="text-xs text-slate-500 mb-1">Ví điện tử</p>
                                <p className="text-2xl font-bold text-emerald-600">{formatVND(data.wallet_balance || 0)}</p>
                            </div>
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <p className="text-xs text-slate-500 mb-1">Số CV đã tạo</p>
                                <p className="text-2xl font-bold text-blue-600">{data.cvs?.length || 0}</p>
                            </div>
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <p className="text-xs text-slate-500 mb-1">Giao dịch</p>
                                <p className="text-2xl font-bold text-slate-700">{data.payments?.length || 0}</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'finance' && (
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-700">Lịch sử giao dịch</h3>
                            <span className="text-sm font-bold text-slate-700">Ví: {formatVND(data.wallet_balance || 0)}</span>
                        </div>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    {['Ngày', 'Số tiền', 'Phương thức', 'Trạng thái', 'Mô tả'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {(data.payments || []).length === 0 ? (
                                    <tr><td colSpan={5} className="py-10 text-center text-slate-400">Chưa có giao dịch</td></tr>
                                ) : data.payments.map((p: CrmPayment) => {
                                    const sCfg = PAYMENT_STATUS_CONFIG[p.status];
                                    return (
                                        <tr key={p.id} className="hover:bg-slate-50/60">
                                            <td className="px-5 py-3 text-slate-600">{formatDate(p.payment_date)}</td>
                                            <td className="px-5 py-3 font-semibold text-slate-800">{formatVND(p.amount)}</td>
                                            <td className="px-5 py-3 text-slate-600">{p.method || '—'}</td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${sCfg?.bg} ${sCfg?.color}`}>{sCfg?.label}</span>
                                            </td>
                                            <td className="px-5 py-3 text-slate-500 text-xs">{p.description || '—'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'cvs' && (
                    <div className="space-y-3">
                        {(data.cvs || []).length === 0 ? (
                            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
                                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                <p className="text-slate-400">Người dùng chưa có CV nào</p>
                            </div>
                        ) : data.cvs.map((cv: any) => (
                            <div key={cv.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                                        cv.cv_type === 'uploaded' ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'
                                    }`}>
                                        <FileText className={`w-5 h-5 ${cv.cv_type === 'uploaded' ? 'text-emerald-500' : 'text-blue-500'}`} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-bold text-slate-800">{cv.title || 'CV không tên'}</p>
                                            {cv.is_main && (
                                                <span className="bg-yellow-100 text-yellow-700 text-[10px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-tighter">Chính</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            {cv.cv_type === 'uploaded' ? 'Bản tải lên' : 'Bản hệ thống'} · {formatDate(cv.updated_at || cv.created_at)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-widest ${cv.is_public ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                        {cv.is_public ? 'Công khai' : 'Riêng tư'}
                                    </span>
                                    {cv.file_url && (
                                        <a href={cv.file_url} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                                            <ExternalLink className="w-3 h-3" /> Xem File
                                        </a>
                                    )}
                                    {cv.cv_type === 'created' && (
                                        <Link href={`/preview/cv/${cv.id}`} target="_blank"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                                            <ExternalLink className="w-3 h-3" /> Preview HTML
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'activities' && (
                    <div className="space-y-6">
                        {/* Filters */}
                        <div className="flex bg-white p-1 rounded-xl border border-slate-200 w-fit">
                            {[
                                { id: 'all', label: 'Tất cả' },
                                { id: 'cv', label: 'CV' },
                                { id: 'ai', label: 'AI Tool' },
                                { id: 'finance', label: 'Tài chính' },
                            ].map(f => (
                                <button key={f.id} onClick={() => setActivityFilter(f.id as any)}
                                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activityFilter === f.id ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                                    {f.label}
                                </button>
                            ))}
                        </div>

                        {/* Timeline */}
                        <div className="relative pl-6 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                            {filteredItems.length === 0 ? (
                                <div className="py-20 text-center text-slate-400 italic text-sm">Chưa có hoạt động nào trong danh mục này</div>
                            ) : filteredItems.map((item, idx) => (
                                <div key={idx} className="relative">
                                    <div className={`absolute -left-[24px] top-1 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10 ${item.iconBg}`}>
                                        {item.icon}
                                    </div>
                                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                                                <p className="text-xs font-semibold text-blue-600 mt-0.5">{item.subtitle}</p>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">{timeAgo(item.date)}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 mb-3">{item.details}</p>

                                        {/* AI Interview Questions Detail */}
                                        {item.id && item.questions && (
                                            <div className="mt-4 pt-4 border-t border-slate-50">
                                                <button 
                                                    onClick={() => toggleInterviewExpand(item.id)}
                                                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-blue-600 transition-colors"
                                                >
                                                    {expandedInterviews.includes(item.id) ? (
                                                        <>Ẩn bộ câu hỏi <ChevronUp className="w-3 h-3" /></>
                                                    ) : (
                                                        <>Xem chi tiết bộ câu hỏi ({item.questions.length}) <ChevronDown className="w-3 h-3" /></>
                                                    )}
                                                </button>
                                                
                                                {expandedInterviews.includes(item.id) && (
                                                    <div className="mt-3 space-y-2 animate-in slide-in-from-top-2 duration-300">
                                                        {item.questions.map((q: any, i: number) => (
                                                            <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-xl">
                                                                <span className="text-[10px] font-black text-slate-400 w-4">{i + 1}.</span>
                                                                <p className="text-xs text-slate-700 leading-relaxed">{q.question_text}</p>
                                                            </div>
                                                        ))}
                                                        {item.questions.length === 0 && (
                                                            <p className="text-xs italic text-slate-400">Không tìm thấy dữ liệu câu hỏi.</p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {item.score !== undefined && item.score !== null && (
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className="space-y-4">
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                            <h3 className="text-sm font-semibold text-slate-700 mb-3">Thêm ghi chú</h3>
                            <textarea rows={4} placeholder="Ghi chú nội bộ..." value={newNote}
                                onChange={e => setNewNote(e.target.value)}
                                className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none" />
                            <div className="flex justify-end mt-3">
                                <button onClick={handleAddNote} disabled={noteLoading || !newNote.trim()}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-50 rounded-xl disabled:opacity-60 transition-colors">
                                    <Save className="w-4 h-4" /> Lưu
                                </button>
                            </div>
                        </div>
                        {(data.notes || []).map((note: CrmNote) => (
                            <div key={note.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                                <p className="text-xs text-slate-400 mt-3">{formatDateTime(note.created_at)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Modals */}
            <EditB2CModal 
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={data}
                onUpdate={handleUpdateProfile}
            />
        </div>
    );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
    User, Phone, Mail, Camera, Wallet, History, 
    CreditCard, Save, Loader2, ShieldCheck, ArrowRight,
    Search, Calendar, ArrowLeft
} from 'lucide-react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, formatVND, PAYMENT_STATUS_CONFIG } from '@/lib/crm/utils';
import { updateCandidateProfileAction, getCandidateBillingAction } from '@/app/actions/candidate';

type TabType = 'profile' | 'billing';

export default function CandidateSettingsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>((searchParams.get('tab') as TabType) || 'profile');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // User profile state
    const [profile, setProfile] = useState<any>(null);
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        avatar_url: ''
    });

    // Billing state
    const [billing, setBilling] = useState<any>({
        balance: 0,
        plan: 'Free',
        history: []
    });

    const supabase = createClientComponentClient();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            // Fetch profile
            const { data: prof } = await supabase
                .from('candidate_profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            
            if (prof) {
                setProfile(prof);
                setFormData({
                    full_name: prof.full_name || '',
                    phone: prof.phone || '',
                    avatar_url: prof.avatar_url || ''
                });
            }

            // Fetch billing
            const billingRes = await getCandidateBillingAction();
            if (billingRes.success) {
                setBilling(billingRes.data);
            }
        } catch (error) {
            console.error("Load error:", error);
            toast.error("Không thể tải thông tin");
        } finally {
            setIsLoading(false);
        }
    }, [supabase, router]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const res = await updateCandidateProfileAction(formData);
        if (res.success) {
            toast.success("Đã cập nhật thông tin cá nhân");
            loadData();
        } else {
            toast.error(res.message || "Lỗi khi cập nhật");
        }
        setIsSaving(false);
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !profile) return;

        try {
            setIsSaving(true);
            const fileExt = file.name.split('.').pop();
            const fileName = `${profile.id}-${Math.random()}.${fileExt}`;
            const filePath = `avatars/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            const res = await updateCandidateProfileAction({ avatar_url: publicUrl });
            if (res.success) {
                setFormData(prev => ({ ...prev, avatar_url: publicUrl }));
                toast.success("Đã cập nhật ảnh đại diện");
            }
        } catch (error: any) {
            toast.error("Lỗi upload: " + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center p-20">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex-1 bg-slate-50 min-h-screen">
            <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
                {/* Back button */}
                <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold text-xs uppercase tracking-widest transition-colors mb-4">
                    <ArrowLeft className="w-4 h-4" /> Quay lại
                </button>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Cài đặt tài khoản</h1>
                        <p className="text-sm font-bold text-slate-400 italic">Quản lý thông tin cá nhân và lịch sử giao dịch của bạn.</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl w-fit shadow-sm">
                    <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<User className="w-4 h-4" />} label="Thông tin cá nhân" />
                    <TabButton active={activeTab === 'billing'} onClick={() => setActiveTab('billing')} icon={<CreditCard className="w-4 h-4" />} label="Thanh toán & Giao dịch" />
                </div>

                {activeTab === 'profile' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Avatar Section */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm flex flex-col items-center text-center">
                                <div className="relative group">
                                    <div className="w-32 h-32 rounded-[2.5rem] bg-slate-100 flex items-center justify-center text-slate-300 overflow-hidden border-4 border-white shadow-xl">
                                        {formData.avatar_url ? (
                                            <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                        ) : <User className="w-16 h-16" />}
                                    </div>
                                    <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-600 text-white rounded-xl shadow-lg flex items-center justify-center hover:scale-110 cursor-pointer transition-transform border-4 border-white">
                                        <Camera className="w-5 h-5" />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={isSaving} />
                                    </label>
                                </div>
                                <div className="mt-6 space-y-1">
                                    <h3 className="font-bold text-slate-900">{profile?.full_name || "Ứng viên"}</h3>
                                    <p className="text-xs text-slate-400 font-medium">{profile?.email}</p>
                                </div>
                                <div className="mt-6 w-full pt-6 border-t border-slate-50 flex items-center justify-center gap-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100">
                                        <ShieldCheck className="w-3 h-3 mr-1" /> Đã xác thực
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Form Section */}
                        <div className="lg:col-span-2">
                            <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Họ và tên</label>
                                        <input 
                                            type="text" 
                                            value={formData.full_name}
                                            onChange={e => setFormData({...formData, full_name: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                            placeholder="VD: Nguyễn Văn A"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Số điện thoại</label>
                                        <div className="relative">
                                            <input 
                                                type="tel" 
                                                value={formData.phone}
                                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                                className="w-full bg-slate-50 border border-slate-100 px-12 py-4 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                                placeholder="09xx xxx xxx"
                                            />
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                        </div>
                                    </div>
                                    <div className="space-y-2 opacity-60">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email (Không thể thay đổi)</label>
                                        <div className="w-full bg-slate-100 border border-slate-100 px-12 py-4 rounded-2xl text-sm font-bold text-slate-500 flex items-center gap-3 relative cursor-not-allowed">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                            {profile?.email}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 flex justify-end">
                                    <button 
                                        type="submit" 
                                        disabled={isSaving}
                                        className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-600 transition-all transform hover:-translate-y-1 flex items-center gap-2"
                                    >
                                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        Lưu thay đổi
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                ) : (
                    /* Billing Tab */
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <StatCard 
                                icon={<Wallet className="w-6 h-6 text-emerald-600" />} 
                                label="Số dư hiện tại" 
                                value={formatVND(billing.balance)} 
                                color="text-emerald-700 underline underline-offset-8 decoration-emerald-100" 
                            />
                            <StatCard 
                                icon={<CreditCard className="w-6 h-6 text-blue-600" />} 
                                label="Gói thành viên" 
                                value={billing.plan} 
                                color="text-blue-700" 
                            />
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Ưu đãi hôm nay</p>
                                <h3 className="text-xl font-black mt-2">Nâng cấp PRO ngay</h3>
                                <p className="text-xs font-medium opacity-90 mt-1">Giảm 20% khi thanh toán qua chuyển khoản.</p>
                                <button className="mt-4 w-full py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                                    Xem bảng giá
                                </button>
                            </div>
                        </div>

                        {/* Transaction History */}
                        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="font-black text-slate-800 uppercase tracking-tight italic">Lịch sử giao dịch</h3>
                                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Search className="w-3.5 h-3.5 text-slate-400" />
                                    <input type="text" placeholder="Tìm kiếm giao dịch..." className="bg-transparent text-xs font-bold outline-none placeholder:text-slate-300" />
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50/50">
                                        <tr className="text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <th className="px-8 py-4">Mã giao dịch</th>
                                            <th className="px-8 py-4">Dịch vụ / Mô tả</th>
                                            <th className="px-8 py-4 text-center">Phương thức</th>
                                            <th className="px-8 py-4 text-right">Số tiền</th>
                                            <th className="px-8 py-4 text-center">Ngày thực hiện</th>
                                            <th className="px-8 py-4 text-center">Trạng thái</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {billing.history.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-20 text-center text-slate-300 font-bold italic">Chưa có giao dịch nào được ghi nhận.</td>
                                            </tr>
                                        ) : billing.history.map((tx: any) => {
                                            const status = PAYMENT_STATUS_CONFIG[tx.status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.Pending;
                                            return (
                                                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-8 py-5">
                                                        <span className="font-mono text-xs font-bold text-slate-400">#{tx.id.slice(0, 8).toUpperCase()}</span>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <p className="font-bold text-slate-800">{tx.description || "Giao dịch hệ thống"}</p>
                                                    </td>
                                                    <td className="px-8 py-5 text-center">
                                                        <span className="text-xs font-bold text-slate-500">{tx.payment_method || "Ví"}</span>
                                                    </td>
                                                    <td className="px-8 py-5 text-right font-black text-slate-900">
                                                        {tx.amount > 0 ? '+' : ''}{formatVND(tx.amount)}
                                                    </td>
                                                    <td className="px-8 py-5 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <span className="text-[10px] font-bold text-slate-400">{formatDateTime(tx.payment_date).split(' ')[0]}</span>
                                                            <span className="text-[10px] text-slate-300">{formatDateTime(tx.payment_date).split(' ')[1]}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5 text-center">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${status.bg} ${status.color}`}>
                                                            {status.label}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
    return (
        <button 
            onClick={onClick}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${active ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 opacity-60 hover:opacity-100'}`}
        >
            {icon} {label}
        </button>
    );
}

function StatCard({ icon, label, value, color = "text-slate-900" }: { icon: any, label: string, value: string, color?: string }) {
    return (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center">
                {icon}
            </div>
            <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
                <p className={`text-2xl font-black ${color}`}>{value}</p>
            </div>
        </div>
    );
}

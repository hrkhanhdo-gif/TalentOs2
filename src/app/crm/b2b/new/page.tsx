'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CrmTopbar from '@/components/crm/layout/CrmTopbar';
import { ArrowLeft, Building2, Save, User, Shield, Package } from 'lucide-react';
import type { ServicePackage } from '@/lib/crm/types';

export default function NewB2BAccountPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    
    const [form, setForm] = useState({
        companyName: '',
        accountId: `TOS-B2B-${Math.floor(Math.random() * 9000) + 1000}`, // random default
        industry: '',
        package: 'Starter' as ServicePackage,
        adminName: '',
        adminEmail: '',
        adminPassword: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            const res = await fetch('/api/crm/b2b/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            
            if (!res.ok) throw new Error(data.error || 'Có lỗi xảy ra');
            
            setSuccess(true);
            setTimeout(() => {
                router.push(`/crm/b2b/${data.accountId}`);
            }, 1000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col">
            <CrmTopbar title="Tạo Doanh Nghiệp Mới" />

            <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
                {/* Header */}
                <div className="mb-6">
                    <Link href="/crm/b2b" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3 transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Về danh sách B2B
                    </Link>
                    <h2 className="text-2xl font-bold text-slate-900">Mở tài khoản Doanh nghiệp mới</h2>
                    <p className="text-sm text-slate-500">Tạo không gian làm việc B2B và cấp phát tài khoản quản trị (CompanyAdmin) cho khách hàng.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-sm font-medium">
                            Tạo tài khoản thành công! Đang chuyển hướng...
                        </div>
                    )}

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        {/* Company Info */}
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex items-center gap-2 mb-5">
                                <Building2 className="w-5 h-5 text-blue-600" />
                                <h3 className="text-lg font-semibold text-slate-800">Thông tin Doanh nghiệp</h3>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Tên công ty *</label>
                                    <input required value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} placeholder="VD: VNG Corporation" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Mã khách hàng (Account ID) *</label>
                                    <input required value={form.accountId} onChange={e => setForm({...form, accountId: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-mono text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Lĩnh vực hoạt động</label>
                                    <input value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} placeholder="VD: Công nghệ / Game" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all" />
                                </div>
                            </div>
                        </div>

                        {/* Package Info */}
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2 mb-5">
                                <Package className="w-5 h-5 text-blue-600" />
                                <h3 className="text-lg font-semibold text-slate-800">Gói Dịch Vụ</h3>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4">
                                {['Starter', 'Pro', 'Enterprise'].map((pkg) => (
                                    <label key={pkg} className={`relative flex cursor-pointer rounded-xl border p-4 transition-all ${form.package === pkg ? 'bg-blue-50/50 border-blue-500 ring-1 ring-blue-500' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                        <input type="radio" className="sr-only" checked={form.package === pkg} onChange={() => setForm({...form, package: pkg as ServicePackage})} />
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-slate-900">{pkg}</span>
                                            <span className="text-xs text-slate-500 mt-1">
                                                {pkg === 'Starter' ? 'Cơ bản, 10GB Storage' : pkg === 'Pro' ? 'Nâng cao, 50GB Storage' : 'Đầy đủ tính năng, 100GB Storage'}
                                            </span>
                                        </div>
                                        <div className={`absolute right-4 top-4 h-4 w-4 rounded-full border flex items-center justify-center ${form.package === pkg ? 'border-blue-600 bg-blue-600' : 'border-slate-300'}`}>
                                            {form.package === pkg && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Root Admin User Info */}
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-emerald-600" />
                                    <h3 className="text-lg font-semibold text-slate-800">Tài khoản Quản trị viên (CompanyAdmin)</h3>
                                </div>
                                <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">Vai trò mặc định: CompanyAdmin</span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Họ tên quản trị viên *</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input required value={form.adminName} onChange={e => setForm({...form, adminName: e.target.value})} placeholder="Nguyễn Văn A" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
                                    <input required type="email" value={form.adminEmail} onChange={e => setForm({...form, adminEmail: e.target.value})} placeholder="admin@company.com" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center justify-between">
                                        <span>Mật khẩu khởi tạo *</span>
                                        <button type="button" 
                                            onClick={() => setForm({...form, adminPassword: Math.random().toString(36).slice(-8) + 'X@1b'})}
                                            className="text-xs text-blue-600 hover:text-blue-700"
                                        >
                                            Chế tạo ngẫu nhiên
                                        </button>
                                    </label>
                                    <input required type="text" value={form.adminPassword} onChange={e => setForm({...form, adminPassword: e.target.value})} placeholder="••••••••" minLength={8} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-mono" />
                                    <p className="text-xs text-slate-500 mt-2">Mật khẩu này sẽ được gửi qua email cho khách hàng để họ đăng nhập (Nếu đã thiết lập Resend API).</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button disabled={loading} type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-500 focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-60">
                            {loading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                            Tạo Tài Khoản
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}

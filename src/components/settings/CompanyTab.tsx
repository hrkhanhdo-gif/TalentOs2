'use client';

import React, { useState, useEffect } from 'react';
import { Ban, Loader2, Save, Plus, X, ExternalLink } from 'lucide-react';
import { companyApi, orgApi } from '@/lib/database';
import { waitForAuth } from '@/lib/supabase';
import { CompanyInfo } from '@/lib/types';
import { useAppContext } from '@/context/AppContext';
import toast from 'react-hot-toast';

export function CompanyTab() {
    const { t } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [companyInfo, setCompanyInfo] = useState<Partial<CompanyInfo>>({
        name: '',
        tax_code: '',
        phone: '',
        email: '',
        working_hours: ''
    });

    const [addresses, setAddresses] = useState<any[]>([]);
    const [signers, setSigners] = useState<any[]>([]);
    const [newAddress, setNewAddress] = useState('');
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [newSigner, setNewSigner] = useState({ name: '', position: '' });
    const [isAddingSigner, setIsAddingSigner] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const [infoData, addrData, signData, orgData] = await Promise.all([
                companyApi.get(),
                companyApi.getAddresses(),
                companyApi.getSigners(),
                orgApi.getDetails()
            ]);
            
            if (infoData) {
                const combinedInfo = { ...infoData };
                if (orgData?.slug) {
                    combinedInfo.slug = orgData.slug;
                }
                setCompanyInfo(combinedInfo);
            }
            setAddresses(addrData || []);
            setSigners(signData || []);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu công ty:", error);
            toast.error(t('error_occurred'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (field: keyof CompanyInfo, value: string) => {
        setCompanyInfo((prev: Partial<CompanyInfo>) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Lưu song song thông tin công ty và Slug (ở 2 bảng khác nhau)
            const [infoResult, orgResult] = await Promise.all([
                companyApi.update(companyInfo),
                companyInfo.slug ? orgApi.updateSlug(companyInfo.slug) : Promise.resolve(null)
            ]);

            if (infoResult) {
                const finalInfo = { ...infoResult };
                if (orgResult?.slug) {
                    finalInfo.slug = orgResult.slug;
                }
                setCompanyInfo(finalInfo);
            }
            toast.success(t('profile_saved'));
        } catch (error: any) {
             toast.error(error.message || t('error_occurred'));
             console.error("Lỗi khi lưu thông tin công ty:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddAddress = async () => {
        if (!newAddress.trim() || !companyInfo.id) return;
        try {
            const added = await companyApi.createAddress(newAddress.trim(), companyInfo.id);
            if (added) {
                setAddresses([...addresses, added]);
                setNewAddress('');
                setIsAddingAddress(false);
                toast.success(t('profile_saved'));
            }
        } catch (error) {
            toast.error(t('error_occurred'));
        }
    };

    const handleDeleteAddress = async (id: string) => {
        if (!confirm(t('confirm_delete'))) return;
        try {
            await companyApi.deleteAddress(id);
            setAddresses(addresses.filter(a => a.id !== id));
            toast.success(t('success_delete_ticket'));
        } catch (error) {
            toast.error(t('error_occurred'));
        }
    };

    const handleAddSigner = async () => {
        if (!newSigner.name.trim() || !companyInfo.id) return;
        try {
            const added = await companyApi.createSigner(newSigner.name.trim(), newSigner.position.trim(), companyInfo.id);
            if (added) {
                setSigners([...signers, added]);
                setNewSigner({ name: '', position: '' });
                setIsAddingSigner(false);
                toast.success(t('profile_saved'));
            }
        } catch (error) {
            toast.error(t('error_occurred'));
        }
    };

    const handleDeleteSigner = async (id: string) => {
        if (!confirm(t('confirm_delete'))) return;
        try {
            await companyApi.deleteSigner(id);
            setSigners(signers.filter(s => s.id !== id));
            toast.success(t('success_delete_ticket'));
        } catch (error) {
            toast.error(t('error_occurred'));
        }
    };

    if (isLoading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-black text-slate-800">{t('company_info')}</h2>
                <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary text-white px-6 py-2.5 rounded-xl font-black text-sm hover:opacity-90 transition-all shadow-md flex items-center gap-2 outline-none"
                >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {t('save_changes')}
                </button>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('company_name')}</label>
                        <input 
                            type="text" 
                            value={companyInfo.name || ''}
                            onChange={(e) => handleChange('name', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                            placeholder={t('company_name_placeholder')} 
                        />
                    </div>
                    <div>
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                Slug (Đường dẫn Careers)
                                <span className="text-[8px] bg-slate-100 px-2 py-0.5 rounded text-slate-400 font-normal normal-case">ví dụ: /cong-ty-abc/careers</span>
                            </span>
                            {companyInfo.slug && (
                                <a 
                                    href={`/${companyInfo.slug}/careers`} 
                                    target="_blank" 
                                    className="text-[10px] font-black text-blue-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
                                >
                                    Xem trang <ExternalLink size={10} />
                                </a>
                            )}
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">/</span>
                            <input 
                                type="text" 
                                value={companyInfo.slug || ''}
                                onChange={(e) => {
                                    const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
                                    handleChange('slug', val);
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all text-primary" 
                                placeholder="ten-cong-ty" 
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('tax_code')}</label>
                            <input 
                                type="text"
                                value={companyInfo.tax_code || ''} 
                                onChange={(e) => handleChange('tax_code', e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                                placeholder="0101234567" 
                            />
                        </div>
                        <div>
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('phone')}</label>
                            <input 
                                type="text" 
                                value={companyInfo.phone || ''}
                                onChange={(e) => handleChange('phone', e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                                placeholder="024 1234 5678" 
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">Email</label>
                        <input 
                            type="text" 
                            value={companyInfo.email || ''}
                            onChange={(e) => handleChange('email', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                            placeholder="hr@talent-os.com" 
                        />
                    </div>
                    <div>
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('working_hours')}</label>
                        <input 
                            type="text" 
                            value={companyInfo.working_hours || ''}
                            onChange={(e) => handleChange('working_hours', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                            placeholder="Mon - Fri: 08:30 - 17:30" 
                        />
                    </div>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('addresses_list')}</label>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                            {addresses.map((addr) => (
                                <div key={addr.id} className="flex bg-white p-3 rounded-xl shadow-sm items-center justify-between border border-slate-100">
                                    <span className="text-sm font-bold text-slate-700">{addr.address}</span>
                                    <button onClick={() => handleDeleteAddress(addr.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition-colors"><Ban size={16}/></button>
                                </div>
                            ))}
                            
                            {isAddingAddress ? (
                                <div className="flex gap-2 animate-in slide-in-from-top-2">
                                    <input 
                                        autoFocus
                                        value={newAddress}
                                        onChange={e => setNewAddress(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleAddAddress()}
                                        placeholder={t('search_placeholder_short')}
                                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                                    />
                                    <button onClick={handleAddAddress} className="bg-primary text-white p-2 rounded-xl"><Plus size={16}/></button>
                                    <button onClick={() => setIsAddingAddress(false)} className="bg-slate-200 text-slate-500 p-2 rounded-xl">X</button>
                                </div>
                            ) : (
                                <button onClick={() => setIsAddingAddress(true)} className="w-full py-3 mt-2 border-2 border-dashed border-primary/20 text-primary font-bold rounded-xl hover:bg-primary/5 transition-colors text-sm flex items-center justify-center gap-2">
                                    <Plus size={16}/> {t('add_new_address')}
                                </button>
                            )}
                        </div>
                    </div>
                    
                    <div>
                         <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">{t('signer')}</label>
                         <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                            {signers.map((s) => (
                                <div key={s.id} className="flex bg-white p-3 rounded-xl shadow-sm items-center justify-between border border-slate-100">
                                    <div>
                                        <div className="text-sm font-black text-slate-700">{s.name}</div>
                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{s.position}</div>
                                    </div>
                                    <button onClick={() => handleDeleteSigner(s.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg"><Ban size={16}/></button>
                                </div>
                            ))}

                            {isAddingSigner ? (
                                <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200 animate-in slide-in-from-bottom-2">
                                    <input 
                                        value={newSigner.name}
                                        onChange={e => setNewSigner({...newSigner, name: e.target.value})}
                                        placeholder={t('full_name')}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold outline-none"
                                    />
                                    <input 
                                        value={newSigner.position}
                                        onChange={e => setNewSigner({...newSigner, position: e.target.value})}
                                        placeholder={`Position...`}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold outline-none"
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={handleAddSigner} className="flex-1 bg-primary text-white py-2 rounded-lg text-xs font-bold hover:opacity-90">{t('confirm')}</button>
                                        <button onClick={() => setIsAddingSigner(false)} className="px-4 py-2 bg-slate-100 text-slate-400 rounded-lg text-xs font-bold">{t('cancel')}</button>
                                    </div>
                                </div>
                            ) : (
                                <button onClick={() => setIsAddingSigner(true)} className="w-full py-3 border-2 border-dashed border-slate-200 text-slate-400 font-bold rounded-xl hover:bg-slate-50 transition-colors text-sm flex items-center justify-center gap-2">
                                    <Plus size={16}/> {t('add_signer')}
                                </button>
                            )}
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

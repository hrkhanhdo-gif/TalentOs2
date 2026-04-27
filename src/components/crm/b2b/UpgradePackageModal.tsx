'use client';

import { useState } from 'react';
import { X, Check, Loader2, Sparkles, Shield, Rocket, CreditCard } from 'lucide-react';
import { TALENTOS_FEATURES } from '@/lib/crm/types';
import type { CrmB2BAccount, ServicePackage } from '@/lib/crm/types';

interface UpgradePackageModalProps {
    isOpen: boolean;
    onClose: () => void;
    account: CrmB2BAccount;
    onUpdate: (data: Partial<CrmB2BAccount>) => Promise<void>;
}

const PACKAGES = [
    {
        key: 'Starter' as ServicePackage,
        label: 'Starter',
        icon: <Rocket className="text-blue-500" />,
        color: 'border-blue-200 bg-blue-50/30',
        activeColor: 'ring-blue-500 bg-blue-50',
        desc: 'Tính năng cốt lõi cho startup nhỏ.',
        price: 'Bản miễn phí / Cơ bản'
    },
    {
        key: 'Pro' as ServicePackage,
        label: 'Professional',
        icon: <Sparkles className="text-purple-500" />,
        color: 'border-purple-200 bg-purple-50/30',
        activeColor: 'ring-purple-500 bg-purple-50',
        desc: 'Tối ưu hóa với sức mạnh AI.',
        price: 'Có phí (Liên hệ)'
    },
    {
        key: 'Enterprise' as ServicePackage,
        label: 'Enterprise',
        icon: <Shield className="text-amber-500" />,
        color: 'border-amber-200 bg-amber-50/30',
        activeColor: 'ring-amber-500 bg-amber-50',
        desc: 'Tùy biến cao cấp cho tập đoàn.',
        price: 'Cao cấp (Liên hệ)'
    }
];

export default function UpgradePackageModal({ isOpen, onClose, account, onUpdate }: UpgradePackageModalProps) {
    const [selectedPkg, setSelectedPkg] = useState<ServicePackage>(account.service_package);
    const [isSaving, setIsSaving] = useState(false);
    const [autoEnable, setAutoEnable] = useState(true);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setIsSaving(true);
        try {
            const updateData: Partial<CrmB2BAccount> = {
                service_package: selectedPkg,
            };

            // Tự động đồng bộ các tính năng đi kèm gói mới
            const newFeatures = { ...account.features_enabled };
            TALENTOS_FEATURES.forEach(feature => {
                const isSupportedByNewPkg = feature.availableIn.includes(selectedPkg);
                
                if (!isSupportedByNewPkg) {
                    // Cưỡng chế Tắt nếu gói mới không hỗ trợ
                    newFeatures[feature.key] = false;
                } else if (autoEnable) {
                    // Tự động Bật nếu gói mới hỗ trợ và user chọn auto
                    newFeatures[feature.key] = true;
                }
            });
            updateData.features_enabled = newFeatures;

            await onUpdate(updateData);
            onClose();
        } catch (error) {
            console.error('Error upgrading package:', error);
            alert('Có lỗi xảy ra khi nâng cấp gói.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/20">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">Nâng cấp gói dịch vụ</h3>
                            <p className="text-sm text-slate-500 font-medium">Chọn gói dịch vụ phù hợp cho doanh nghiệp</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-10">
                    <div className="grid grid-cols-3 gap-4 mb-8">
                        {PACKAGES.map((pkg) => (
                            <button
                                key={pkg.key}
                                onClick={() => setSelectedPkg(pkg.key)}
                                className={`relative p-6 rounded-3xl border-2 text-left transition-all ${
                                    selectedPkg === pkg.key 
                                    ? `ring-2 ${pkg.activeColor} scale-[1.02]` 
                                    : `${pkg.color} hover:border-slate-300`
                                }`}
                            >
                                <div className="mb-4 w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                                    {pkg.icon}
                                </div>
                                <h4 className="font-bold text-slate-900 mb-1">{pkg.label}</h4>
                                <p className="text-[10px] text-slate-500 leading-tight mb-3">{pkg.desc}</p>
                                <p className="text-xs font-black text-slate-900">{pkg.price}</p>
                                
                                {selectedPkg === pkg.key && (
                                    <div className="absolute top-4 right-4 text-slate-900">
                                        <div className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center">
                                            <Check size={12} className="text-white" />
                                        </div>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-5 mb-8 border border-slate-100">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    checked={autoEnable}
                                    onChange={(e) => setAutoEnable(e.target.checked)}
                                    className="peer sr-only" 
                                />
                                <div className="h-6 w-11 rounded-full bg-slate-200 transition-colors peer-checked:bg-slate-900"></div>
                                <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5"></div>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-bold text-slate-800">Tự động kích hoạt tính năng mới</p>
                                <p className="text-xs text-slate-500">Mở khóa tất cả các tính năng đặc quyền kèm theo sau khi nâng cấp.</p>
                            </div>
                        </label>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            className="flex-1 px-8 py-4 border border-slate-200 text-slate-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                        >
                            Đóng
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={isSaving || selectedPkg === account.service_package}
                            className="flex-[2] px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl shadow-slate-900/30 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                            {selectedPkg === account.service_package ? 'Gói hiện tại' : 'Xác nhận nâng cấp'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

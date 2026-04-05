'use client';

import React, { useState } from 'react';
import { 
    Bell, Languages, Monitor, Zap, UserCircle, Lock, Target, Webhook, Briefcase, Users, Building2, FileText, CreditCard, Settings
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

// Import Tabs
import { CompanyTab } from '@/components/settings/CompanyTab';
import { SaaSOrganizationTab } from '@/components/settings/SaaSOrganizationTab';
import { FeatureFlagTab } from '@/components/settings/FeatureFlagTab';
import { BillingTab } from '@/components/settings/BillingTab';
import { RejectionTab } from '@/components/settings/RejectionTab';
import { EmailSettingsTab } from '@/components/settings/EmailSettingsTab';
import { UsersTab } from '@/components/settings/UsersTab';
import { SourcesTab } from '@/components/settings/SourcesTab';
import { RecruitersTab } from '@/components/settings/RecruitersTab';
import { DatabaseTab } from '@/components/settings/DatabaseTab';
import { DepartmentTab } from '@/components/settings/DepartmentTab';
import ProfileTab from '@/components/settings/personal/ProfileTab';

const getSections = (t: (key: string) => string) => [
    {
        group: 'personal',
        label: t('personal'),
        items: [
            { id: 'profile', label: t('my_profile'), icon: UserCircle },
            { id: 'security-personal', label: t('security'), icon: Lock },
            { id: 'notifications', label: t('notifications'), icon: Bell },
        ]
    },
    {
        group: 'system',
        label: t('system'),
        items: [
            { id: 'general', label: t('general'), icon: Monitor },
            { id: 'localization', label: t('language'), icon: Languages },
            { id: 'database', label: t('migration'), icon: Target },
            { id: 'api-webhooks', label: 'API & Webhooks', icon: Webhook },
        ]
    },
    {
        group: 'recruitment',
        label: t('recruitment'),
        items: [
            { id: 'job-config', label: t('recruitment_mgmt'), icon: Briefcase },
            { id: 'candidate-config', label: t('candidates'), icon: Users },
            { id: 'pipeline', label: t('recruitment_process'), icon: Target },
        ]
    },
    {
        group: 'workspace',
        label: t('workspace'),
        items: [
            { id: 'organization', label: 'Quản lý Tổ chức', icon: Building2 },
            { id: 'feature-flags', label: 'Tính năng AI', icon: Zap },
            { id: 'company-info', label: t('company_info'), icon: FileText },
            { id: 'user-management', label: t('user_mgmt'), icon: Users },
            { id: 'billing', label: t('billing_payment'), icon: CreditCard },
        ]
    }
];

export default function SettingsPage() {
    const { t } = useAppContext();
    const [activeSection, setActiveSection] = useState('profile');
    const sections = getSections(t);

    const renderContent = () => {
        switch (activeSection) {
            case 'profile': return <ProfileTab />;
            case 'localization': return <LocalizationSection />;
            case 'organization': return <SaaSOrganizationTab />;
            case 'feature-flags': return <FeatureFlagTab />;
            case 'billing': return <BillingTab />;
            case 'company-info': return <CompanyTab />;
            case 'job-config': return <DepartmentTab />;
            case 'candidate-config': return (
                <div className="space-y-12">
                    <SourcesTab />
                    <div className="border-t border-slate-100 pt-12">
                        <RejectionTab />
                    </div>
                </div>
            );
            case 'user-management': return (
                <div className="space-y-12">
                    <UsersTab />
                    <div className="border-t border-slate-100 pt-12">
                        <RecruitersTab />
                    </div>
                </div>
            );
            case 'notifications': return <EmailSettingsTab />;
            case 'database': return <DatabaseTab />;
            default: return (
                <div className="p-20 text-center opacity-30">
                    <Settings size={48} className="mx-auto mb-4 animate-pulse" />
                    <p className="font-black uppercase tracking-widest italic">{t('feature_upgrading')} ({activeSection})</p>
                </div>
            );
        }
    };

    return (
        <div className="flex bg-slate-50 min-h-screen">
            {/* Local Sidebar */}
            <div className="w-80 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen overflow-y-auto">
                <div className="p-8 border-b border-slate-100">
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase">{t('settings')}</h1>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">TalentOS v8.2 Pro</p>
                </div>

                <div className="p-4 space-y-8">
                    {sections.map((group) => (
                        <div key={group.group} className="space-y-2">
                            <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">{group.label}</h3>
                            <div className="space-y-1">
                                {group.items.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveSection(item.id)}
                                        className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all group ${
                                            activeSection === item.id 
                                            ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                                            : 'text-slate-500 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon size={18} className={activeSection === item.id ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'} />
                                            <span className="text-xs font-bold leading-none">{item.label}</span>
                                        </div>
                                        {activeSection === item.id && <ChevronRightIcon size={14} className="opacity-60" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Pane */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto p-12">
                     {renderContent()}
                </div>
            </div>
        </div>
    );
}

function ChevronRightIcon({ size, className }: { size: number, className: string }) {
    return (
        <svg 
            width={size} 
            height={size} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={className}
        >
            <path d="m9 18 6-6-6-6"/>
        </svg>
    );
}

function LocalizationSection() {
    const { language, setLanguage, t } = useAppContext();

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic mb-2">{t('language')}</h2>
                <p className="text-sm font-bold text-slate-400 italic">{t('localization_desc') || 'Cấu hình ngôn ngữ hiển thị hệ thống.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setLanguage('vi')}
                    className={`px-8 py-6 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all text-center flex flex-col items-center gap-3 ${language === 'vi' ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                    <span className="text-2xl">🇻🇳</span>
                    Tiếng Việt
                </button>
                <button 
                    onClick={() => setLanguage('en')}
                    className={`px-8 py-6 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all text-center flex flex-col items-center gap-3 ${language === 'en' ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                    <span className="text-2xl">🇬🇧</span>
                    English (UK)
                </button>
            </div>
        </div>
    );
}

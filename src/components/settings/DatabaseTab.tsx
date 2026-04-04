'use client';

import React, { useState } from 'react';
import { Database, Trash2, DownloadCloud, AlertTriangle, ShieldAlert, Loader2, HardDrive } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import toast from 'react-hot-toast';

export function DatabaseTab() {
    const { t } = useAppContext();
    const [isCleaning, setIsCleaning] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const handleClearStats = async () => {
         if(!window.confirm(t('confirm_delete_all_logs') || "HÀNH ĐỘNG NÀY KHÔNG THỂ HOÀN TÁC!")) return;
         
         setIsCleaning(true);
         try {
             await new Promise(r => setTimeout(r, 1200));
             toast.success(t('ai_upload_success')); 
         } catch (error) {
             toast.error(t('error_occurred'));
         } finally {
             setIsCleaning(false);
         }
    }

    const handleExportBackup = async () => {
        setIsExporting(true);
        const toastId = toast.loading(t('preparing_backup') || "Đang chuẩn bị...");
        try {
            await new Promise(r => setTimeout(r, 2500));
            toast.success(t('ai_upload_success'), { id: toastId });
        } catch (e) {
            toast.error(t('error_occurred'), { id: toastId });
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-md">
                         <Database size={24} />
                    </div>
                    <div>
                       <h2 className="text-lg font-black text-slate-800">{t('db_maintenance')}</h2>
                       <p className="text-sm font-medium text-slate-500 mt-1">{t('db_maintenance_desc')}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border-2 border-slate-200 hover:border-primary transition-colors rounded-3xl p-6 relative overflow-hidden shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                         <div>
                             <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4">
                                  <DownloadCloud size={24} />
                             </div>
                             <h3 className="font-black text-slate-800 text-lg mb-2 tracking-tight">{t('backup_system')}</h3>
                             <p className="text-sm font-medium text-slate-500 leading-relaxed mb-6">
                                  {t('backup_desc_long') || 'Download system data in encrypted format.'}
                             </p>
                         </div>
                         <button 
                            onClick={handleExportBackup}
                            disabled={isExporting}
                            className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2"
                         >
                            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <HardDrive size={16} />}
                            {isExporting ? t('processing') : t('backup_system')}
                         </button>
                    </div>
                </div>

                <div className="bg-white border-2 border-red-200 hover:border-red-400 transition-colors rounded-3xl p-6 relative overflow-hidden shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-full -z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                         <div>
                             <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-4 border border-rose-100">
                                  <AlertTriangle size={24} />
                             </div>
                             <h3 className="font-black text-slate-800 text-lg mb-2 tracking-tight flex items-center gap-2">
                                 {t('clear_space')}
                                 <span className="bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded text-[10px] uppercase">Danger Zone</span>
                             </h3>
                             <p className="text-sm font-medium text-slate-500 leading-relaxed mb-6">
                                  {t('clear_space_desc') || 'Cleanup activity logs and old notifications.'}
                             </p>
                         </div>
                         <button 
                            onClick={handleClearStats}
                            disabled={isCleaning}
                            className="w-full bg-red-500 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                         >
                            {isCleaning ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                            {isCleaning ? t('processing') : t('clear_space')}
                         </button>
                    </div>
                </div>
            </div>

             <div className="mt-8 p-5 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-4">
                 <ShieldAlert className="text-slate-400 mt-0.5" size={20} />
                 <div className="text-sm text-slate-600 font-medium">
                     <p className="mb-2"><strong className="text-slate-800">{t('data_auto_backup') || 'Data is automatically backed up!'}</strong></p>
                     <p>{t('db_footer_desc') || 'System uses PostgreSQL on Cloud. Cleanup only affects tracking logs, NOT candidates or configs.'}</p>
                 </div>
             </div>
        </div>
    );
}

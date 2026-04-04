'use client';

import React from 'react';
import { 
    X, Send, ArrowRight, 
    Trash2, Mail, Download, 
    CheckCircle2, AlertCircle,
    Loader2, Users
} from 'lucide-react';

interface BulkActionBarProps {
    selectedCount: number;
    onClear: () => void;
    onMoveStage: (stage: string) => void;
    onSendEmail: () => void;
    onArchive: () => void;
    onDownload: () => void;
    isProcessing?: boolean;
}

export function BulkActionBar({ 
    selectedCount, 
    onClear, 
    onMoveStage, 
    onSendEmail, 
    onArchive,
    onDownload,
    isProcessing 
}: BulkActionBarProps) {
    if (selectedCount === 0) return null;

    const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];
    const [showStages, setShowStages] = React.useState(false);

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-12 duration-500">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-[2.5rem] shadow-2xl flex items-center gap-10 text-white min-w-[600px]">
                {/* Count Section */}
                <div className="flex items-center gap-4 pr-10 border-r border-white/10">
                    <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Users size={24} />
                    </div>
                    <div>
                        <div className="text-xl font-black">{selectedCount}</div>
                        <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Ứng viên đang chọn</div>
                    </div>
                    <button 
                        onClick={onClear}
                        className="p-1.5 hover:bg-white/10 rounded-full transition-colors ml-2"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Actions Section */}
                <div className="flex items-center gap-4 flex-1">
                    {/* Move Stage Dropdown */}
                    <div className="relative">
                        <button 
                            onClick={() => setShowStages(!showStages)}
                            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${showStages ? 'bg-white text-slate-900' : 'bg-white/10 hover:bg-white/20'}`}
                        >
                            Chuyển Stage <ArrowRight size={14} />
                        </button>
                        {showStages && (
                            <div className="absolute bottom-full left-0 mb-4 bg-slate-800 border border-white/10 rounded-2xl p-2 min-w-[200px] shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
                                {stages.map(stage => (
                                    <button 
                                        key={stage}
                                        onClick={() => {
                                            onMoveStage(stage);
                                            setShowStages(false);
                                        }}
                                        className="w-full text-left px-4 py-2.5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all"
                                    >
                                        {stage}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={onSendEmail}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                    >
                        <Mail size={14} /> Gửi Email
                    </button>

                    <button 
                        onClick={onDownload}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                    >
                        <Download size={14} /> Tải CV
                    </button>
                </div>

                {/* Danger Zone */}
                <div className="pl-10 border-l border-white/10">
                    <button 
                        onClick={onArchive}
                        className="p-3 bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all group"
                    >
                        <Trash2 size={20} className="group-hover:scale-110 transition-transform" />
                    </button>
                </div>

                {/* Processing Overlay */}
                {isProcessing && (
                    <div className="absolute inset-0 bg-slate-900/80 rounded-[2.5rem] flex items-center justify-center gap-3 backdrop-blur-sm">
                        <Loader2 className="animate-spin" size={20} />
                        <span className="text-xs font-black uppercase tracking-widest">Đang xử lý hàng loạt...</span>
                    </div>
                )}
            </div>
        </div>
    );
}

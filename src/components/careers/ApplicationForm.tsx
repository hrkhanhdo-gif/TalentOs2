'use client';

import React, { useState } from 'react';
import { careersApi, storageApi } from '@/lib/database';
import { Ticket } from '@/lib/types';
import { 
    X, 
    Upload, 
    CheckCircle2, 
    Loader2, 
    FileText,
    User,
    Mail,
    Phone,
    ArrowRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface ApplicationFormProps {
    job: Ticket;
    onClose: () => void;
}

export default function ApplicationForm({ job, onClose }: ApplicationFormProps) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        cv_url: '',
        cv_filename: '',
        cv_size: 0
    });
    const [file, setFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setFormData({ ...formData, cv_filename: e.target.files[0].name });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
            return;
        }

        if (!file) {
            toast.error("Vui lòng tải lên CV của bạn");
            return;
        }

        setIsLoading(true);
        try {
            // 1. Upload CV
            const uploadResult = await storageApi.uploadCV(file);
            if (!uploadResult) throw new Error("Upload failed");

            // 2. Submit Application
            await careersApi.submitApplication({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                cv_url: uploadResult.url,
                ticket_id: job.id,
                source: 'Career Website'
            });

            setStep(3);
        } catch (error) {
            console.error("Lỗi ứng tuyển:", error);
            toast.error("Đã có lỗi xảy ra. Vui lòng thử lại sau.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative border border-white/20">
                {/* Header */}
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Ứng tuyển vị trí</h2>
                        <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mt-1">{job.position}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                        <X size={24} />
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-slate-50 flex">
                    <div className={`h-full bg-emerald-500 transition-all duration-500 ${step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full'}`}></div>
                </div>

                <form onSubmit={handleSubmit} className="p-10 space-y-8">
                    {step === 1 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                        <input 
                                            required
                                            type="text" 
                                            placeholder="Nguyen Van A"
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                            <input 
                                                required
                                                type="email" 
                                                placeholder="email@example.com"
                                                value={formData.email}
                                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                            <input 
                                                required
                                                type="tel" 
                                                placeholder="09xx xxx xxx"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-[0.98]">
                                Tiếp tục <ArrowRight size={16} />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tải lên CV (PDF/DOCX)</label>
                                <div className="relative group">
                                    <input 
                                        type="file" 
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className={`p-10 border-2 border-dashed rounded-[2rem] text-center space-y-4 transition-all ${file ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 group-hover:border-emerald-300'}`}>
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto transition-all ${file ? 'bg-emerald-500 text-white' : 'bg-white text-slate-300 shadow-sm'}`}>
                                            {file ? <FileText size={32} /> : <Upload size={32} />}
                                        </div>
                                        <div>
                                            {file ? (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-black text-emerald-600 truncate max-w-xs mx-auto">{file.name}</p>
                                                    <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-black text-slate-600">Kéo thả hoặc nhấn để chọn file</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Dung lượng tối đa 10MB</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <button type="button" onClick={() => setStep(1)} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">
                                    Quay lại
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isLoading || !file}
                                    className="flex-[2] py-5 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                                    {isLoading ? 'Đang nộp hồ sơ...' : 'Nộp hồ sơ ngay'}
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="py-10 text-center space-y-8 animate-in zoom-in-95 duration-500">
                            <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                                <CheckCircle2 size={64} />
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Ứng tuyển thành công!</h3>
                                <p className="text-slate-400 font-bold leading-relaxed max-w-xs mx-auto">
                                    Cảm ơn bạn đã quan tâm. Chúng tôi đã nhận được hồ sơ và sẽ liên hệ với bạn trong thời gian sớm nhất qua email.
                                </p>
                            </div>
                            <button 
                                onClick={onClose}
                                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl"
                            >
                                Đóng cửa sổ
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

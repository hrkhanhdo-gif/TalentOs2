'use client';

import React, { useState, useEffect, useRef } from 'react';
import { testApi } from '@/lib/database';
import { TestAttempt } from '@/lib/types';
import { 
    Clock, 
    Calendar, 
    User, 
    MessageSquare, 
    BarChart3, 
    ChevronLeft,
    Play,
    ShieldCheck,
    AlertCircle,
    Download,
    FileText,
    BrainCircuit,
    ThumbsUp,
    HeartPulse
} from 'lucide-react';
import { format, differenceInMinutes } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { supabase } from '@/lib/supabase';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function AIResultPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [attempt, setAttempt] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeAudio, setActiveAudio] = useState<string | null>(null);
    const [isExporting, setIsExporting] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const data = await testApi.getAttempt(params.id);
            if (!data) throw new Error("Không tìm thấy kết quả");
            setAttempt(data);
        } catch (error: any) {
            console.error("Error loading result:", error);
            toast.error(error.message || "Lỗi tải dữ liệu");
        } finally {
            setIsLoading(false);
        }
    };

    const getPublicUrl = (path: string) => {
        if (!path) return null;
        const { data } = supabase.storage.from('interview-media').getPublicUrl(path);
        return data.publicUrl;
    };

    const handleExportPDF = async () => {
        if (!reportRef.current) return;
        try {
            setIsExporting(true);
            toast.loading("Đang khởi tạo PDF...");
            
            const canvas = await html2canvas(reportRef.current, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`AI_Interview_Report_${attempt?.candidate?.name || 'Candidate'}.pdf`);
            
            toast.dismiss();
            toast.success("Đã tải báo cáo PDF");
        } catch (error) {
            console.error("PDF Export Error:", error);
            toast.error("Không thể xuất PDF");
        } finally {
            setIsExporting(false);
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-50"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
    if (!attempt) return <div className="h-screen flex items-center justify-center bg-slate-50 gap-4"><AlertCircle className="text-red-500" /><p>Không tìm thấy dữ liệu.</p></div>;

    const answers = attempt.answers || {};
    const evaluation = answers.evaluation || {};
    const details = evaluation.details || [];
    const skills = evaluation.skills || [];
    const softSkills = evaluation.softSkills || {};
    const media = answers.media || {};
    
    // Fallback nếu chưa có evaluation chi tiết (với các phiên cũ)
    const conversation = answers.conversation || [];
    const displayItems = details.length > 0 ? details : conversation.filter((m: any) => m.role === 'assistant').map((q: any, i: number) => {
        const a = conversation.find((m: any, idx: number) => idx > conversation.indexOf(q) && m.role === 'user');
        return {
            question: q.content,
            answer: a ? a.content : '(Không trả lời)',
            score: 0,
            feedback: 'Chưa có đánh giá chi tiết cho phiên này.'
        };
    });

    const duration = attempt.started_at && attempt.completed_at 
        ? differenceInMinutes(new Date(attempt.completed_at), new Date(attempt.started_at))
        : 0;

    return (
        <div className="min-h-screen bg-slate-100/50 p-6 md:p-10 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Top Action Bar */}
                <div className="flex justify-between items-center no-print">
                    <button 
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-bold text-sm"
                    >
                        <ChevronLeft size={20} /> QUAY LẠI
                    </button>
                    <button 
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        className="flex items-center gap-3 px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200/50 uppercase tracking-widest disabled:opacity-50"
                    >
                        <Download size={18} /> {isExporting ? 'ĐANG XUẤT...' : 'TẢI BÁO CÁO PDF'}
                    </button>
                </div>

                {/* Report Content Container */}
                <div ref={reportRef} className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden print:shadow-none print:border-none">
                    
                    {/* Header Banner */}
                    <div className="p-12 md:p-16 border-b border-slate-50 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
                        
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative z-10">
                            <div className="flex items-center gap-8">
                                <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20 text-primary shadow-inner">
                                    <User size={40} />
                                </div>
                                <div className="space-y-1">
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">{attempt.candidate?.name || 'Ứng viên'}</h1>
                                    <div className="flex flex-wrap items-center gap-4 text-slate-400 font-bold text-xs uppercase tracking-widest">
                                        <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-500"/> AI INTERVIEW AUTHENTIC</span>
                                        <span className="text-slate-200">|</span>
                                        <span>ID: {attempt.id.substring(0, 8)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-8 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                                <div className="w-24 h-24">
                                    <CircularProgressbar 
                                        value={attempt.score} 
                                        text={`${attempt.score}%`} 
                                        styles={buildStyles({
                                            pathColor: attempt.score >= 50 ? '#10b981' : '#f59e0b',
                                            textColor: '#0f172a',
                                            trailColor: '#f1f5f9',
                                            textSize: '24px'
                                        })}
                                    />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">KẾT QUẢ CHUNG</p>
                                    <p className={`text-2xl font-black ${attempt.score >= 50 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                        {attempt.score >= 50 ? 'ĐẠT YÊU CẦU' : 'CẦN XEM XÉT'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-12 md:p-16 space-y-16">
                        {/* Summary Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            <div className="space-y-8">
                                <h2 className="text-xl font-black text-slate-900 border-l-4 border-primary pl-4 flex items-center gap-3">
                                    <FileText className="text-primary" size={20} /> NHẬN XÉT CHIẾN LƯỢC
                                </h2>
                                <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-50 italic text-slate-600 font-bold leading-relaxed shadow-inner">
                                    "{evaluation.summary || attempt.feedback || 'Không có nhận xét tổng quát.'}"
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100">
                                        <p className="text-[9px] font-black text-emerald-600/50 uppercase tracking-widest mb-1">THÁI ĐỘ</p>
                                        <p className="text-sm font-black text-emerald-700">{softSkills.attitude || 'Tích cực'}</p>
                                    </div>
                                    <div className="p-6 rounded-2xl bg-blue-50 border border-blue-100">
                                        <p className="text-[9px] font-black text-blue-600/50 uppercase tracking-widest mb-1">CẢM XÚC</p>
                                        <p className="text-sm font-black text-blue-700">{softSkills.sentiment || 'Tự tin'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <h2 className="text-xl font-black text-slate-900 border-l-4 border-primary pl-4 flex items-center gap-3">
                                    <BrainCircuit className="text-primary" size={20} /> 4 TRỤ CỘT NĂNG LỰC
                                </h2>
                                <div className="space-y-6">
                                    {skills.map((skill: any, idx: number) => (
                                        <div key={idx} className="space-y-2">
                                            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-500">
                                                <span>{skill.name}</span>
                                                <span className="text-primary">{skill.level}%</span>
                                            </div>
                                            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-primary transition-all duration-1000 shadow-lg shadow-primary/20"
                                                    style={{ width: `${skill.level}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    {skills.length === 0 && (
                                        <div className="py-10 text-center text-slate-300 font-bold italic">Chưa có dữ liệu phân tích năng lực.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Interview Details Table */}
                        <div className="space-y-8">
                            <h2 className="text-xl font-black text-slate-900 border-l-4 border-primary pl-4 flex items-center gap-3">
                                <MessageSquare className="text-primary" size={20} /> CHI TIẾT CÂU TRẢ LỜI & ĐÁNH GIÁ
                            </h2>
                            
                            <div className="border border-slate-100 rounded-[2rem] overflow-hidden shadow-xl shadow-slate-100/50">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-900 text-white uppercase text-[10px] tracking-widest font-black">
                                        <tr>
                                            <th className="px-8 py-6 text-center w-16 italic border-r border-slate-800">#</th>
                                            <th className="px-8 py-6 text-left border-r border-slate-800">CÂU HỎI & TRẢ LỜI</th>
                                            <th className="px-8 py-6 text-center w-32 border-r border-slate-800">ĐIỂM</th>
                                            <th className="px-8 py-6 text-left max-w-[300px]">ĐÁNH GIÁ CHI TIẾT</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {displayItems.map((item: any, idx: number) => {
                                            const qMedia = media[idx] || {};
                                            const audioUrl = getPublicUrl(qMedia.audio_url);
                                            
                                            return (
                                                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-8 py-10 text-center font-black text-slate-300 border-r border-slate-50">{idx + 1}</td>
                                                    <td className="px-8 py-10 border-r border-slate-50">
                                                        <div className="space-y-6">
                                                            <div>
                                                                <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-2">CÂU HỎI TỪ AI:</p>
                                                                <p className="font-bold text-slate-800 leading-relaxed italic">"{item.question}"</p>
                                                            </div>
                                                            <div className="pt-4 border-t border-slate-50">
                                                                <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-2">TRẢ LỜI CỦA ỨNG VIÊN:</p>
                                                                <p className="text-slate-600 leading-relaxed font-semibold">{item.answer}</p>
                                                                
                                                                {/* Audio Player - Hidden in print */}
                                                                {audioUrl && (
                                                                    <button 
                                                                        onClick={() => setActiveAudio(activeAudio === audioUrl ? null : audioUrl)}
                                                                        className="no-print mt-4 flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:text-primary hover:border-primary/20 transition-all shadow-sm"
                                                                    >
                                                                        <Play size={12} className={activeAudio === audioUrl ? 'animate-pulse text-primary' : ''} />
                                                                        {activeAudio === audioUrl ? 'Đang phát...' : 'Nghe lại phản hồi'}
                                                                        {audioUrl && <audio src={audioUrl} autoPlay={activeAudio === audioUrl} onEnded={() => setActiveAudio(null)} className="hidden"/>}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-10 text-center border-r border-slate-50">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl ${item.score >= 7 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : item.score >= 5 ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}>
                                                                {item.score > 0 ? item.score : '--'}
                                                            </div>
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">AI CHẤM ĐIỂM</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-10 text-slate-500 font-bold italic text-xs leading-relaxed max-w-[300px]">
                                                        {item.feedback || 'Chưa có phân tích cho câu này.'}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Session Metadata */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12 border-t border-slate-50">
                            {[
                                { icon: Calendar, label: 'Ngày thực hiện', value: attempt.completed_at ? format(new Date(attempt.completed_at), "dd/MM/yyyy", { locale: vi }) : '---' },
                                { icon: Clock, label: 'Thời lượng', value: `${duration} phút` },
                                { icon: ThumbsUp, label: 'Thái độ', value: softSkills.attitude || 'Tốt' },
                                { icon: HeartPulse, label: 'Sự tự tin', value: skills.find((s:any) => s.name.includes('tự tin'))?.level + '%' || 'Bình thường' }
                            ].map((info, i) => (
                                <div key={i} className="flex flex-col gap-2">
                                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <info.icon size={12} className="text-primary"/> {info.label}
                                    </span>
                                    <span className="text-sm font-black text-slate-700">{info.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer / Disclaimer */}
                    <div className="bg-slate-50/50 p-12 text-center">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <ShieldCheck className="text-primary" size={20} />
                            <span className="font-black text-xs uppercase tracking-[0.4em] text-slate-400">
                                TALENTOS AI INTERVIEW REPORT
                            </span>
                        </div>
                        <p className="text-[9px] text-slate-300 font-bold mx-auto max-w-md leading-relaxed uppercase tracking-widest">
                            Báo cáo được tạo tự động bởi hệ thống AI Interview dựa trên câu trả lời thực tế của ứng viên. Dùng cho mục đích tham khảo trong quy trình tuyển dụng nội bộ.
                        </p>
                    </div>
                </div>
                
                {/* PDF Generation Disclaimer */}
                <p className="text-center text-[10px] text-slate-400 font-bold italic pb-10">
                    * Báo cáo này tuân thủ các quy định về bảo mật dữ liệu nhân sự của TalentOS.
                </p>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; margin: 0; padding: 0; }
                    .max-w-6xl { max-width: 100% !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
                    .bg-white { box-shadow: none !important; border: none !important; border-radius: 0 !important; }
                    .p-12, .p-16 { padding: 20px !important; }
                    .rounded-\[2\.5rem\], .rounded-\[2rem\], .rounded-3xl { border-radius: 8px !important; }
                    .bg-slate-900 { background-color: #0f172a !important; -webkit-print-color-adjust: exact; color: white !important; }
                    .bg-primary { background-color: #2170e4 !important; -webkit-print-color-adjust: exact; }
                    .text-primary { color: #2170e4 !important; -webkit-print-color-adjust: exact; }
                    .bg-slate-50\/50 { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; }
                    table { border: 1px solid #e2e8f0 !important; width: 100% !important; border-collapse: collapse !important; page-break-inside: auto; }
                    tr { page-break-inside: avoid; page-break-after: auto; }
                    th, td { border: 1px solid #e2e8f0 !important; padding: 12px 15px !important; vertical-align: top !important; }
                    .circular-progressbar-text { font-weight: 900 !important; }
                }
            `}</style>
        </div>
    );
}

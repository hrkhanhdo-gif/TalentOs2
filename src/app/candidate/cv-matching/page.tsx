"use client";

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
    Upload, FileText, Download, Briefcase, RefreshCw, 
    CheckCircle2, AlertCircle, ChevronRight, PenTool, 
    FileSignature, Target, Star, Lightbulb, ArrowRight,
    LucideIcon, AlertTriangle
} from 'lucide-react';
import { 
    Radar, RadarChart, PolarGrid, PolarAngleAxis, 
    PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { getMainCvAction } from '@/app/actions/candidate';
import toast from 'react-hot-toast';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// --- Components ---

const WizardStep = ({ step, current, label, icon: Icon }: { step: number, current: number, label: string, icon: LucideIcon }) => (
    <div className={`flex items-center gap-2 pb-3 border-b-2 transition-all duration-300 ${current === step ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-400'}`}>
        <Icon className={`w-4 h-4 ${current === step ? 'animate-pulse' : ''}`} />
        <span className="text-xs font-black uppercase tracking-widest">Bước {step}: {label}</span>
    </div>
);

const BackToDashboard = () => (
    <Link href="/dashboard/candidate" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-all font-bold text-xs uppercase tracking-tighter italic">
        <ArrowRight className="w-3.5 h-3.5 rotate-180" /> Quay về trang ứng viên
    </Link>
);

export default function CVMatchingPage() {
    const [viewState, setViewState] = useState<'upload' | 'analysis'>('upload');
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [matchData, setMatchData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [mainCv, setMainCv] = useState<any>(null);
    const supabase = createClientComponentClient();

    // Form states
    const [fileCV, setFileCV] = useState<File | null>(null);
    const [fileJD, setFileJD] = useState<File | null>(null);
    const [textJD, setTextJD] = useState('');
    const [textCV, setTextCV] = useState('');

    const [clTone, setClTone] = useState('Trang trọng');
    const [clLang, setClLang] = useState('Tiếng Việt');
    const [clLength, setClLength] = useState('Ngắn');

    const pdfRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        async function init() {
            const res = await getMainCvAction();
            if (res.success && res.data) {
                setMainCv(res.data);
            }
        }
        init();
    }, []);

    const handleUseMainCv = async () => {
        if (!mainCv) return;
        
        if (mainCv.cv_type === 'created') {
            toast.error("Tính năng sử dụng CV hệ thống đang được phát triển. Vui lòng tải xuống bản PDF và upload lại.");
            return;
        }

        const tid = toast.loading("Đang chuẩn bị CV chính...");
        try {
            const response = await fetch(mainCv.file_url);
            const blob = await response.blob();
            const file = new File([blob], mainCv.title || "cv_chinh.pdf", { type: blob.type });
            setFileCV(file);
            toast.success("Đã chọn CV chính", { id: tid });
        } catch (err) {
            toast.error("Lỗi khi tải CV chính", { id: tid });
        }
    };

    const handleMatch = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            if (fileCV) formData.append('fileCV', fileCV);
            if (fileJD) formData.append('fileJD', fileJD);
            if (textCV) formData.append('textCV', textCV);
            if (textJD) formData.append('textJD', textJD);

            const res = await fetch('/api/cv-matching', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            setMatchData(data);
            setViewState('analysis');
            setCurrentStep(1);
        } catch (err: any) {
            setError(err.message || 'Lỗi kết nối AI');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadReport = async () => {
        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;
            const element = document.getElementById('report-content');
            if (!element) return;

            const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = 210;
            const contentWidth = 190;
            const margin = 10;
            const imgHeight = (canvas.height * contentWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, imgHeight);
            pdf.save(`TalentOS-Match-Report.pdf`);
        } catch (e) { console.error(e); }
    };

    const handleDownloadCoverLetter = async () => {
        try {
            if (!matchData?.coverLetterDraft) return;
            const jsPDF = (await import('jspdf')).default;
            const pdf = new jsPDF('p', 'mm', 'a4');
            pdf.setFontSize(11);
            const margin = 20;
            const splitText = pdf.splitTextToSize(matchData.coverLetterDraft, 170);
            pdf.text(splitText, margin, 30);
            pdf.save(`TalentOS-Cover-Letter.pdf`);
        } catch (e) { console.error(e); }
    };

    if (viewState === 'upload') {
        return (
            <div className="min-h-screen bg-[#f8fafc] pb-24">
                <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">T</div>
                                <span className="font-extrabold text-xl text-slate-800 tracking-tighter uppercase italic">Talent<span className="text-blue-500">OS</span></span>
                            </Link>
                            <nav className="hidden md:flex items-center gap-6">
                                <Link href="/dashboard/candidate" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Dashboard</Link>
                                <Link href="/candidate/cv-matching" className="text-sm font-bold text-blue-600 border-b-2 border-blue-600 pb-1">JD Matching</Link>
                                <Link href="/candidate/cv-scorer" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">CV Scorer</Link>
                            </nav>
                        </div>
                        <Link href="/dashboard/candidate" className="text-sm font-bold bg-slate-100 text-slate-700 px-4 py-2 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition">Quay lại</Link>
                    </div>
                </header>

                <div className="max-w-5xl mx-auto px-6 mt-12 text-center">
                    <h2 className="text-4xl font-black text-slate-800 mb-4 tracking-tighter uppercase">So sánh CV với JD</h2>
                    <p className="text-slate-500 font-bold mb-12 italic">Tối ưu hóa hồ sơ của bạn theo đúng yêu cầu tuyển dụng với AI chuẩn ATS 2024</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* CV Upload */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 hover:border-blue-300 transition-all group/card overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover/card:opacity-100 transition-all"></div>
                            <h3 className="flex items-center gap-2 font-black text-slate-800 mb-6 uppercase tracking-wider relative z-10"><FileText className="text-blue-500" /> 1. Hồ sơ của bạn (CV)</h3>
                            <div className="space-y-4 relative z-10">
                                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-3xl cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition-all group">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <Upload className="w-6 h-6 text-slate-500 group-hover:text-blue-600" />
                                        </div>
                                        <p className="text-sm font-bold text-slate-600 truncate max-w-[200px]">{fileCV ? fileCV.name : 'Tải lên PDF/Word'}</p>
                                    </div>
                                    <input type="file" className="hidden" accept=".pdf,.docx" onChange={(e) => setFileCV(e.target.files?.[0] || null)} />
                                </label>

                                {mainCv && (
                                    <button 
                                        onClick={handleUseMainCv}
                                        className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                                            fileCV?.name === (mainCv.title || "cv_chinh.pdf")
                                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                                            : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                        }`}
                                    >
                                        <Star className={`w-3.5 h-3.5 ${fileCV?.name === (mainCv.title || "cv_chinh.pdf") ? 'fill-white' : ''}`} /> 
                                        Sử dụng CV chính: {mainCv.title}
                                    </button>
                                )}
                                <textarea 
                                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                                    placeholder="Hoặc dán nội dung CV vào đây..."
                                    value={textCV}
                                    onChange={(e) => setTextCV(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* JD Upload */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 hover:border-blue-300 transition-all group/card overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover/card:opacity-100 transition-all"></div>
                            <h3 className="flex items-center gap-2 font-black text-slate-800 mb-6 uppercase tracking-wider relative z-10"><Briefcase className="text-blue-500" /> 2. Mô tả công việc (JD)</h3>
                            <div className="space-y-4 relative z-10">
                                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-3xl cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition-all group">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <Upload className="w-6 h-6 text-slate-500 group-hover:text-blue-600" />
                                        </div>
                                        <p className="text-sm font-bold text-slate-600 truncate max-w-[200px]">{fileJD ? fileJD.name : 'Tải lên PDF/Word'}</p>
                                    </div>
                                    <input type="file" className="hidden" accept=".pdf,.docx" onChange={(e) => setFileJD(e.target.files?.[0] || null)} />
                                </label>
                                <textarea 
                                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                                    placeholder="Hoặc dán nội dung JD vào đây..."
                                    value={textJD}
                                    onChange={(e) => setTextJD(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-8 bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold animate-shake">
                            <AlertCircle className="w-5 h-5" /> {error}
                        </div>
                    )}

                    <button 
                        onClick={handleMatch}
                        disabled={isLoading || (!fileCV && !textCV) || (!fileJD && !textJD)}
                        className="mt-12 bg-blue-600 text-white hover:bg-blue-700 px-12 py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center gap-3 mx-auto"
                    >
                        {isLoading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Target className="w-6 h-6" />}
                        {isLoading ? 'Đang phân tích tương quan...' : 'Bắt đầu so khớp ngay'}
                    </button>
                    
                    <p className="mt-6 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Powered by TalentOS AI Engine & Gemini 2.5</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] pb-32">
            {/* Header / Wizard Nav */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                        <div className="flex items-center gap-3 text-blue-600">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm">T</div>
                            <span className="font-black text-slate-800 text-sm tracking-tighter uppercase italic">Talent<span className="text-blue-500">OS</span></span>
                        </div>
                        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                            <button onClick={() => setViewState('upload')} className="px-4 py-2 rounded-xl text-xs font-black text-slate-500 hover:text-blue-600 transition-all flex items-center gap-2 italic uppercase tracking-tighter"><RefreshCw className="w-3.5 h-3.5" /> Quét CV mới</button>
                        </div>
                    </div>
                    <div className="flex gap-12 mt-4 overflow-x-auto no-scrollbar scroll-smooth">
                        <button onClick={() => setCurrentStep(1)} className="shrink-0"><WizardStep step={1} current={currentStep} label="Phân tích" icon={Target} /></button>
                        <button onClick={() => setCurrentStep(2)} className="shrink-0"><WizardStep step={2} current={currentStep} label="Sửa CV" icon={PenTool} /></button>
                        <button onClick={() => setCurrentStep(3)} className="shrink-0"><WizardStep step={3} current={currentStep} label="Cover Letter" icon={FileSignature} /></button>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-6 mt-8">
                {currentStep === 1 && (
                    <div id="report-content" className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-[#f8fafc] p-4">
                        {/* PDF Header - Branding */}
                        <div className="lg:col-span-12 bg-white rounded-3xl p-6 mb-2 border border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl">T</div>
                                <div>
                                    <div className="font-black text-slate-800 text-lg uppercase tracking-tighter">Talent<span className="text-blue-500">OS</span> Matching</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Báo cáo phân tích tương quan hồ sơ</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-black text-slate-700">{new Date().toLocaleDateString('vi-VN')}</div>
                            </div>
                        </div>
                        {/* Sidebar */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 text-center">
                                <h3 className="font-black text-slate-800 uppercase tracking-tighter text-sm mb-6">Mức độ tương quan</h3>
                                <div className="w-32 h-32 mx-auto relative mb-6">
                                    <CircularProgressbar 
                                        value={matchData.matchScore} 
                                        text={`${matchData.matchScore}`} 
                                        styles={buildStyles({ pathColor: '#2563eb', textColor: '#0f172a', trailColor: '#f1f5f9', textSize: '28px' })} 
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center -mb-10 text-xs font-bold text-slate-400">/ 100</div>
                                </div>
                                <p className="text-sm font-bold text-slate-600 leading-relaxed italic">"{matchData.summary}"</p>
                            </div>

                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 h-[320px]">
                                <h3 className="font-black text-slate-800 uppercase tracking-tighter text-sm mb-4 text-center">Phân tích đa chiều</h3>
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={matchData.radarData}>
                                        <PolarGrid stroke="#e2e8f0" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar name="Compatibility" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Main Report */}
                        <div className="lg:col-span-8 space-y-6">
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                                <h3 className="flex items-center gap-2 font-black text-blue-600 uppercase tracking-wider mb-6 pb-4 border-b border-slate-100"><Star className="w-5 h-5" /> Điểm nổi bật</h3>
                                <div className="space-y-4">
                                    {matchData.highlights.map((h: string, i: number) => (
                                        <div key={i} className="flex gap-3 bg-green-50/50 p-4 rounded-2xl border border-green-100 items-start">
                                            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                            <p className="text-sm font-bold text-slate-700">{h}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                                <h3 className="flex items-center gap-2 font-black text-red-600 uppercase tracking-wider mb-6 pb-4 border-b border-slate-100"><Lightbulb className="w-5 h-5" /> Cần cải thiện</h3>
                                <div className="space-y-4">
                                    {matchData.improvements.map((imp: string, i: number) => (
                                        <div key={i} className="flex gap-3 bg-red-50/50 p-4 rounded-2xl border border-red-100 items-start">
                                            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                            <p className="text-sm font-bold text-slate-700">{imp}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Skills Breakdown */}
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                                <h3 className="flex items-center gap-2 font-black text-slate-800 uppercase tracking-wider mb-8 pb-4 border-b border-slate-100 italic">Chi tiết Kỹ năng</h3>
                                <div className="space-y-8">
                                    <div>
                                        <h4 className="text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">Kỹ năng Chuyên môn (Hard Skills)</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {matchData.sections.skills.hardSkills.map((s: any, i: number) => (
                                                <div key={i} className={`px-4 py-2 rounded-xl text-xs font-black border transition-all ${s.match ? 'bg-green-50 border-green-200 text-green-700' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                                                    {s.name} {s.match && '✔'}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">Kỹ năng mềm (Soft Skills)</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {matchData.sections.skills.softSkills.map((s: any, i: number) => (
                                                <div key={i} className={`px-4 py-2 rounded-xl text-xs font-black border transition-all ${s.match ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                                                    {s.name} {s.match && '✔'}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Style Analysis */}
                            <div className="bg-[#f0f7ff] rounded-[2rem] p-8 shadow-sm border border-blue-100">
                                <h3 className="flex items-center gap-2 font-black text-blue-700 uppercase tracking-wider mb-4 italic"><Star className="w-5 h-5" /> Phong cách & Giọng văn</h3>
                                <p className="text-sm font-bold text-slate-700 mb-6 leading-relaxed italic">"{matchData.sections.style.desc}"</p>
                                <div className="bg-white/80 rounded-2xl p-4 border border-blue-50">
                                    <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block mb-2">Từ ngữ sáo rỗng cần hạn chế:</span>
                                    <div className="flex flex-wrap gap-2">
                                        {matchData.sections.style.buzzwords.map((bw: string, i: number) => (
                                            <span key={i} className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-black italic border border-red-100 underline decoration-red-200 underline-offset-4">{bw}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
                        <div className="bg-blue-50 border border-blue-100 rounded-[2rem] p-8 text-center">
                            <h3 className="text-2xl font-black text-blue-800 mb-2 uppercase tracking-tight">AI CV Optimization</h3>
                            <p className="text-sm font-bold text-blue-600 italic">Dựa trên JD, AI khuyến nghị bạn điều chỉnh các phần sau để tăng cơ hội vượt qua vòng lọc ATS.</p>
                        </div>

                        {matchData.editAdvice.map((advice: any, idx: number) => (
                            <div key={idx} className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 overflow-hidden relative group">
                                <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
                                <div className="flex flex-col gap-6">
                                    <div>
                                        <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Nội dung cũ của bạn:</div>
                                        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-500 italic block min-h-[60px]">
                                            {advice.original}
                                        </div>
                                    </div>
                                    <div className="flex justify-center">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center -my-2 relative z-10 animate-bounce">
                                            <ArrowRight className="w-4 h-4 text-blue-600 rotate-90" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black uppercase text-blue-500 tracking-widest mb-3">AI Đề xuất chỉnh sửa (Tối ưu từ khoá & Định lượng):</div>
                                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-sm font-bold text-slate-800 leading-relaxed block min-h-[60px]">
                                            {advice.suggested}
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-slate-400 italic">Lý do: {advice.reason}</span>
                                        <button 
                                            onClick={() => navigator.clipboard.writeText(advice.suggested)}
                                            className="text-xs font-black text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-all"
                                        >
                                            <FileSignature className="w-3 h-3" /> Sao chép bản tối ưu
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-center pt-8">
                            <button onClick={() => setCurrentStep(3)} className="bg-blue-600 text-white hover:bg-blue-700 px-10 py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2 uppercase italic tracking-tighter group">
                                Tiếp tục: Viết Cover Letter 
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Customization Sidebar */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                                <h3 className="font-black text-slate-800 uppercase tracking-tighter text-sm mb-6 pb-4 border-b border-slate-100">Cá nhân hoá Cover Letter</h3>
                                
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 italic">Ngôn ngữ</label>
                                        <select 
                                            value={clLang} 
                                            onChange={(e) => setClLang(e.target.value)}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-orange-500"
                                        >
                                            <option>Tiếng Việt</option>
                                            <option>Tiếng Anh</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 italic">Giọng văn</label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {['Trang trọng', 'Thân thiện', 'Ngắn gọn'].map(t => (
                                                <button 
                                                    key={t}
                                                    onClick={() => setClTone(t)}
                                                    className={`p-3 rounded-xl text-xs font-black border transition-all ${clTone === t ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-300'}`}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 italic">Độ dài</label>
                                        <div className="flex gap-2">
                                            {['Ngắn', 'Dài'].map(l => (
                                                <button 
                                                    key={l}
                                                    onClick={() => setClLength(l)}
                                                    className={`flex-1 p-3 rounded-xl text-xs font-black border transition-all ${clLength === l ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                                                >
                                                    {l}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <button 
                                        className="w-full bg-slate-800 text-white hover:bg-black py-4 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 uppercase tracking-tighter"
                                        onClick={() => {/* Trigger re-generate with new params */}}
                                    >
                                        <RefreshCw className="w-4 h-4" /> Tạo lại bản nháp
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Letter Output */}
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-[3rem] p-12 shadow-sm border border-slate-200 min-h-[600px] relative">
                                <div className="absolute top-8 right-12">
                                    <button className="bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-3 rounded-2xl transition-all border border-slate-100"><Download className="w-5 h-5" /></button>
                                </div>
                                
                                <div className="text-slate-800 font-bold whitespace-pre-wrap leading-relaxed text-sm italic border-l-4 border-blue-100 pl-8">
                                    {matchData.coverLetterDraft}
                                </div>

                                <div className="mt-12 pt-8 border-t border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    Bản nháp được tối ưu bởi TalentOS AI dựa trên năng lực cá nhân và yêu cầu JD.
                                </div>
                            </div>

                            <div className="flex justify-center mt-8 gap-4">
                                <button onClick={handleDownloadCoverLetter} className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-4 rounded-2xl font-black text-sm transition-all flex items-center gap-2 shadow-xl shadow-blue-500/20 uppercase italic tracking-tighter"><Download className="w-4 h-4" /> Tải Cover Letter (.pdf)</button>
                                <button onClick={() => navigator.clipboard.writeText(matchData.coverLetterDraft)} className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-8 py-4 rounded-2xl font-black text-sm transition-all uppercase italic tracking-tighter">Sao chép văn bản</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Bottom Floating Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-200 p-4 z-40 flex justify-center">
                <div className="flex gap-4">
                    <button onClick={() => setCurrentStep(Math.max(1, currentStep - 1))} className="px-6 py-3 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-100 transition-all uppercase tracking-tighter italic" disabled={currentStep === 1}>Quay lại</button>
                    <button onClick={() => setCurrentStep(Math.min(3, currentStep + 1))} className="bg-slate-800 text-white hover:bg-black px-8 py-3 rounded-xl font-black text-sm transition-all uppercase tracking-tighter italic" disabled={currentStep === 3}>Tiếp theo</button>
                </div>
            </div>
        </div>
    );
}

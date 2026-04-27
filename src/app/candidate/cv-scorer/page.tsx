'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  CheckCircle2, Download, Share2, Briefcase, RefreshCw, 
  ChevronDown, Search, ArrowRight, Zap, Play, FileText, AlertTriangle, UploadCloud
} from 'lucide-react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { getMainCvAction } from '@/app/actions/candidate';
import toast from 'react-hot-toast';

export default function CVSScorerPage() {
    const [viewState, setViewState] = useState<'upload' | 'analyzing' | 'result'>('upload');
    const [progressStep, setProgressStep] = useState(1);
    const pdfRef = useRef<HTMLDivElement>(null);
    const [profile, setProfile] = useState<any>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [analysisData, setAnalysisData] = useState<any>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [salaryData, setSalaryData] = useState<any>(null);
    const [skillGapData, setSkillGapData] = useState<any>(null);
    const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(false);
    const [targetPosition, setTargetPosition] = useState('');
    const [mainCv, setMainCv] = useState<any>(null);
    const supabase = createClientComponentClient();

    useEffect(() => {
        async function init() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setProfile(user.user_metadata || {});
                const res = await getMainCvAction();
                if (res.success && res.data) {
                    setMainCv(res.data);
                }
            }
        }
        init();
    }, [supabase]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement> | File) => {
        const file = (e instanceof File) ? e : e.target.files?.[0];
        if (!file) return;
        
        setSelectedFile(file);
        setViewState('analyzing');
        setProgressStep(1);
        setApiError(null);

        // Step 1: Detect
        setTimeout(() => setProgressStep(2), 1500); // 1.5s
        
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const res = await fetch('/api/cv-analysis', {
                method: 'POST',
                body: formData,
            });
            
            let data: any = {};
            const responseText = await res.text();
            
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error("Server returned non-JSON:", responseText);
                setApiError(`Server trả về lỗi không xác định. Chi tiết: ${responseText.substring(0, 100)}...`);
                setViewState('upload');
                return;
            }
            
            if (res.ok) {
                setProgressStep(3); // Analyzing Depth
                setAnalysisData(data);
                setTimeout(() => {
                    setProgressStep(4); // Finish
                    setTimeout(() => setViewState('result'), 800);
                }, 1500);
            } else {
                console.error("API Error Response:", data);
                setApiError(data.error || 'AI không thể phân tích CV này. Vui lòng thử lại sau.');
                setViewState('upload');
            }
            
        } catch (err: any) {
            console.error("Fetch Error:", err);
            setApiError(`Lỗi kết nối: ${err.message || 'Máy chủ đang bận hoặc không phản hồi.'}`);
            setViewState('upload');
        }
    };

    const handleUseMainCv = async () => {
        if (!mainCv) {
            toast.error("Bạn chưa có CV chính. Vui lòng đặt một CV làm chính trong Dashboard.");
            return;
        }

        if (mainCv.cv_type === 'created') {
            toast.error("Tính năng phân tích trực tiếp CV hệ thống đang được phát triển. Vui lòng tải xuống bản PDF và upload lại.");
            return;
        }

        const toastId = toast.loading("Đang chuẩn bị CV chính...");
        try {
            const response = await fetch(mainCv.file_url);
            const blob = await response.blob();
            const file = new File([blob], mainCv.title || "cv_chinh.pdf", { type: blob.type });
            toast.success("Đã sẵn sàng!", { id: toastId });
            handleFileUpload(file);
        } catch (err) {
            toast.error("Lỗi khi tải CV chính", { id: toastId });
        }
    };


    const handleDownloadPDF = async () => {
        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;
            
            if (!pdfRef.current) return;
            
            const element = pdfRef.current;
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                windowWidth: element.scrollWidth,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const pageWidth = 210;
            const pageHeight = 297;
            const margin = 10; // 10mm margin
            const contentWidth = pageWidth - (margin * 2);
            const imgHeight = (canvas.height * contentWidth) / canvas.width;
            
            let heightLeft = imgHeight;
            let position = margin; // Start with top margin

            // First page
            pdf.addImage(imgData, 'PNG', margin, position, contentWidth, imgHeight);
            heightLeft -= (pageHeight - margin * 2);

            // Subsequent pages
            while (heightLeft > 0) {
                pdf.addPage();
                position = heightLeft - imgHeight + margin;
                pdf.addImage(imgData, 'PNG', margin, position, contentWidth, imgHeight);
                heightLeft -= (pageHeight - margin * 2);
            }

            pdf.save(`TalentOS-Analysis-${candidateName.replace(/\s+/g, '-')}.pdf`);
        } catch (e) {
            console.error('Error downloading PDF', e);
            alert('Có lỗi khi tải PDF. Vui lòng thử lại sau.');
        }
    };

    if (viewState === 'upload') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col font-body">
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">T</div>
                            <span className="font-extrabold text-xl text-slate-800 tracking-tighter uppercase italic">Talent<span className="text-blue-500">OS</span></span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6">
                            <Link href="/dashboard/candidate" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Dashboard</Link>
                            <Link href="/candidate/cv-matching" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">JD Matching</Link>
                            <Link href="/candidate/cv-scorer" className="text-sm font-bold text-blue-600 border-b-2 border-blue-600 pb-1">CV Scorer</Link>
                        </nav>
                    </div>
                    <Link href="/dashboard/candidate" className="text-sm font-bold bg-slate-100 text-slate-700 px-4 py-2 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition">Quay lại</Link>
                </header>

                <div className="flex-grow flex flex-col items-center justify-center p-4">
                    {apiError && (
                        <div className="max-w-2xl w-full mb-4 bg-red-100 border border-red-300 text-red-700 px-6 py-4 rounded-xl font-bold flex items-center gap-3 shadow-sm text-sm">
                            <AlertTriangle className="w-5 h-5 shrink-0" />
                            {apiError}
                        </div>
                    )}
                    <div className="bg-white rounded-[2rem] shadow-sm p-10 max-w-2xl w-full border border-slate-200 text-center">
                        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <UploadCloud className="w-10 h-10" />
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Cùng chấm điểm CV của bạn!</h2>
                        <p className="text-slate-500 font-medium mb-10 max-w-md mx-auto">Tải CV của bạn lên để hệ thống AI đánh giá, phân tích và đưa ra các gợi ý tối ưu chuẩn ATS nhất.</p>
                        
                        {mainCv && (
                            <div className="mb-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between text-left group hover:bg-blue-100 transition-colors animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                                        <Star className="w-5 h-5 fill-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Sẵn sàng phân tích</p>
                                        <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{mainCv.title}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleUseMainCv}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md group-hover:scale-105 active:scale-95 flex items-center gap-2"
                                >
                                    <Zap className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" /> Phân tích ngay
                                </button>
                            </div>
                        )}

                        <div className="border-2 border-dashed border-slate-300 rounded-[2rem] p-12 hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer relative group">
                            <input type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleFileUpload} />
                            <div className="flex flex-col items-center gap-4">
                                <FileText className="w-12 h-12 text-slate-300 group-hover:text-blue-500 transition-colors" />
                                <div>
                                    <p className="text-slate-700 font-bold text-lg mb-1">Kéo thả file CV (PDF) vào đây</p>
                                    <p className="text-slate-400 text-sm">hoặc click để chọn file từ máy</p>
                                </div>
                                <div className="mt-4 px-6 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm">
                                    Chọn file PDF
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (viewState === 'analyzing') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col font-body">
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">T</div>
                            <span className="font-extrabold text-xl text-slate-800 tracking-tighter uppercase italic">Talent<span className="text-blue-500">OS</span></span>
                        </Link>
                        <nav className="flex items-center gap-6">
                            <Link href="/dashboard/candidate" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Dashboard</Link>
                            <Link href="/candidate/cv-matching" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">JD Matching</Link>
                            <Link href="/candidate/cv-scorer" className="text-sm font-bold text-blue-600 border-b-2 border-blue-600 pb-1">CV Scorer</Link>
                        </nav>
                    </div>
                </header>

                <div className="flex-grow flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] shadow-2xl p-10 max-w-2xl w-full border border-slate-100">
                        <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-10 tracking-tight">Tiến trình phân tích</h2>
                        <div className="relative pl-8 space-y-10">
                            <div className="absolute left-[39px] top-6 bottom-10 w-0.5 bg-slate-100"></div>
                            
                            <div className="relative flex items-start gap-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors duration-500 ${progressStep >= 1 ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-slate-200 text-slate-400'}`}>
                                    {progressStep >= 1 ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-3 h-3 bg-current rounded-full"></div>}
                                </div>
                                <div className="pt-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className={`text-base font-bold ${progressStep >= 1 ? 'text-green-600' : 'text-slate-400'}`}>Giai đoạn 1: Tự động phát hiện</h3>
                                        {progressStep >= 1 && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-green-100 text-green-700 uppercase tracking-wider">Hoàn thành</span>}
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">Đọc nội dung, trích xuất text...</p>
                                </div>
                            </div>

                            <div className="relative flex items-start gap-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors duration-500 ${progressStep >= 2 ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-slate-200 text-slate-400'}`}>
                                    {progressStep >= 2 ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-3 h-3 bg-current rounded-full"></div>}
                                </div>
                                <div className="pt-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className={`text-base font-bold ${progressStep >= 2 ? 'text-green-600' : 'text-slate-400'}`}>Giai đoạn 2: Gọi AI phân tích</h3>
                                        {progressStep >= 2 && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-green-100 text-green-700 uppercase tracking-wider">Đang gửi dữ liệu</span>}
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">Chấm điểm định dạng nội dung...</p>
                                </div>
                            </div>

                            <div className="relative flex items-start gap-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors duration-500 ${progressStep === 3 ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]' : progressStep > 3 ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                                    {progressStep === 3 ? <RefreshCw className="w-4 h-4 animate-spin" /> : progressStep > 3 ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-3 h-3 bg-current rounded-full"></div>}
                                </div>
                                <div className="pt-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className={`text-base font-bold ${progressStep === 3 ? 'text-blue-600' : progressStep > 3 ? 'text-green-600' : 'text-slate-400'}`}>Giai đoạn 3: Phân tích chuyên sâu</h3>
                                        {progressStep === 3 && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-600 uppercase tracking-wider">Đang chờ AI trả lời ({Math.floor(Math.random() * 5 + 10)}s)</span>}
                                        {progressStep > 3 && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-green-100 text-green-700 uppercase tracking-wider">Hoàn thành</span>}
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">Đánh giá kinh nghiệm, kỹ năng chuẩn ATS...</p>
                                </div>
                            </div>

                            <div className="relative flex items-start gap-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors duration-500 ${progressStep === 4 ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]' : 'bg-slate-200 text-slate-400'}`}>
                                    {progressStep === 4 ? <RefreshCw className="w-4 h-4 animate-spin" /> : <div className="w-3 h-3 bg-current rounded-full"></div>}
                                </div>
                                <div className="pt-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className={`text-base font-bold ${progressStep === 4 ? 'text-blue-600' : 'text-slate-500'}`}>Giai đoạn 4: Hoàn thành</h3>
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">Kết xuất báo cáo tối ưu</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-center gap-3 text-blue-600 text-sm font-semibold">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            AI đang đọc <span className="font-extrabold mx-1">{selectedFile?.name || 'CV'}</span>. Tùy theo lượng chữ, siêu AI cần 10-20s, vui lòng giữ nguyên trang.
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const handleDeepAnalysis = async (type: 'salary' | 'skill_gap') => {
        if (!analysisData || !selectedFile) return;
        
        setIsDeepAnalyzing(true);
        try {
            const res = await fetch('/api/ai-cv-deep-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    text: analysisData.rawText || JSON.stringify(analysisData), 
                    type,
                    position: targetPosition || analysisData.category
                }),
            });
            const data = await res.json();
            if (res.ok) {
                if (type === 'salary') setSalaryData(data);
                else setSkillGapData(data);
            } else {
                alert("AI Deep Analysis Error: " + data.error);
            }
        } catch (err) {
            console.error("Deep analysis call failed:", err);
        } finally {
            setIsDeepAnalyzing(false);
        }
    };

    // Default values if API fail or undefined
    const {
        candidateName = 'Unknown', level = 'N/A', category = 'N/A', overallScore = 0, issuesFound = 0,
        stage1Status = 'Error', stage2Score = 0, stage3Score = 0, stage4Score = 0,
        stage2Details = { formatScore: 0, formatDetails: [], platformScore: 0, platformDetails: [], contentScore: 0, contentDetails: [] },
        stage3Details = { experienceScore: 0, experienceDetails: [], techScore: 0, techDetails: [], projectScore: 0, projectDetails: [], certScore: 0, certDetails: [] },
        stage4Details = { bonusScore: 0, bonusDetails: [] },
        priorityActions = [], strengths = [], industryStandard = '', keywords = [], generalTips = []
    } = analysisData || {};

    let grade = 'Needs Work (C)';
    let gradeColor = 'text-red-500';
    let pathColor = '#ef4444';
    if (overallScore >= 80) { grade = 'Excellent (A)'; gradeColor = 'text-green-500'; pathColor = '#22c55e'; }
    else if (overallScore >= 60) { grade = 'Good (B)'; gradeColor = 'text-yellow-500'; pathColor = '#eab308'; }

    return (
        <div className="min-h-screen bg-[#f8fafc] font-body pb-24 text-slate-800">
            <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">T</div>
                        <span className="font-extrabold text-xl text-slate-800 tracking-tighter uppercase italic">Talent<span className="text-blue-500">OS</span></span>
                    </Link>
                    <nav className="flex items-center gap-6">
                        <Link href="/jobs" className="flex items-center gap-2 text-slate-600 font-semibold hover:text-blue-600 transition"><Briefcase className="w-4 h-4 text-blue-500" />Tìm việc</Link>
                    </nav>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-600">
                        <RefreshCw className="w-4 h-4" /> CV Checker <span className="w-4 h-4 bg-green-500 rounded-full ml-1"></span>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-600 px-3 py-1.5 rounded-full font-bold text-sm">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                        </svg>
                        0 credits <span className="text-slate-300 ml-1">|</span> <span className="text-blue-500 ml-1">+</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-bold border-l pl-6 border-slate-200">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">{profile?.full_name?.charAt(0) || 'U'}</div>
                        {profile?.full_name || 'Ứng viên'}
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-600">
                    <span className="border-b border-blue-500 pb-0.5">Chấm điểm CV</span>
                </div>
                <button onClick={() => setViewState('upload')} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> New Scoring CV
                </button>
            </div>

            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="col-span-1 lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                            <Briefcase className="w-5 h-5 text-blue-500" />
                            <h3 className="font-extrabold text-slate-800">Matching Job</h3>
                        </div>
                        <p className="text-xs font-semibold text-slate-500 mb-6">Nhập mô tả JD để chấm lại điểm phù hợp.</p>
                        <div className="space-y-2 mb-6">
                            <label className="text-xs font-bold text-slate-700">Job Description</label>
                            <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm resize-none h-32 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Nhập mô tả việc làm ở đây..."></textarea>
                        </div>
                        <Link href="/candidate/cv-matching" className="w-full bg-blue-100 text-blue-700 hover:bg-blue-200 font-black py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition">
                            <Search className="w-4 h-4" /> Matching Job
                        </Link>
                    </div>

                    {/* New Deep AI Analysis Section */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-6 text-white shadow-xl shadow-blue-500/20">
                        <div className="flex items-center gap-2 mb-4">
                            <Zap className="w-6 h-6 text-yellow-300" />
                            <h3 className="font-extrabold text-lg tracking-tight italic uppercase">Deep <span className="text-yellow-300 italic">AI</span> Analysis</h3>
                        </div>
                        <p className="text-xs font-semibold text-white/70 mb-6 leading-relaxed">Khám phá tiềm năng thu nhập và khoảng trống kỹ năng của bạn.</p>
                        
                        <div className="space-y-4">
                            <button 
                                onClick={() => handleDeepAnalysis('salary')}
                                disabled={isDeepAnalyzing}
                                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-between transition-all group disabled:opacity-50"
                            >
                                <span className="flex items-center gap-2"><Briefcase className="w-4 h-4" /> Dự báo lương</span>
                                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button 
                                onClick={() => handleDeepAnalysis('skill_gap')}
                                disabled={isDeepAnalyzing}
                                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-between transition-all group disabled:opacity-50"
                            >
                                <span className="flex items-center gap-2"><Zap className="w-4 h-4" /> Phân tích Skill Gap</span>
                                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>

                        {isDeepAnalyzing && (
                            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[.2em] animate-pulse">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Đang tính toán...
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-span-1 lg:col-span-8 space-y-6" id="pdf-report-container">
                    <div ref={pdfRef} className="space-y-6 bg-[#f8fafc] p-4">
                        {/* PDF Header - Only looks good in export */}
                        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl">T</div>
                                <div>
                                    <div className="font-black text-slate-800 text-lg uppercase tracking-tighter">Talent<span className="text-blue-500">OS</span></div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">AI Recruitment Systems</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Báo cáo phân tích CV</div>
                                <div className="text-sm font-black text-slate-700">{new Date().toLocaleDateString('vi-VN')}</div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                            <div className="flex flex-col md:flex-row md:items-start justify-between border-b border-slate-100 pb-6 mb-6">
                                <h2 className="text-2xl font-black text-blue-600 uppercase tracking-tight">{candidateName}</h2>
                                <div className="flex gap-8 mt-4 md:mt-0 text-right">
                                    <div><div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 text-left">Cấp độ</div><div className="font-extrabold text-blue-600">{level}</div></div>
                                    <div><div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 text-left">Ngành nghề</div><div className="font-extrabold text-blue-600">{category}</div></div>
                                </div>
                            </div>

                            <div className="flex flex-col items-center">
                                <h3 className="font-extrabold text-slate-800 mb-6">Điểm tổng quan AI</h3>
                                <div className="w-32 h-32 mb-4 relative">
                                    <CircularProgressbar value={overallScore} text={`${overallScore}`} styles={buildStyles({ pathColor, textColor: '#0f172a', trailColor: '#f1f5f9', textSize: '28px' })} />
                                    <div className="absolute inset-0 flex items-center justify-center -mb-10 text-xs font-bold text-slate-400">/ 100</div>
                                </div>
                                <div className="text-center mt-2 mb-8">
                                    <div className={`${gradeColor} font-black mb-1`}>{grade}</div>
                                    <div className="text-blue-500 font-extrabold text-xs uppercase tracking-wider"><AlertTriangle className="w-3 h-3 inline mr-1" /> {issuesFound} Vấn đề được phát hiện</div>
                                </div>
                                
                                <div className="w-full grid grid-cols-2 gap-x-12 gap-y-6 px-4 border-t border-slate-100 pt-8">
                                    <div>
                                        <div className="flex justify-between text-xs font-bold mb-2"><span className="text-slate-500">GD 1: Tự động phát hiện</span><span className="text-green-500">Xong</span></div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 w-full rounded-full"></div></div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs font-bold mb-2"><span className="text-slate-500">GD 2: Nền tảng ATS (60%)</span><span className="text-green-500">{stage2Score}/60</span></div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{width: `${(stage2Score/60)*100}%`}}></div></div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs font-bold mb-2"><span className="text-slate-500">GD 3: Chuyên môn (30%)</span><span className="text-blue-500">{stage3Score}/30</span></div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width: `${(stage3Score/30)*100}%`}}></div></div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs font-bold mb-2"><span className="text-slate-500">GD 4: Thưởng (10%)</span><span className="text-red-500">{stage4Score}/10</span></div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-red-500 rounded-full" style={{width: `${(stage4Score/10)*100}%`}}></div></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                                <h3 className="flex items-center gap-2 font-black text-blue-600 text-lg"><FileText className="w-6 h-6" /> Giai đoạn 2: Nền tảng cốt lõi (60 điểm)</h3>
                                <span className="text-lg font-black text-blue-600">{stage2Score}/60</span>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { title: 'Định dạng & Chuẩn ATS', score: stage2Details.formatScore, max: 20, items: stage2Details.formatDetails },
                                    { title: 'Nền tảng chuyên nghiệp', score: stage2Details.platformScore, max: 20, items: stage2Details.platformDetails },
                                    { title: 'Chất lượng nội dung', score: stage2Details.contentScore, max: 20, items: stage2Details.contentDetails }
                                ].map(s2 => (
                                    <div key={s2.title} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 break-inside-avoid">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-extrabold text-slate-800">{s2.title}</h4>
                                            <div className="text-right">
                                                <div className="font-black text-green-600 text-base">{s2.score}<span className="text-slate-400 text-xs">/ {s2.max}</span></div>
                                            </div>
                                        </div>
                                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-3"><div className="h-full bg-green-500 rounded-full" style={{width: `${(s2.score/s2.max)*100}%`}}></div></div>
                                        <ul className="space-y-1.5 pl-4 list-disc text-xs font-semibold text-slate-600">
                                            {s2.items?.map((it:any, i:number) => <li key={i}>{it}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                                <h3 className="flex items-center gap-2 font-black text-blue-600 text-lg"><span className="material-symbols-outlined text-blue-500">target</span> Giai đoạn 3: Đánh giá chuyên sâu (30 điểm)</h3>
                                <span className="text-lg font-black text-blue-600">{stage3Score}/30</span>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { title: 'Đánh giá kinh nghiệm', score: stage3Details.experienceScore, max: 18, items: stage3Details.experienceDetails },
                                    { title: 'Bằng chứng kỹ thuật', score: stage3Details.techScore, max: 3, items: stage3Details.techDetails },
                                    { title: 'Dự án / Danh mục', score: stage3Details.projectScore, max: 4, items: stage3Details.projectDetails },
                                    { title: 'Chứng chỉ/Ngôn ngữ', score: stage3Details.certScore, max: 5, items: stage3Details.certDetails }
                                ].map(s3 => (
                                    <div key={s3.title} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 break-inside-avoid">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-extrabold text-slate-800">{s3.title}</h4>
                                            <div className="font-black text-blue-600 text-base">{s3.score}<span className="text-slate-400 text-xs">/ {s3.max}</span></div>
                                        </div>
                                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-3"><div className="h-full bg-blue-500 rounded-full" style={{width: `${Math.min((s3.score/s3.max)*100, 100)}%`}}></div></div>
                                        <ul className="space-y-1 pl-4 list-disc text-xs font-semibold text-slate-600">
                                            {s3.items?.map((it:any, i:number) => <li key={i}>{it}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-[2rem] p-8 shadow-sm h-full break-inside-avoid">
                                <h3 className="flex items-center gap-2 font-black text-slate-800 text-lg mb-6"><span className="material-symbols-outlined text-yellow-500">lightbulb</span> Gợi ý cải thiện ưu tiên</h3>
                                <div className="space-y-4">
                                    {priorityActions?.map((act:any, idx:number) => (
                                        <div key={idx} className={`bg-white border rounded-xl p-4 shadow-sm ${act.priority === 'Cao' ? 'border-red-200' : 'border-yellow-200'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-extrabold text-slate-800 text-sm">{act.title}</h4>
                                                <span className={`text-[10px] font-black px-2 py-1 rounded uppercase ${act.priority === 'Cao' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-700'}`}>{act.priority}</span>
                                            </div>
                                            <p className="text-xs text-slate-600 font-medium">{act.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-green-50 border border-green-200 rounded-[2rem] p-8 shadow-sm h-full break-inside-avoid">
                                <h3 className="flex items-center gap-2 font-black text-slate-800 text-lg mb-6"><span className="material-symbols-outlined text-green-500">star</span> Điểm mạnh</h3>
                                <ul className="space-y-4 text-sm font-semibold text-slate-700 list-none">
                                    {strengths?.map((s:string, i:number) => (
                                        <li key={i} className="flex gap-3"><span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></span>{s}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Salary Results */}
                        {salaryData && (
                            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center">
                                        <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Dự báo thu nhập thị trường</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dựa trên CV và Cấp độ {level}</p>
                                    </div>
                                </div>
                                <div className="bg-green-50 border border-green-100 rounded-[2rem] p-8 text-center mb-8">
                                    <div className="text-4xl lg:text-5xl font-black text-green-600 tracking-tight leading-none mb-4 italic">
                                        {salaryData.salaryRange}
                                    </div>
                                    <p className="text-sm font-bold text-green-700/70 max-w-2xl mx-auto">{salaryData.explanation}</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {salaryData.negotiationTips?.map((tip: string, i: number) => (
                                        <div key={i} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black text-xs mb-4">{i + 1}</div>
                                            <p className="text-xs font-bold text-slate-700 leading-relaxed">{tip}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Skill Gap Results */}
                        {skillGapData && (
                            <div className="bg-slate-900 rounded-[2rem] p-8 shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-500">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-12 h-12 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                                        <Zap className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-white text-lg uppercase tracking-tight">Phân tích Skill Gap Chuyên sâu</h3>
                                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Tiêu chuẩn ngành {category}</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[.2em] mb-4">Kỹ năng còn thiếu</h4>
                                            <div className="space-y-2">
                                                {skillGapData.missingSkills?.map((skill: string, i: number) => (
                                                    <div key={i} className="bg-white/5 border border-white/10 px-4 py-3 rounded-xl flex items-center gap-3">
                                                        <AlertTriangle className="w-4 h-4 text-red-400" />
                                                        <span className="text-sm font-bold text-white/90">{skill}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-black text-green-400 uppercase tracking-[.2em] mb-4">Xu hướng nghề nghiệp</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {skillGapData.trendingSkills?.map((skill: string, i: number) => (
                                                    <span key={i} className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-blue-600 rounded-3xl p-8 relative overflow-hidden group shadow-xl">
                                        <div className="absolute top-0 right-0 p-8 opacity-10 scale-150 rotate-12 group-hover:scale-[2] transition-transform duration-1000">
                                            <Zap className="w-32 h-32" />
                                        </div>
                                        <h4 className="text-white font-black text-2xl mb-4 italic leading-tight">Lộ trình học tập gợi ý</h4>
                                        <p className="text-blue-100 font-bold leading-relaxed text-sm mb-6 opacity-90">{skillGapData.learningPath}</p>
                                        <button className="w-full bg-white text-blue-600 font-black py-4 rounded-2xl text-xs uppercase tracking-widest shadow-lg shadow-black/20 hover:scale-105 transition-all active:scale-95">Bắt đầu ngay hôm nay</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] flex justify-center">
                <div className="flex flex-wrap gap-4">
                    <button onClick={handleDownloadPDF} className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-3 rounded-xl font-black text-sm transition flex items-center gap-2 shadow-lg shadow-blue-500/20"><Download className="w-4 h-4" /> Tải báo cáo PDF</button>
                    <button onClick={() => { setViewState('upload'); setAnalysisData(null); }} className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-6 py-3 rounded-xl font-extrabold text-sm transition flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Upload CV khác</button>
                </div>
            </div>
        </div>
    );
}
function Plus({ className }: { className?: string }) { return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m-7-7h14" /></svg>; }

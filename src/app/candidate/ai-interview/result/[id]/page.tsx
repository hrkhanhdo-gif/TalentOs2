'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function AIInterviewResultPage({ params }: { params: { id: string } }) {
  const [result, setResult] = useState<any>(null);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedResult = localStorage.getItem('ai_interview_result');
    if (savedResult) {
      setResult(JSON.parse(savedResult));
    }
  }, []);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    
    setIsExporting(true);
    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#f8fafc' // bg-landing-surface
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Interview_Report_${params.id}.pdf`);
    } catch (error) {
      console.error('PDF Export Error:', error);
      alert('Có lỗi xảy ra khi tải PDF. Vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  if (!result) {
    return (
      <div className="bg-landing-surface min-h-screen flex items-center justify-center font-headline font-black text-2xl text-landing-primary animate-pulse">
        Đang tải kết quả phân tích AI...
      </div>
    );
  }

  return (
    <div className="bg-landing-surface font-body text-landing-on-surface antialiased min-h-screen text-left flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-landing-outline-variant/10 shadow-sm flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="flex items-center gap-10">
          <Link href="/" className="text-2xl font-black text-landing-primary font-headline tracking-tighter transition-opacity hover:opacity-80">TalentOS</Link>
          <div className="hidden md:flex gap-8 items-center">
            <Link className="text-landing-primary font-black uppercase tracking-widest text-xs border-b-2 border-landing-primary pb-1" href="/candidate">Dashboard</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all font-bold uppercase tracking-widest text-xs" href="/tools">Ứng tuyển của tôi</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined p-3 text-landing-on-surface-variant hover:bg-landing-surface-container rounded-2xl transition-all">share</button>
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-landing-outline-variant/20 bg-landing-primary/10 flex items-center justify-center font-black text-landing-primary text-sm shadow-sm">
            MA
          </div>
        </div>
      </nav>

      <main 
        ref={reportRef}
        className="pt-40 pb-24 px-8 max-w-7xl mx-auto w-full text-left flex-grow"
      >
        {/* Header Section */}
        <header className="mb-14 text-left animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center gap-3 px-5 py-2 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 shadow-sm border border-emerald-100">
            <span className="material-symbols-outlined text-sm font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            Báo cáo phân tích hoàn tất
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-landing-on-surface font-headline mb-4">Kết quả phỏng vấn AI</h1>
          <p className="text-landing-on-surface-variant text-xl font-medium opacity-80">Dựa trên phân tích 5 trụ cột năng lực cho vị trí <span className="text-landing-primary font-black">Senior Frontend Developer</span>.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left">
          {/* Main Score & Summary */}
          <div className="lg:col-span-8 space-y-10 text-left">
            <section className="bg-white p-12 lg:p-16 rounded-[4rem] shadow-sm border border-landing-outline-variant/10 relative overflow-hidden text-left transition-all hover:shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150">
              <div className="flex flex-col md:flex-row gap-16 items-center">
                <div className="relative w-56 h-56 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90 filter drop-shadow-xl">
                    <circle cx="112" cy="112" r="100" fill="none" stroke="currentColor" className="text-landing-surface-container" strokeWidth="18" />
                    <circle 
                      cx="112" cy="112" r="100" fill="none" stroke="currentColor" className="text-landing-primary" strokeWidth="18" 
                      strokeDasharray="628.32" 
                      strokeDashoffset={628.32 * (1 - result.totalScore / 10)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-headline">
                    <span className="text-6xl font-black text-landing-on-surface tracking-tighter">{result.totalScore}</span>
                    <span className="text-[10px] font-black text-landing-on-surface-variant uppercase tracking-[0.3em] leading-none mt-2">Score/10</span>
                  </div>
                </div>
                <div className="space-y-6">
                  <h2 className="text-3xl font-black font-headline text-landing-on-surface tracking-tight">Đánh giá chuyên gia AI</h2>
                  <p className="text-landing-on-surface-variant text-lg font-medium leading-relaxed italic opacity-90 border-l-4 border-landing-primary/20 pl-6">"{result.summary}"</p>
                  <div className="flex flex-wrap gap-3 pt-4">
                    {['Chuyên nghiệp', 'Tự tin cao', 'Logical Thinking'].map((tag) => (
                      <span key={tag} className="px-5 py-2 bg-landing-primary/5 text-landing-primary rounded-full text-[10px] font-black uppercase tracking-wider border border-landing-primary/10 shadow-sm">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -top-16 -right-16 w-64 h-64 bg-landing-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
            </section>

            {/* Detailed Feedback Table */}
            <section className="bg-white rounded-[3.5rem] shadow-sm border border-landing-outline-variant/10 overflow-hidden text-left animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
              <div className="px-10 py-8 border-b border-landing-outline-variant/5 bg-landing-surface-container/30 flex justify-between items-center text-left">
                <h3 className="text-2xl font-black font-headline text-landing-on-surface tracking-tight">Chi tiết từng câu hỏi</h3>
                <span className="text-xs font-black text-landing-primary uppercase tracking-widest bg-landing-primary/10 px-4 py-1.5 rounded-full">5/5 Hoàn tất</span>
              </div>
              <div className="divide-y divide-landing-outline-variant/5">
                {result.details.map((item: any, idx: number) => (
                  <div key={idx} className="p-10 hover:bg-landing-surface-container/50 transition-all group text-left">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                      <h4 className="text-lg font-black text-landing-on-surface font-headline text-left group-hover:text-landing-primary transition-colors pr-20">{item.question}</h4>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="text-2xl font-black text-landing-primary font-headline tabular-nums">{item.score}</span>
                        <div className="w-24 h-2 bg-landing-surface-container rounded-full overflow-hidden shadow-inner">
                          <div className="h-full bg-landing-primary shadow-sm" style={{ width: `${item.score * 10}%` }}></div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {item.corrected_answer ? (
                        <div className="space-y-3">
                          <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100 text-sm italic text-red-700/70">
                            <span className="font-black uppercase text-[9px] block mb-1">Giọng nói thô (STT):</span>
                            "{item.original_answer || '...'}"
                          </div>
                          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-sm font-medium text-emerald-800">
                            <span className="font-black uppercase text-[9px] block mb-1">AI đã hiểu & sửa thành:</span>
                            "{item.corrected_answer}"
                          </div>
                        </div>
                      ) : (
                        <p className="text-base text-landing-on-surface-variant font-medium leading-relaxed opacity-80 italic">"{item.answer || 'Ứng viên không trả lời'}"</p>
                      )}
                      
                      <div className="mt-4 p-6 bg-landing-primary/5 rounded-3xl border border-landing-primary/10">
                        <span className="font-black uppercase text-[9px] text-landing-primary block mb-2 tracking-widest">Phản hồi từ chuyên gia:</span>
                        <p className="text-sm text-landing-on-surface font-medium leading-relaxed">{item.feedback}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Side: Skills & Actions */}
          <aside className="lg:col-span-4 space-y-10 text-left">
            <section className="bg-white p-10 rounded-[3rem] shadow-sm border border-landing-outline-variant/10 text-left animate-in fade-in slide-in-from-right-8 duration-700 delay-450 transition-all hover:shadow-xl">
              <h3 className="text-xl font-black font-headline text-landing-on-surface mb-8 text-left tracking-tight">Biểu đồ năng lực</h3>
              <div className="space-y-8">
                {result.skills.map((skill: any, idx: number) => (
                  <div key={idx} className="space-y-3 text-left">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-landing-on-surface-variant opacity-60 font-headline">{skill.name}</span>
                      <span className="text-sm font-black text-landing-primary font-headline">{skill.level}%</span>
                    </div>
                    <div className="h-2.5 bg-landing-surface-container rounded-full overflow-hidden shadow-inner border border-landing-outline-variant/5">
                      <div 
                        className="h-full bg-landing-primary rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(0,88,190,0.3)]" 
                        style={{ width: `${skill.level}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-landing-on-surface p-10 rounded-[3.5rem] shadow-3xl text-center relative overflow-hidden group">
              <div className="relative z-10">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-8 transition-transform group-hover:rotate-12 group-hover:scale-110">
                  <span className="material-symbols-outlined text-white text-3xl">verified</span>
                </div>
                <h3 className="text-white font-black font-headline text-2xl mb-4 tracking-tight leading-tight">Chứng chỉ năng lực</h3>
                <p className="text-white/50 text-sm font-medium mb-8 leading-relaxed">Kết quả này phản ánh chân thực kỹ năng của bạn. Hãy chia sẻ lên LinkedIn để thu hút nhà tuyển dụng.</p>
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={handleDownloadPDF}
                    disabled={isExporting}
                    className="w-full py-5 bg-landing-primary text-white rounded-[2rem] font-black font-headline uppercase tracking-widest text-xs shadow-2xl shadow-landing-primary/20 hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-xl">
                      {isExporting ? 'sync' : 'download'}
                    </span>
                    {isExporting ? 'Đang tạo PDF...' : 'Tải báo cáo PDF'}
                  </button>
                  <button className="w-full py-5 bg-white/5 text-white rounded-[2rem] font-black font-headline uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-white/10 transition-all border border-white/10">
                    <span className="material-symbols-outlined text-xl">share</span>
                    Chia sẻ LinkedIn
                  </button>
                </div>
              </div>
              <div className="absolute top-0 left-0 w-48 h-48 bg-landing-primary/20 rounded-full blur-[80px] group-hover:bg-landing-primary/30 transition-all duration-1000"></div>
            </section>

            <div className="pt-6 text-center">
              <Link href="/candidate/ai-interview/setup" className="inline-flex items-center gap-3 text-landing-primary font-black font-headline uppercase tracking-widest text-[10px] hover:opacity-80 transition-all group">
                Luyện tập phiên mới
                <span className="material-symbols-outlined text-lg group-hover:rotate-180 transition-transform duration-500">replay</span>
              </Link>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full mt-auto bg-landing-surface py-16 px-12 border-t border-landing-outline-variant/10 text-left flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <span className="font-headline font-black text-landing-primary text-2xl tracking-tighter">TalentOS</span>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-landing-on-surface-variant/60 mt-2">© 2024 TalentOS AI Recruitment. <br/>Precision Careers Hub.</p>
        </div>
        <div className="flex gap-12 text-[10px] font-black uppercase tracking-[0.2em] text-landing-on-surface-variant/70">
          <Link href="/" className="hover:text-landing-primary transition-all">Dashboard</Link>
          <Link href="/contact" className="hover:text-landing-primary transition-all">Hỗ trợ kỹ thuật</Link>
          <Link href="#" className="hover:text-landing-primary transition-all">Quyền riêng tư</Link>
        </div>
      </footer>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase, getUser } from '@/lib/supabase';
import { ArrowRight, Clock, Star, PlayCircle } from 'lucide-react';

export default function AIInterviewIntroPage() {
  const [activeSession, setActiveSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkActiveSession() {
      const user = await getUser();
      if (!user) {
          setLoading(false);
          return;
      }
      
      const res = await fetch(`/api/ai-interview/progress?userId=${user.id}`);
      const data = await res.json();
      if (data.session) {
          setActiveSession(data.session);
      }
      setLoading(false);
    }
    checkActiveSession();
  }, []);

  const handleResume = () => {
    // Store in localStorage for the session component to pick up
    localStorage.setItem('ai_interview_session', JSON.stringify({
        sessionId: activeSession.id,
        questions: activeSession.questions.map((q: any) => q.question_text),
        currentIndex: activeSession.current_question_index,
        answers: activeSession.responses_json || [],
        config: {
            position: activeSession.position,
            language: activeSession.language,
            level: activeSession.difficulty_level,
            gender: activeSession.interviewer_gender,
            questionCount: activeSession.question_count
        }
    }));
  };

  return (
    <div className="bg-landing-surface font-body text-landing-on-surface antialiased min-h-screen text-left">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-landing-outline-variant/10 shadow-sm flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="flex items-center gap-10">
          <Link href="/" className="text-2xl font-black text-landing-primary font-headline tracking-tighter">TalentOS</Link>
          <div className="hidden md:flex gap-8 items-center">
            <Link className="text-landing-on-surface/70 hover:text-landing-primary transition-all font-bold uppercase tracking-widest text-xs" href="/">Dashboard</Link>
            <Link className="text-landing-primary font-black uppercase tracking-widest text-xs border-b-2 border-landing-primary pb-1" href="/candidate">AI Recruiting</Link>
            <Link className="text-landing-on-surface/70 hover:text-landing-primary transition-all font-bold uppercase tracking-widest text-xs" href="/tools">Hub Công cụ</Link>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-landing-on-surface-variant font-bold hover:text-landing-primary transition-colors text-sm uppercase tracking-widest">Đăng nhập</Link>
          <Link href="/register" className="bg-landing-primary text-landing-on-primary px-8 py-3 rounded-full font-black active:scale-95 duration-200 shadow-xl shadow-landing-primary/20 text-sm uppercase tracking-widest">Bắt đầu ngay</Link>
        </div>
      </nav>

      <main className="pt-40 pb-24 px-8 max-w-7xl mx-auto text-left">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-32">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 px-5 py-2 bg-landing-primary/10 text-landing-primary rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-sm">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              AI Interview Coach Pro
            </div>
            <h1 className="text-6xl lg:text-7xl font-black tracking-tighter text-landing-on-surface font-headline mb-8 leading-[1.05]">
              Chinh phục <br/><span className="text-landing-primary">mọi buổi phỏng vấn</span>
            </h1>
            <p className="text-xl text-landing-on-surface-variant mb-12 max-w-xl leading-relaxed font-medium opacity-90">
              Mô phỏng trải nghiệm phỏng vấn thực tế với công nghệ AI tiên tiến từ Gemini. Nhận phản hồi tức thì về kỹ năng trả lời, thần thái và kiến thức chuyên môn chuẩn STAR.
            </p>

            {activeSession && (
                <div className="mb-12 p-10 bg-gradient-to-br from-landing-primary/10 to-landing-primary/5 rounded-[3rem] border border-landing-primary/20 shadow-2xl animate-in zoom-in-95 duration-500 hover:shadow-landing-primary/10 transition-shadow">
                    <div className="flex items-start justify-between gap-6 mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-landing-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-landing-primary/20">
                                <PlayCircle className="w-8 h-8 fill-white/20" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                    <h4 className="text-landing-primary font-black uppercase tracking-[0.2em] text-[10px]">Session dở dang đã lưu</h4>
                                </div>
                                <h3 className="text-2xl font-black font-headline text-landing-on-surface leading-tight">
                                    {activeSession.position}
                                </h3>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-landing-on-surface-variant/40 mb-1">Tiến trình</p>
                            <p className="text-xl font-black text-landing-on-surface tabular-nums">
                                {activeSession.current_question_index + 1}<span className="text-xs opacity-30 mx-1">/</span>{activeSession.question_count}
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link 
                            href={`/candidate/ai-interview/session/${activeSession.id}`}
                            onClick={handleResume}
                            className="flex-1 bg-landing-primary text-landing-on-primary py-5 rounded-2xl font-black text-center hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-landing-primary/20"
                        >
                            Tiếp tục phỏng vấn ngay <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link 
                            href="/candidate/ai-interview/setup"
                            className="bg-white text-landing-on-surface-variant border border-landing-outline-variant/20 px-8 py-5 rounded-2xl font-black text-center hover:bg-landing-surface-container transition-all"
                        >
                            Bắt đầu buổi mới
                        </Link>
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-6">
              <Link href="/candidate/ai-interview/setup" className="bg-landing-primary text-landing-on-primary px-10 py-6 rounded-[2rem] font-black text-xl text-center hover:opacity-95 transition-all shadow-2xl shadow-landing-primary/30 active:scale-95 transform hover:-translate-y-1">
                Thử phỏng vấn ngay
              </Link>
              <Link href="#features" className="bg-white text-landing-on-surface border border-landing-outline-variant/20 px-10 py-6 rounded-[2rem] font-black text-xl text-center hover:bg-landing-surface-container transition-all active:scale-95">
                Tìm hiểu thêm
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-6 p-4 rounded-3xl bg-landing-surface-container/30 border border-landing-outline-variant/10 w-fit">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full border-2 border-white bg-landing-outline-variant overflow-hidden shadow-sm">
                    <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <p className="text-sm text-landing-on-surface-variant font-bold">
                <span className="text-landing-primary font-black">+5,000</span> ứng viên đã nâng tầm sự nghiệp
              </p>
            </div>
          </div>
          <div className="relative group">
            <div className="relative z-10 bg-white rounded-[3.5rem] p-10 shadow-[0_48px_80px_-16px_rgba(0,88,190,0.12)] border border-landing-outline-variant/10 overflow-hidden text-left">
              <div className="aspect-[4/3] rounded-[2.5rem] bg-landing-surface-container overflow-hidden relative mb-8">
                <img 
                  src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=1000" 
                  alt="AI Interview" 
                  className="w-full h-full object-cover grayscale-[20%] group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-landing-on-surface/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/20 shadow-2xl">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                    <p className="text-white text-sm font-black uppercase tracking-widest">AI LIVE COACHING...</p>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <h3 className="text-2xl font-black font-headline text-landing-on-surface">Câu hỏi hiện tại:</h3>
                <p className="text-landing-on-surface-variant italic text-lg leading-relaxed font-medium">"Hãy mô tả một tình huống khó khăn nhất bạn từng gặp trong dự án và cách bạn đã vượt qua nó?"</p>
                <div className="flex gap-3">
                  <span className="px-4 py-2 bg-landing-primary/5 text-landing-primary rounded-full text-xs font-black uppercase tracking-wider border border-landing-primary/10">Kỹ năng STAR</span>
                  <span className="px-4 py-2 bg-landing-primary/5 text-landing-primary rounded-full text-xs font-black uppercase tracking-wider border border-landing-primary/10">Conflict Resolution</span>
                </div>
              </div>
            </div>
            {/* Decorative background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-landing-primary/5 rounded-full blur-[120px] -z-10 group-hover:bg-landing-primary/10 transition-colors duration-1000"></div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="py-24 border-t border-landing-outline-variant/10">
          <div className="text-center max-w-3xl mx-auto mb-20 text-left">
            <h2 className="text-4xl lg:text-5xl font-black font-headline mb-6 tracking-tight">Quy trình thông minh chuẩn SaaS</h2>
            <p className="text-landing-on-surface-variant text-xl leading-relaxed font-medium opacity-80">Kết hợp giữa trí tuệ nhân tạo Gemini và kinh nghiệm thực chiến từ các chuyên gia tuyển dụng hàng đầu.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="p-10 bg-white rounded-[3rem] border border-landing-outline-variant/10 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-landing-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="w-16 h-16 bg-landing-primary/10 text-landing-primary rounded-[1.25rem] flex items-center justify-center mb-8 group-hover:bg-landing-primary group-hover:text-landing-on-primary transition-all shadow-sm">
                <span className="material-symbols-outlined text-4xl">settings_account_box</span>
              </div>
              <h3 className="text-2xl font-black font-headline mb-4">Cấu hình Cá nhân</h3>
              <p className="text-landing-on-surface-variant text-base leading-relaxed font-medium">Chọn vị trí ứng tuyển, ngôn ngữ (Việt/Anh) và tải lên CV để AI cá nhân hóa bộ câu hỏi mô phỏng sát thực tế nhất.</p>
            </div>
            <div className="p-10 bg-white rounded-[3rem] border border-landing-outline-variant/10 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-landing-tertiary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="w-16 h-16 bg-landing-tertiary/10 text-landing-tertiary rounded-[1.25rem] flex items-center justify-center mb-8 group-hover:bg-landing-tertiary group-hover:text-landing-on-tertiary transition-all shadow-sm">
                <span className="material-symbols-outlined text-4xl">graphic_eq</span>
              </div>
              <h3 className="text-2xl font-black font-headline mb-4">Phản hồi Giọng nói</h3>
              <p className="text-landing-on-surface-variant text-base leading-relaxed font-medium">Trả lời câu hỏi bằng giọng nói, AI sẽ lắng nghe, phân tích tông giọng, độ tự tin và độ sâu của nội dung để chấm điểm.</p>
            </div>
            <div className="p-10 bg-white rounded-[3rem] border border-landing-outline-variant/10 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-landing-primary-container/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="w-16 h-16 bg-landing-primary-container/10 text-landing-primary rounded-[1.25rem] flex items-center justify-center mb-8 group-hover:bg-landing-primary-container group-hover:text-white transition-all shadow-sm">
                <span className="material-symbols-outlined text-4xl">analytics</span>
              </div>
              <h3 className="text-2xl font-black font-headline mb-4">Phân tích chuyên sâu</h3>
              <p className="text-landing-on-surface-variant text-base leading-relaxed font-medium">Nhận báo cáo phân tích điểm mạnh, điểm yếu kèm theo lộ trình cái thiện và các câu trả lời mẫu chuẩn Harvard.</p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-landing-on-surface text-landing-on-primary rounded-[4rem] p-16 lg:p-24 text-center relative overflow-hidden shadow-3xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-landing-primary/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-landing-tertiary/10 rounded-full blur-[100px] -ml-48 -mb-48"></div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 className="text-4xl lg:text-6xl font-black font-headline mb-8 tracking-tighter">Bạn đã sẵn sàng để tỏa sáng?</h2>
            <p className="text-landing-outline-variant text-xl lg:text-2xl mb-12 font-medium opacity-90 max-w-2xl mx-auto">Bắt đầu buổi phỏng vấn giả định ngay bây giờ và nhận kết quả đánh giá chi tiết chỉ sau 3 phút.</p>
            <Link href="/candidate/ai-interview/setup" className="inline-flex items-center gap-4 bg-landing-primary text-landing-on-primary px-12 py-6 rounded-[2rem] font-black text-2xl hover:opacity-95 transition-all transform hover:-translate-y-2 shadow-2xl shadow-landing-primary/40 active:scale-95">
              Bắt đầu phỏng vấn
              <span className="material-symbols-outlined text-3xl">rocket_launch</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-landing-surface border-t border-landing-outline-variant/10">
        <div className="max-w-7xl mx-auto px-12 py-16 flex flex-col md:flex-row justify-between items-center gap-8 text-left">
          <div className="space-y-4">
            <span className="font-headline font-black text-landing-primary text-2xl tracking-tighter">TalentOS</span>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-landing-on-surface-variant/60 leading-relaxed max-w-xs">© 2024 TalentOS AI Recruitment. <br/>Made with Passion for Career Hub.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-12 text-[10px] font-black uppercase tracking-[0.2em] text-landing-on-surface-variant/70">
            <Link className="hover:text-landing-primary transition-all" href="/privacy">Bảo mật</Link>
            <Link className="hover:text-landing-primary transition-all" href="/terms">Điều khoản</Link>
            <Link className="hover:text-landing-primary transition-all" href="/contact">Hỗ trợ</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

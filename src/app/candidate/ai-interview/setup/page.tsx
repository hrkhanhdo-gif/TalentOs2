'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getMainCvAction } from '@/app/actions/candidate';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import { Star } from 'lucide-react';

export default function AIInterviewSetupPage() {
  const router = useRouter();
  const [position, setPosition] = useState('');
  const [language, setLanguage] = useState('vi');
  const [level, setLevel] = useState('Medium');
  const [gender, setGender] = useState('Female');
  const [questionCount, setQuestionCount] = useState('10');
  const [jdText, setJdText] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [mainCv, setMainCv] = useState<any>(null);

  useEffect(() => {
    async function init() {
      const res = await getMainCvAction();
      if (res.success && res.data) {
        setMainCv(res.data);
        // Tự động tải file nếu là uploaded
        if (res.data.cv_type === 'uploaded' && res.data.file_url) {
          try {
            const response = await fetch(res.data.file_url);
            const blob = await response.blob();
            const mainFile = new File([blob], res.data.title || "cv_chinh.pdf", { type: blob.type });
            setFile(mainFile);
          } catch (err) {
            console.error("Lỗi khi tải CV chính tự động:", err);
          }
        }
      }
    }
    init();
  }, []);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!position || (!file && !jdText)) {
      setError('Vui lòng nhập vị trí và tải lên CV hoặc dán JD.');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      formData.append('position', position);
      formData.append('language', language);
      formData.append('level', level);
      formData.append('gender', gender);
      formData.append('questionCount', questionCount);
      formData.append('jdText', jdText);

      const response = await fetch('/api/ai-interview/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Không thể tạo câu hỏi phỏng vấn.');
      }

      // Store in localStorage for the session
      localStorage.setItem('ai_interview_session', JSON.stringify({
        sessionId: data.session_id,
        questions: data.questions,
        config: { position, language, level, gender, questionCount }
      }));

      router.push('/candidate/ai-interview/check');
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-landing-surface font-body text-landing-on-surface antialiased min-h-screen text-left flex flex-col">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-landing-outline-variant/10 shadow-sm flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="flex items-center gap-10">
          <Link href="/" className="text-2xl font-black text-landing-primary font-headline tracking-tighter transition-opacity hover:opacity-80">TalentOS</Link>
          <div className="hidden md:flex gap-8 items-center">
            <Link className="text-landing-on-surface/70 hover:text-landing-primary transition-all font-bold uppercase tracking-widest text-xs" href="/dashboard/candidate">Dashboard</Link>
            <Link className="text-landing-primary font-black uppercase tracking-widest text-xs border-b-2 border-landing-primary pb-1" href="/candidate">AI Recruiting</Link>
            <Link className="text-landing-on-surface/70 hover:text-landing-primary transition-all font-bold uppercase tracking-widest text-xs" href="/tools">Hub Công cụ</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined p-3 text-landing-on-surface-variant hover:bg-landing-surface-container rounded-2xl transition-all">help_outline</button>
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-landing-outline-variant/20 bg-landing-primary/10 flex items-center justify-center font-black text-landing-primary text-sm shadow-sm">
            T
          </div>
        </div>
      </nav>

      <main className="pt-40 pb-24 px-8 max-w-3xl mx-auto w-full flex-grow text-left">
        <header className="mb-12 text-left animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Link href="/candidate/ai-interview" className="inline-flex items-center gap-2 text-landing-primary font-black mb-6 group transition-all">
            <span className="material-symbols-outlined text-sm font-bold group-hover:-translate-x-1 transition-transform">arrow_back</span>
            <span className="text-xs uppercase tracking-[0.2em]">Quay lại</span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-landing-on-surface font-headline mb-4">Thiết lập buổi phỏng vấn</h1>
          <p className="text-landing-on-surface-variant text-lg font-medium opacity-80">Cung cấp các thông tin cần thiết để AI TalentOS chuẩn bị kịch bản phỏng vấn chuyên nghiệp dành riêng cho bạn.</p>
        </header>

        {error && (
          <div className="mb-8 p-6 bg-red-50 border border-red-100 rounded-3xl text-red-600 font-bold flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
            <span className="material-symbols-outlined">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10 text-left animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150">
          {/* Position Selection */}
          <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left transition-all hover:shadow-xl hover:border-landing-primary/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-landing-primary/10 rounded-2xl flex items-center justify-center text-landing-primary shadow-inner shadow-landing-primary/5">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>work</span>
              </div>
              <div>
                <h2 className="text-xl font-black font-headline text-landing-on-surface">1. Vị trí phỏng vấn</h2>
                <p className="text-xs text-landing-on-surface-variant font-bold uppercase tracking-widest mt-0.5 opacity-60">AI sẽ cá nhân hóa câu hỏi theo JD này</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="relative group">
                <input 
                  type="text" 
                  placeholder="Ví dụ: Frontend Lead, Senior Product Manager,..." 
                  className="w-full rounded-2xl border-none ring-1 ring-landing-outline-variant/20 bg-landing-surface-container focus:ring-2 focus:ring-landing-primary focus:bg-white transition-all p-5 text-landing-on-surface outline-none font-medium text-lg placeholder:text-landing-on-surface-variant/30"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-3">
                {['Frontend Developer', 'UI/UX Designer', 'Product Manager', 'Business Analyst'].map((p) => (
                  <button 
                    key={p}
                    type="button"
                    onClick={() => setPosition(p)}
                    className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest border transition-all active:scale-95 ${position === p ? 'bg-landing-primary text-landing-on-primary border-landing-primary shadow-lg shadow-landing-primary/20' : 'bg-white text-landing-on-surface-variant border-landing-outline-variant/20 hover:border-landing-primary hover:text-landing-primary hover:bg-landing-primary/5'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* JD Input */}
          <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left transition-all hover:shadow-xl hover:border-landing-primary/20">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-landing-tertiary-container/20 text-landing-on-tertiary-fixed rounded-2xl flex items-center justify-center shadow-inner shadow-landing-tertiary/5">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
              </div>
              <div>
                <h2 className="text-xl font-black font-headline text-landing-on-surface">2. Mô tả công việc (JD) - Tùy chọn</h2>
                <p className="text-xs text-landing-on-surface-variant font-bold uppercase tracking-widest mt-0.5 opacity-60">Dán mô tả để AI sinh câu hỏi sát thực tế 100%</p>
              </div>
            </div>
            <textarea 
              placeholder="Dán mô tả công việc (JD) tại đây..." 
              className="w-full h-32 rounded-2xl border-none ring-1 ring-landing-outline-variant/20 bg-landing-surface-container focus:ring-2 focus:ring-landing-primary focus:bg-white transition-all p-5 text-landing-on-surface outline-none font-medium text-base placeholder:text-landing-on-surface-variant/30 resize-none"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
          </section>

          {/* Difficulty Level & Interviewer Gender */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-left">
            <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left flex flex-col transition-all hover:shadow-xl hover:border-landing-primary/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner shadow-blue-500/5">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
                </div>
                <div>
                  <h2 className="text-xl font-black font-headline text-landing-on-surface">3. Cấp độ phỏng vấn</h2>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                {[
                  { id: 'Easy', label: 'Dễ (TA)', desc: 'Tập trung văn hóa & kỹ năng cơ bản' },
                  { id: 'Medium', label: 'Trung bình (HR Manager)', desc: 'Kỹ năng chuyên môn & tư duy' },
                  { id: 'Hard', label: 'Khó (CHRO)', desc: 'Chiến lược, giải quyết vấn đề phức tạp' }
                ].map((l) => (
                  <button 
                    key={l.id}
                    type="button"
                    onClick={() => setLevel(l.id)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${level === l.id ? 'border-landing-primary bg-landing-primary/5' : 'border-landing-outline-variant/10 bg-landing-surface-container'}`}
                  >
                    <p className={`font-black uppercase tracking-widest text-[10px] ${level === l.id ? 'text-landing-primary' : 'text-landing-on-surface-variant opacity-60'}`}>{l.label}</p>
                    <p className="text-xs font-medium text-landing-on-surface-variant mt-0.5">{l.desc}</p>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left flex flex-col transition-all hover:shadow-xl hover:border-landing-primary/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-inner shadow-purple-500/5">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                </div>
                <div>
                  <h2 className="text-xl font-black font-headline text-landing-on-surface">4. Người phỏng vấn</h2>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 flex-grow">
                <button 
                  type="button"
                  onClick={() => setGender('Male')}
                  className={`p-6 rounded-3xl border-2 font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-3 transition-all active:scale-95 ${gender === 'Male' ? 'border-landing-primary bg-landing-primary/5 text-landing-primary' : 'border-landing-outline-variant/10 bg-landing-surface-container text-landing-on-surface-variant opacity-60 hover:opacity-100 hover:border-landing-primary/30'}`}
                >
                  <span className="text-3xl filter drop-shadow-sm">👨‍💼</span>
                  Nam
                </button>
                <button 
                  type="button"
                  onClick={() => setGender('Female')}
                  className={`p-6 rounded-3xl border-2 font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-3 transition-all active:scale-95 ${gender === 'Female' ? 'border-landing-primary bg-landing-primary/5 text-landing-primary' : 'border-landing-outline-variant/10 bg-landing-surface-container text-landing-on-surface-variant opacity-60 hover:opacity-100 hover:border-landing-primary/30'}`}
                >
                  <span className="text-3xl filter drop-shadow-sm">👩‍💼</span>
                  Nữ
                </button>
              </div>
            </section>
          </div>

          {/* Language & Count */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-left">
            <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left flex flex-col transition-all hover:shadow-xl hover:border-landing-primary/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-landing-tertiary-container/30 text-landing-on-tertiary-fixed rounded-2xl flex items-center justify-center shadow-inner shadow-landing-tertiary/5">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>translate</span>
                </div>
                <div>
                  <h2 className="text-xl font-black font-headline text-landing-on-surface">5. Ngôn ngữ</h2>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-left flex-grow">
                <button 
                  type="button"
                  onClick={() => setLanguage('vi')}
                  className={`p-6 rounded-3xl border-2 font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-3 transition-all active:scale-95 ${language === 'vi' ? 'border-landing-primary bg-landing-primary/5 text-landing-primary' : 'border-landing-outline-variant/10 bg-landing-surface-container text-landing-on-surface-variant opacity-60 hover:opacity-100 hover:border-landing-primary/30'}`}
                >
                  <span className="text-4xl filter drop-shadow-sm">🇻🇳</span>
                  Tiếng Việt
                </button>
                <button 
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`p-6 rounded-3xl border-2 font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-3 transition-all active:scale-95 ${language === 'en' ? 'border-landing-primary bg-landing-primary/5 text-landing-primary' : 'border-landing-outline-variant/10 bg-landing-surface-container text-landing-on-surface-variant opacity-60 hover:opacity-100 hover:border-landing-primary/30'}`}
                >
                  <span className="text-4xl filter drop-shadow-sm">🇺🇸</span>
                  Tiếng Anh
                </button>
              </div>
            </section>

            <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-landing-outline-variant/10 text-left flex flex-col transition-all hover:shadow-xl hover:border-landing-primary/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-landing-primary/5 text-landing-primary rounded-2xl flex items-center justify-center shadow-inner shadow-landing-primary/5">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>list_alt</span>
                </div>
                <div>
                  <h2 className="text-xl font-black font-headline text-landing-on-surface">6. Số lượng câu hỏi</h2>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-left flex-grow">
                {['7', '10', '15'].map((c) => (
                  <button 
                    key={c}
                    type="button"
                    onClick={() => setQuestionCount(c)}
                    className={`py-6 rounded-3xl border-2 font-black uppercase tracking-widest text-lg flex items-center justify-center transition-all active:scale-95 ${questionCount === c ? 'border-landing-primary bg-landing-primary/5 text-landing-primary shadow-md shadow-landing-primary/5' : 'border-landing-outline-variant/10 bg-landing-surface-container text-landing-on-surface-variant opacity-60 hover:opacity-100 hover:border-landing-primary/30'}`}
                  >
                    {c}<span className="text-[10px] ml-0.5">câu</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* CV Upload */}
          <section className="bg-white p-10 rounded-[4rem] shadow-sm border border-landing-outline-variant/10 text-left transition-all hover:shadow-xl hover:border-landing-primary/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-landing-primary/5 text-landing-primary rounded-2xl flex items-center justify-center shadow-inner">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>contact_page</span>
              </div>
              <div>
                <h2 className="text-xl font-black font-headline text-landing-on-surface text-left">7. CV năng lực sử dụng</h2>
                <p className="text-xs text-landing-on-surface-variant font-bold uppercase tracking-widest mt-0.5 opacity-60">Sử dụng CV để AI tối ưu câu hỏi phỏng vấn</p>
              </div>
            </div>

            {mainCv && !file && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between text-left animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                    <Star className="w-5 h-5 fill-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Đang sử dụng CV chính</p>
                    <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{mainCv.title}</p>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => document.getElementById('cv-upload')?.click()}
                  className="text-blue-600 text-[10px] font-black uppercase underline hover:text-blue-700"
                >
                  Thay đổi CV
                </button>
              </div>
            )}

            <div 
              className="border-[3px] border-dashed border-landing-outline-variant/20 rounded-[3rem] p-12 flex flex-col items-center justify-center bg-landing-surface-container hover:bg-landing-primary/5 hover:border-landing-primary/30 transition-all cursor-pointer group shadow-inner"
              onClick={() => document.getElementById('cv-upload')?.click()}
            >
              <input 
                id="cv-upload" 
                type="file" 
                className="hidden" 
                accept=".pdf,.doc,.docx" 
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-landing-on-surface-variant/30 group-hover:text-landing-primary mb-6 transition-all shadow-sm group-hover:shadow-xl transform group-hover:-translate-y-2 group-hover:rotate-6">
                <span className="material-symbols-outlined text-5xl">cloud_upload</span>
              </div>
              {file ? (
                <div className="text-center animate-in zoom-in-95">
                  <p className="text-xl font-black text-landing-on-surface tracking-tight mb-1">{file.name}</p>
                  <p className="text-xs text-landing-primary font-black uppercase tracking-[0.2em] bg-landing-primary/10 px-3 py-1 rounded-full">{(file.size / 1024 / 1024).toFixed(2)} MB • Sẵn sàng</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xl font-black text-landing-on-surface tracking-tight">Kéo thả CV của bạn vào đây</p>
                  <p className="text-sm text-landing-on-surface-variant mt-2 font-medium opacity-60">Ưu tiên định dạng PDF, DOCX (Tối đa 5MB)</p>
                </div>
              )}
            </div>
            <div className="mt-8 p-6 bg-landing-primary/5 rounded-[2.5rem] border border-landing-primary/10 flex items-start gap-4 text-left shadow-sm">
              <div className="w-10 h-10 rounded-full bg-landing-primary/10 flex items-center justify-center text-landing-primary flex-shrink-0">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              </div>
              <p className="text-xs text-landing-on-surface font-medium leading-relaxed opacity-80">
                <span className="font-black text-landing-primary uppercase tracking-wider block mb-1">AI Insights:</span>
                Tải lên CV giúp TalentOS AI phân tích sâu hơn về kinh nghiệm thực chiến của bạn, từ đó đưa ra các câu hỏi phỏng vấn chuẩn xác và gợi ý câu trả lời tối ưu 95%.
              </p>
            </div>
          </section>

          <button 
            type="submit"
            disabled={isGenerating}
            className={`w-full py-6 bg-landing-primary text-landing-on-primary rounded-[2.5rem] font-black font-headline text-2xl shadow-2xl shadow-landing-primary/30 hover:opacity-95 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4 ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? (
              <>
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                Đang chuẩn bị câu hỏi...
              </>
            ) : (
              <>
                Tiếp tục cài đặt kỹ thuật
                <span className="material-symbols-outlined text-3xl">keyboard_double_arrow_right</span>
              </>
            )}
          </button>
        </form>
      </main>

      {/* Footer */}
      <footer className="w-full mt-auto bg-landing-surface py-16 px-12 border-t border-landing-outline-variant/10 text-left flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <span className="font-headline font-black text-landing-primary text-2xl tracking-tighter">TalentOS</span>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-landing-on-surface-variant/60 mt-2">© 2024 TalentOS AI Recruitment. <br/>Precision Careers Hub.</p>
        </div>
        <div className="flex gap-12 text-[10px] font-black uppercase tracking-[0.2em] text-landing-on-surface-variant/70">
          <Link href="#" className="hover:text-landing-primary transition-all">Hướng dẫn sử dụng</Link>
          <Link href="#" className="hover:text-landing-primary transition-all">Quyền riêng tư</Link>
          <Link href="/contact" className="hover:text-landing-primary transition-all">Gửi phản hồi</Link>
        </div>
      </footer>
    </div>
  );
}

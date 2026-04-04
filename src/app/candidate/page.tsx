'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function CandidatePage() {
  return (
    <div className="bg-landing-surface font-body text-landing-on-surface antialiased overflow-x-hidden min-h-screen">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-landing-surface/80 backdrop-blur-xl shadow-sm shadow-landing-primary/5">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-5">
          <Link href="/" className="text-2xl font-black text-landing-primary tracking-tighter font-headline">TalentOS</Link>
          <div className="hidden md:flex items-center gap-8 font-headline font-semibold tracking-tight">
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/">Trang chủ</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/business">Doanh nghiệp</Link>
            <Link className="text-landing-primary border-b-2 border-landing-primary pb-1" href="/candidate">Ứng viên</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/candidate/cv-matching">JD Matching</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/tools">Công cụ</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/blog">Blog</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="px-5 py-2 text-landing-on-surface-variant font-semibold hover:bg-landing-primary/5 rounded-lg transition-all active:scale-95 text-center duration-150">Đăng nhập</Link>
            <Link href="/register" className="bg-landing-primary text-landing-on-primary px-6 py-2.5 rounded-full font-bold shadow-lg shadow-landing-primary/20 hover:opacity-90 active:scale-95 transition-all duration-150 text-center">Bắt đầu ngay</Link>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-8 py-20 lg:py-32 text-center relative">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-48 h-48 bg-landing-primary/10 rounded-full blur-[80px] -z-10"></div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-landing-primary-fixed text-landing-on-primary-fixed-variant text-sm font-bold mb-8 shadow-sm animate-fade-in">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            AI-Powered Career Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-headline font-extrabold tracking-tighter text-landing-on-surface mb-8 leading-tight">
            Bứt phá sự nghiệp với <br/><span className="bg-clip-text text-transparent bg-gradient-to-r from-landing-primary to-landing-primary-container">sức mạnh từ AI</span>
          </h1>
          <p className="text-xl text-landing-on-surface-variant max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
            TalentOS cung cấp bộ công cụ thông minh giúp bạn tối ưu hồ sơ, luyện tập phỏng vấn và tìm kiếm công việc mơ ước nhanh gấp 3 lần.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6 font-bold">
            <Link href="/tools" className="px-10 py-5 bg-landing-primary text-landing-on-primary rounded-full font-bold text-lg shadow-2xl shadow-landing-primary/30 hover:-translate-y-1 transition-all transform active:scale-95">Sử dụng công cụ miễn phí</Link>
            <Link href="/register" className="px-10 py-5 bg-white text-landing-primary border-2 border-landing-primary/10 rounded-full font-bold text-lg hover:bg-landing-surface-container transition-all transform active:scale-95 shadow-sm">Tạo tài khoản ngay</Link>
          </div>
        </section>

        {/* Bento Grid: CV Tools */}
        <section className="max-w-7xl mx-auto px-8 mb-32">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-8 bg-landing-surface-container-low rounded-[2.5rem] p-10 relative overflow-hidden group border border-landing-outline-variant/10 shadow-sm text-left">
              <div className="absolute top-0 right-0 w-64 h-64 bg-landing-primary/5 rounded-full blur-[60px] -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-landing-primary/10 flex items-center justify-center text-landing-primary mb-6">
                  <span className="material-symbols-outlined text-4xl">description</span>
                </div>
                <h3 className="text-3xl font-headline font-bold mb-4 text-landing-on-surface">Tạo CV chuyên nghiệp</h3>
                <p className="text-landing-on-surface-variant text-lg max-w-md mb-8">Hàng chục mẫu CV chuẩn ATS được thiết kế bởi các chuyên gia tuyển dụng hàng đầu hiện nay.</p>
                <ul className="space-y-4 mb-10 font-medium">
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-landing-primary bg-landing-primary/5 p-1 rounded-full text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span> Tự động định dạng layout hiện đại</li>
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-landing-primary bg-landing-primary/5 p-1 rounded-full text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span> Đề xuất từ vựng chuyên ngành thông minh</li>
                </ul>
                <Link href="/tools/cv" className="px-8 py-4 bg-landing-primary/10 text-landing-primary font-bold rounded-2xl hover:bg-landing-primary hover:text-white transition-all transform active:scale-95 inline-block text-center shadow-sm">Bắt đầu tạo CV</Link>
              </div>
              <div className="absolute -right-20 -bottom-10 w-96 opacity-10 group-hover:opacity-20 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                <img alt="Modern professional resume templates layout" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCDkYupQz9eKbWZc56Q_2Qxt0TS3ZWDBm4BsNm1PsQpvof-RQ5osuBm9EmyjctW6sWYYUqKuvYgPq-MwLo5fXE6eDBTaNzv9XVv5vK6rdx6mn6dP-mDXwLxmZde8E_uGeYMxwTCkyqA8OnRq7cgQwUyCTT3nQ7VoTf9MNwmvOtrgo7anKqVWFWw_fttYsGwnRVkoVe5snpyI8fsUN_3j6-3QWynUhtT5F8vTpibZnZclOwocCotFDuF__ejSMsMp6yuZbUTTxOYJMK_"/>
              </div>
            </div>

            <div className="md:col-span-4 bg-landing-primary text-landing-on-primary rounded-[2.5rem] p-10 flex flex-col justify-between shadow-2xl shadow-landing-primary/20 text-left relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <div className="relative z-10">
                <span className="material-symbols-outlined text-5xl mb-6 block transform transition-transform group-hover:rotate-12">auto_fix_high</span>
                <h3 className="text-2xl font-headline font-bold mb-4">Tối ưu CV bằng AI</h3>
                <p className="text-landing-primary-fixed opacity-90 leading-relaxed font-medium">Phân tích CV và đưa ra gợi ý chỉnh sửa để tăng tỷ lệ phản hồi từ nhà tuyển dụng lên 200%.</p>
              </div>
              <div className="mt-10 p-6 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/20 shadow-lg relative z-10">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-bold opacity-80 uppercase tracking-widest">CV Score</span>
                  <span className="text-lg font-black tracking-tighter">85/100</span>
                </div>
                <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden">
                  <div className="bg-white h-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(255,255,255,0.5)]" style={{ width: "85%" }}></div>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 bg-landing-surface-container-high rounded-[2.5rem] p-10 border border-landing-outline-variant/10 text-left shadow-sm hover:shadow-xl transition-all duration-300">
              <span className="material-symbols-outlined text-landing-tertiary text-4xl mb-6">picture_as_pdf</span>
              <h3 className="text-2xl font-headline font-bold mb-3 text-landing-on-surface">Xuất bản PDF</h3>
              <p className="text-landing-on-surface-variant leading-relaxed font-medium">Xuất CV định dạng PDF chất lượng cao, tương thích hoàn toàn với mọi hệ thống ATS toàn cầu.</p>
            </div>

            <div className="md:col-span-8 bg-landing-surface-container-high rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-10 overflow-hidden border border-landing-outline-variant/10 text-left shadow-sm hover:shadow-xl transition-all duration-300 relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-landing-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="flex-1 relative z-10">
                <span className="material-symbols-outlined text-landing-primary text-4xl mb-6">psychology</span>
                <h3 className="text-3xl font-headline font-bold mb-3 text-landing-on-surface">Assessments</h3>
                <p className="text-landing-on-surface-variant text-lg mb-8 font-medium">Khám phá bản thân qua các bài kiểm tra năng lực, DISC, MBTI được chuẩn hóa quốc tế.</p>
                <div className="flex flex-wrap gap-4 font-bold">
                  <span className="px-5 py-2 bg-white rounded-full text-xs shadow-sm border border-slate-100">DISC Test</span>
                  <span className="px-5 py-2 bg-white rounded-full text-xs shadow-sm border border-slate-100">MBTI</span>
                  <span className="px-5 py-2 bg-white rounded-full text-xs shadow-sm border border-slate-100">Logic Reasoning</span>
                </div>
              </div>
              <div className="relative w-full md:w-64 h-48 flex items-center justify-center z-10 transform transition-transform group-hover:scale-110 duration-500">
                <div className="absolute inset-0 bg-landing-primary/10 rounded-full blur-[60px]"></div>
                <div className="flex gap-3 items-end">
                  <div className="w-14 bg-landing-primary rounded-t-2xl shadow-lg transition-all duration-700 h-24 group-hover:h-32"></div>
                  <div className="w-14 bg-landing-primary/60 rounded-t-2xl shadow-lg transition-all duration-700 h-32 group-hover:h-40"></div>
                  <div className="w-14 bg-landing-primary/30 rounded-t-2xl shadow-lg transition-all duration-700 h-20 group-hover:h-28"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* JD Matching Section */}
        <section className="bg-landing-surface-container-low/50 py-32 mb-32 relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-landing-primary/5 rounded-full blur-[120px] -ml-96 -mb-96"></div>
          <div className="max-w-7xl mx-auto px-8 relative z-10">
            <div className="text-center mb-20 space-y-4">
              <h2 className="text-4xl lg:text-5xl font-headline font-extrabold text-landing-on-surface">CV vs JD Matching</h2>
              <p className="text-xl text-landing-on-surface-variant font-medium">Bạn có thực sự phù hợp với vị trí này? Hãy để AI phân tích chiều sâu năng lực.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start text-left">
              <div className="space-y-8">
                <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-landing-primary/5 border border-landing-outline-variant/10 text-center">
                  <label className="block text-sm font-bold mb-6 uppercase tracking-[0.2em] text-landing-on-surface-variant">Tải CV của bạn</label>
                  <div className="border-2 border-dashed border-landing-outline-variant/30 rounded-[2rem] p-16 text-center hover:border-landing-primary hover:bg-landing-primary/5 transition-all cursor-pointer group relative overflow-hidden">
                    <div className="relative z-10">
                      <span className="material-symbols-outlined text-5xl text-landing-outline-variant group-hover:text-landing-primary mb-6 transition-transform group-hover:-translate-y-2 duration-300">cloud_upload</span>
                      <p className="text-landing-on-surface-variant text-lg">Kéo thả CV hoặc <span className="text-landing-primary font-bold">chọn file</span></p>
                      <p className="text-xs text-landing-on-surface-variant/60 mt-4 font-medium uppercase tracking-widest">Hỗ trợ PDF, DOCX (Tối đa 5MB)</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-landing-primary/5 border border-landing-outline-variant/10">
                  <label className="block text-sm font-bold mb-6 uppercase tracking-[0.2em] text-landing-on-surface-variant">Mô tả công việc (JD)</label>
                  <textarea className="w-full h-56 border-landing-outline-variant/20 rounded-2xl focus:ring-landing-primary focus:border-landing-primary p-6 bg-landing-surface-container-lowest outline-none text-lg font-medium placeholder:text-landing-on-surface-variant/40" placeholder="Dán mô tả công việc tại đây..."></textarea>
                </div>
                <Link href="/candidate/cv-matching" className="w-full py-5 bg-landing-primary text-landing-on-primary font-bold rounded-2xl shadow-2xl shadow-landing-primary/30 flex items-center justify-center gap-3 hover:-translate-y-1 transition-all active:scale-95 transform text-xl">
                  <span className="material-symbols-outlined">analytics</span>
                  Phân tích độ phù hợp
                </Link>
              </div>

              <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl h-full border-t-[12px] border-landing-primary text-left flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-landing-primary/5 rounded-full blur-[60px] -mr-32 -mt-32"></div>
                <h4 className="text-2xl font-bold mb-10 text-landing-on-surface relative z-10">Kết quả phân tích AI</h4>
                <div className="flex items-center justify-center mb-16 relative z-10">
                  <div className="relative w-56 h-56 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle className="text-landing-surface-container-highest" cx="112" cy="112" fill="transparent" r="100" stroke="currentColor" strokeWidth="16"></circle>
                      <circle className="text-landing-primary transition-all duration-1000 ease-out" cx="112" cy="112" fill="transparent" r="100" stroke="currentColor" strokeDasharray="628.32" strokeDashoffset="125.66" strokeWidth="16" strokeLinecap="round"></circle>
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-6xl font-black text-landing-primary tracking-tighter">80%</span>
                      <span className="text-xs font-bold text-landing-on-surface-variant uppercase tracking-[0.3em] mt-2">Phù hợp</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-8 flex-1 relative z-10">
                  <div className="group">
                    <div className="flex justify-between mb-3 items-center">
                      <span className="font-bold text-landing-on-surface text-lg">Kỹ năng chuyên môn</span>
                      <span className="text-landing-primary font-black">92%</span>
                    </div>
                    <div className="w-full bg-landing-surface-container-highest h-3 rounded-full overflow-hidden">
                      <div className="bg-landing-primary h-full transition-all duration-1000 ease-out group-hover:shadow-[0_0_12px_rgba(0,88,190,0.5)]" style={{ width: "92%" }}></div>
                    </div>
                  </div>
                  <div className="group">
                    <div className="flex justify-between mb-3 items-center">
                      <span className="font-bold text-landing-on-surface text-lg">Kinh nghiệm làm việc</span>
                      <span className="text-landing-primary font-black">65%</span>
                    </div>
                    <div className="w-full bg-landing-surface-container-highest h-3 rounded-full overflow-hidden">
                      <div className="bg-landing-primary h-full transition-all duration-1000 ease-out group-hover:shadow-[0_0_12px_rgba(0,88,190,0.5)]" style={{ width: "65%" }}></div>
                    </div>
                  </div>
                </div>
                <div className="mt-12 p-8 bg-landing-tertiary-container/20 rounded-3xl border-l-[6px] border-landing-tertiary text-left relative z-10">
                  <h5 className="flex items-center gap-3 font-bold text-landing-on-tertiary-container mb-3 text-lg">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>tips_and_updates</span>
                    Đề xuất từ AI
                  </h5>
                  <p className="text-landing-on-surface-variant leading-relaxed font-medium">Bạn cần bổ sung thêm các dự án liên quan đến <strong className="text-landing-on-surface">Cloud Computing</strong> và <strong className="text-landing-on-surface">Kubernetes</strong> để tăng mức độ phù hợp cho vị trí này lên trên 95%.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Interview Section */}
        <section id="ai-interview" className="max-w-7xl mx-auto px-8 mb-32 group">
          <div className="bg-landing-on-surface text-landing-on-primary rounded-[4rem] overflow-hidden shadow-[0_48px_80px_-16px_rgba(0,0,0,0.4)] relative">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-landing-primary/10 rounded-full blur-[140px] -mr-96 -mt-96"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 relative z-10">
              <div className="p-16 md:p-24 flex flex-col justify-center text-left">
                <div className="w-16 h-16 bg-landing-primary rounded-2xl flex items-center justify-center mb-10 shadow-xl shadow-landing-primary/20">
                  <span className="material-symbols-outlined text-3xl">video_chat</span>
                </div>
                <h2 className="text-5xl lg:text-6xl font-headline font-extrabold mb-8 tracking-tighter">AI Interview Coach</h2>
                <p className="text-landing-outline-variant text-xl mb-10 leading-relaxed font-medium opacity-90">Luyện tập phỏng vấn 1-1 với trợ lý AI. Nhận phản hồi chuyên sâu tức thì về kỹ năng giao tiếp, ngôn ngữ cơ thể và nội dung câu trả lời chuẩn STAR.</p>
                <div className="space-y-8 mb-12">
                  <div className="flex items-start gap-6 group/item">
                    <div className="bg-white/5 p-3 rounded-xl group-hover/item:bg-landing-primary/20 transition-colors">
                      <span className="material-symbols-outlined text-landing-primary size-7">graphic_eq</span>
                    </div>
                    <div>
                      <p className="font-bold text-xl mb-1">Phân tích giọng nói</p>
                      <p className="text-landing-outline-variant opacity-80">Đo lường tốc độ, ngữ điệu và độ tự tin trong từng câu trả lời.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6 group/item">
                    <div className="bg-white/5 p-3 rounded-xl group-hover/item:bg-landing-primary/20 transition-colors">
                      <span className="material-symbols-outlined text-landing-primary size-7">visibility</span>
                    </div>
                    <div>
                      <p className="font-bold text-xl mb-1">Phân tích cử chỉ</p>
                      <p className="text-landing-outline-variant opacity-80">Theo dõi giao tiếp bằng mắt (eye contact) và biểu cảm khuôn mặt AI.</p>
                    </div>
                  </div>
                </div>
                <Link href="/candidate/ai-interview" className="bg-landing-primary text-landing-on-primary hover:opacity-90 px-12 py-6 rounded-full font-bold transition-all w-fit text-center block text-xl shadow-2xl shadow-landing-primary/30 transform hover:-translate-y-1 active:scale-95">Bắt đầu phỏng vấn thử</Link>
              </div>
              <div className="relative min-h-[500px] bg-landing-on-surface-variant/10 overflow-hidden">
                <img className="absolute inset-0 w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-1000 opacity-60" alt="Candidate practicing interview with AI on laptop" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQaXYCaQJCG_OW5C9f7UJ5IORluILCn4uzlkHW1-ATtJnQJU89JxXUrnb40ct54KUc2C0xo5CMTss5dDhwPOmz_A8qOgpoCqmzMsddIi0dh-P7Vyzx9JxzLdG-W8MBUz2vuhLJJSBtkf2l2Pcyldr3YQ5TNfgckSoFhh7Lzq5dcfKi0ScnSHgLkH2VL5xuPUh7yfWqlMH75GQQ-aRvLTkEJzVcC5SL5jC-NTXmIH4x1PU802JLVsqAq_3V564HxT_PLKhI4TzCV5rH"/>
                <div className="absolute inset-0 bg-gradient-to-r from-landing-on-surface via-transparent to-transparent"></div>
                
                {/* Floating UI Elements */}
                <div className="absolute top-12 right-12 p-6 bg-white/5 backdrop-blur-2xl rounded-[2rem] border border-white/10 flex items-center gap-5 shadow-2xl animate-float">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.8)]"></div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-landing-outline-variant uppercase tracking-[0.2em]">Live Analysis</p>
                    <p className="text-sm font-bold">Body Language: Positive</p>
                  </div>
                </div>
                <div className="absolute bottom-12 left-12 p-6 bg-landing-primary/10 backdrop-blur-2xl rounded-[2.5rem] border border-landing-primary/30 max-w-[320px] shadow-2xl">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full bg-landing-primary animate-ping"></span>
                    <p className="text-xs font-black text-landing-primary uppercase tracking-[0.2em]">AI Recommendation</p>
                  </div>
                  <p className="text-lg leading-relaxed italic text-white/90 font-medium">"Hãy thử sử dụng phương pháp STAR để cấu trúc câu trả lời của bạn rõ ràng hơn."</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-5xl mx-auto px-8 py-32 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-landing-primary-container/10 rounded-[4rem] -z-10 animate-pulse-slow"></div>
          <h2 className="text-5xl lg:text-7xl font-headline font-extrabold mb-8 tracking-tighter text-landing-on-surface leading-tight">Sẵn sàng để bước tiếp trong sự nghiệp?</h2>
          <p className="text-landing-on-surface-variant text-2xl mb-16 max-w-3xl mx-auto font-medium">Hơn 50,000 ứng viên tiềm năng đã sử dụng TalentOS để bứt phá và tìm thấy công việc mơ ước. Tham gia ngay hôm nay hoàn toàn miễn phí.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-8 font-bold">
            <Link href="/register" className="px-12 py-6 bg-landing-primary text-landing-on-primary font-bold rounded-2xl text-xl shadow-2xl shadow-landing-primary/30 hover:scale-105 transition-transform active:scale-95 text-center">Bắt đầu ngay miễn phí</Link>
            <Link href="/" className="px-12 py-6 bg-white text-landing-on-surface border-2 border-landing-outline-variant/10 font-bold rounded-2xl text-xl hover:bg-landing-surface-container transition-all active:scale-95 text-center shadow-sm">Tìm hiểu thêm</Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-landing-surface w-full border-t border-landing-outline-variant/10 text-left relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-landing-primary/5 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-16 px-12 py-24 w-full max-w-7xl mx-auto text-sm leading-relaxed text-left relative z-10">
          <div className="col-span-2 md:col-span-1 space-y-8">
            <div className="text-3xl font-black text-landing-primary font-headline tracking-tighter">TalentOS</div>
            <p className="text-landing-on-surface-variant text-base leading-relaxed max-w-xs font-medium">Nền tảng tuyển dụng thông minh khởi tạo bởi AI, thay đổi cách bạn chinh phục sự nghiệp.</p>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-landing-surface-container flex items-center justify-center text-landing-primary cursor-pointer hover:bg-landing-primary hover:text-white transition-all shadow-sm">
                <span className="material-symbols-outlined text-xl">share</span>
              </div>
              <div className="w-12 h-12 rounded-full bg-landing-surface-container flex items-center justify-center text-landing-primary cursor-pointer hover:bg-landing-primary hover:text-white transition-all shadow-sm">
                <span className="material-symbols-outlined text-xl">public</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Sản phẩm cho ứng viên</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/tools/cv"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Tạo CV Chuyên nghiệp</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/candidate#ai-interview"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> AI Interview Coach</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/candidate"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Đánh giá năng lực</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/tools"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Tool Tổng hợp</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Tài nguyên</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/blog"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Blog sự nghiệp</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/tools"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Mẫu CV chuẩn ATS</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/candidate"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Hướng dẫn sử dụng</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Công ty</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/about"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Về chúng tôi</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/contact"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Liên hệ chúng tôi</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/terms"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Điều khoản dịch vụ</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-12 py-10 border-t border-landing-outline-variant/10 text-center text-landing-on-surface-variant text-sm font-medium">
          <p>© 2024 TalentOS. Nền tảng tuyển dụng thông minh khởi tạo bởi AI.</p>
        </div>
      </footer>
    </div>
  );
}

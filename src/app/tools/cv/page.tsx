'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function CVBuilderPage() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen flex text-left">
      {/* SideNavBar */}
      <aside className="h-screen w-64 left-0 sticky bg-[#f2f3ff] flex flex-col p-6 space-y-4 font-body text-sm hidden md:flex shrink-0">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#0058be] flex items-center justify-center text-white">
            <span className="material-symbols-outlined">auto_awesome</span>
          </div>
          <div>
            <h1 className="font-headline font-bold text-[#0058be] leading-tight">CV Studio</h1>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">AI-Powered Editor</p>
          </div>
        </div>
        <nav className="flex-1 space-y-2">
          <Link className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white/50 transition-transform hover:translate-x-1 rounded-xl" href="/tools/cv">
            <span className="material-symbols-outlined">description</span>
            <span>Hồ sơ của tôi</span>
          </Link>
          <Link className="flex items-center gap-3 px-4 py-3 bg-white text-[#0058be] rounded-xl shadow-sm transition-transform hover:translate-x-1" href="/tools/cv">
            <span className="material-symbols-outlined">edit_note</span>
            <span className="font-semibold">Trình chỉnh sửa</span>
          </Link>
          <Link className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white/50 transition-transform hover:translate-x-1 rounded-xl" href="/tools/cv">
            <span className="material-symbols-outlined">auto_awesome</span>
            <span>Trợ lý AI</span>
          </Link>
          <Link className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white/50 transition-transform hover:translate-x-1 rounded-xl" href="/tools/cv">
            <span className="material-symbols-outlined">history</span>
            <span>Lịch sử</span>
          </Link>
          <Link className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white/50 transition-transform hover:translate-x-1 rounded-xl" href="/tools/cv">
            <span className="material-symbols-outlined">settings</span>
            <span>Cài đặt</span>
          </Link>
        </nav>
        <div className="mt-auto pt-6 border-t border-slate-200/50">
          <div className="bg-[#0058be]/10 rounded-2xl p-4 mb-4">
            <p className="text-xs font-semibold text-[#0058be] mb-2">Gói Pro</p>
            <p className="text-[11px] text-[#424754] leading-relaxed mb-3">Mở khóa tính năng AI nâng cao & Xuất PDF chất lượng cao.</p>
            <button className="w-full py-2 bg-[#0058be] text-white rounded-lg text-xs font-bold hover:opacity-90 transition-opacity">Nâng cấp ngay</button>
          </div>
          <Link className="flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-white/50 rounded-xl transition-transform hover:translate-x-1" href="/contact">
            <span className="material-symbols-outlined">help</span>
            <span>Trung tâm hỗ trợ</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden text-left">
        {/* TopNavBar */}
        <header className="w-full top-0 sticky bg-[#faf8ff] backdrop-blur-xl flex justify-between items-center px-8 py-4 max-w-full z-20 border-b border-slate-100">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-headline font-bold text-[#0058be]">TalentOS</Link>
            <nav className="hidden lg:flex items-center gap-8 font-headline tracking-tight text-sm">
              <Link className="text-slate-500 hover:text-[#0058be]" href="/">Dashboard</Link>
              <Link className="text-[#0058be] border-b-2 border-[#0058be] pb-1 font-semibold" href="/tools/cv">CV Builder</Link>
              <Link className="text-slate-500 hover:text-[#0058be]" href="/tools">AI Optimizer</Link>
              <Link className="text-slate-500 hover:text-[#0058be]" href="/tools">Templates</Link>
              <Link className="text-slate-500 hover:text-[#0058be]" href="/tools">Analytics</Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-blue-50/50 rounded-full transition-colors relative">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#faf8ff]"></span>
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <button className="bg-[#0058be] text-white px-6 py-2.5 rounded-full font-headline font-bold text-sm flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-md shadow-blue-500/20">
              <span>Xuất CV</span>
              <span className="material-symbols-outlined text-sm">file_download</span>
            </button>
            <div className="w-10 h-10 rounded-full bg-[#0058be]/10 flex items-center justify-center text-[#0058be] font-bold border-2 border-white shadow-sm">
              MA
            </div>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex overflow-hidden p-6 gap-6 bg-[#f8faff]">
          {/* Left: CV Editor */}
          <div className="flex-1 overflow-y-auto space-y-8 pr-4 custom-scrollbar">
            <div className="mb-8">
              <h2 className="text-3xl font-headline font-extrabold text-[#131b2e] tracking-tight">Công cụ Tạo CV AI - TalentOS</h2>
              <p className="text-[#424754] font-body mt-2">Xây dựng hồ sơ chuyên nghiệp của bạn với sự hỗ trợ từ trí tuệ nhân tạo.</p>
            </div>

            {/* Section: Personal Info */}
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0058be]/5 flex items-center justify-center text-[#0058be]">
                    <span className="material-symbols-outlined">person</span>
                  </div>
                  <h3 className="text-xl font-headline font-bold">Thông tin Cá nhân</h3>
                </div>
                <span className="text-xs text-[#0058be] font-bold bg-[#0058be]/10 px-3 py-1 rounded-full">Hoàn tất</span>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Họ và Tên</label>
                  <input className="w-full bg-[#f2f3ff] border-none rounded-2xl px-5 py-3 focus:ring-2 focus:ring-[#0058be]/20 transition-all font-body outline-none" type="text" defaultValue="Nguyễn Minh Anh"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Vị trí ứng tuyển</label>
                  <input className="w-full bg-[#f2f3ff] border-none rounded-2xl px-5 py-3 focus:ring-2 focus:ring-[#0058be]/20 transition-all font-body outline-none" type="text" defaultValue="Senior Product Designer"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                  <input className="w-full bg-[#f2f3ff] border-none rounded-2xl px-5 py-3 focus:ring-2 focus:ring-[#0058be]/20 transition-all font-body outline-none" type="email" defaultValue="minhanh.design@gmail.com"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Số điện thoại</label>
                  <input className="w-full bg-[#f2f3ff] border-none rounded-2xl px-5 py-3 focus:ring-2 focus:ring-[#0058be]/20 transition-all font-body outline-none" type="text" defaultValue="+84 901 234 567"/>
                </div>
              </div>
            </section>

            {/* Section: Experience */}
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0058be]/5 flex items-center justify-center text-[#0058be]">
                    <span className="material-symbols-outlined">work</span>
                  </div>
                  <h3 className="text-xl font-headline font-bold">Kinh nghiệm làm việc</h3>
                </div>
                <button className="text-[#0058be] text-sm font-bold flex items-center gap-1 hover:underline">
                  <span className="material-symbols-outlined text-lg">add</span>
                  Thêm mới
                </button>
              </div>
              <div className="space-y-8">
                <div className="relative pl-6 border-l-2 border-[#0058be]/20">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 bg-[#0058be] rounded-full border-4 border-white shadow-sm"></div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-[#131b2e]">Senior UX Designer</h4>
                      <p className="text-sm text-[#0058be] font-semibold">Công ty Công nghệ VinTech • 2021 - Hiện tại</p>
                    </div>
                    <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                  <textarea className="w-full bg-[#f2f3ff] border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-[#0058be]/20 transition-all font-body text-sm leading-relaxed h-32 outline-none" placeholder="Mô tả công việc và thành tựu của bạn..." defaultValue="- Thiết kế quy trình người dùng và wireframe cho các dự án fintech quy mô lớn.&#10;- Dẫn dắt nhóm thiết kế 5 người trong quá trình rebranding sản phẩm.&#10;- Giảm tỷ lệ thoát trang web chính thức 25% thông qua tối ưu hóa UX."></textarea>
                  <div className="mt-3 flex gap-2">
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-[#ffdcc6] text-[#723600] rounded-full text-[11px] font-bold hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-sm">auto_awesome</span>
                      AI Rewrite
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-[#d8e2ff] text-[#304671] rounded-full text-[11px] font-bold hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-sm">spellcheck</span>
                      Check Grammar
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: AI Optimizer Sidebar */}
          <aside className="w-[380px] flex flex-col gap-6 shrink-0">
            {/* Optimization Score */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#0058be]/5 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <span className="material-symbols-outlined text-6xl text-[#0058be]">auto_awesome</span>
              </div>
              <h4 className="font-headline font-bold text-lg mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#0058be]">analytics</span>
                Chỉ số Tối ưu hóa
              </h4>
              <div className="flex items-center justify-center mb-6">
                <div className="relative flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle className="text-[#f2f3ff]" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
                    <circle className="text-[#0058be]" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeDasharray="364.4" strokeDashoffset="54.6" strokeWidth="8"></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-headline font-extrabold text-[#131b2e]">85%</span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Tuyệt vời</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Mức độ phù hợp JD</span>
                  <span className="text-[#0058be]">92%</span>
                </div>
                <div className="w-full h-1.5 bg-[#f2f3ff] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0058be] w-[92%]"></div>
                </div>
              </div>
              <button className="w-full mt-8 py-3.5 bg-[#0058be] text-white rounded-2xl font-headline font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all outline-none">
                <span className="material-symbols-outlined">bolt</span>
                AI Optimize Now
              </button>
            </div>

            {/* AI Suggestions */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#924700]/5 text-left">
              <h4 className="font-headline font-bold text-lg mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#924700]">tips_and_updates</span>
                Gợi ý từ AI
              </h4>
              <div className="space-y-4">
                <div className="bg-[#924700]/5 p-4 rounded-2xl border-l-4 border-[#924700]">
                  <p className="text-xs font-bold text-[#924700] mb-1 uppercase tracking-tighter">Cải thiện nội dung</p>
                  <p className="text-sm text-[#424754] leading-relaxed">Sử dụng nhiều động từ mạnh hơn trong phần kinh nghiệm để làm nổi bật kỹ năng quản lý nhóm.</p>
                </div>
                <div className="bg-[#0058be]/5 p-4 rounded-2xl border-l-4 border-[#0058be]">
                  <p className="text-xs font-bold text-[#0058be] mb-1 uppercase tracking-tighter">Từ khóa thiếu hụt</p>
                  <p className="text-sm text-[#424754] leading-relaxed">Hãy thêm các từ khóa: <b>Design System</b>, <b>Accessibility</b> để khớp hơn với JD.</p>
                </div>
              </div>
            </div>

            {/* Job Matching */}
            <div className="bg-[#f2f3ff] rounded-3xl p-6 flex-1 overflow-y-auto text-left">
              <h4 className="font-headline font-bold text-sm text-slate-500 mb-4 uppercase tracking-widest text-left">So sánh với JD</h4>
              <div className="bg-white rounded-2xl p-4 shadow-sm text-left">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-[#0058be] font-bold text-xs">G</div>
                  <div>
                    <h5 className="font-bold text-sm">Product Designer</h5>
                    <p className="text-[11px] text-slate-500">Google Inc.</p>
                  </div>
                </div>
                <p className="text-xs text-[#424754] line-clamp-3 leading-relaxed mb-3">
                    Chúng tôi đang tìm kiếm một Product Designer xuất sắc để gia nhập đội ngũ thiết kế trải nghiệm người dùng toàn cầu...
                </p>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded">Remote</span>
                  <span className="px-2 py-1 bg-blue-100 text-[#0058be] text-[10px] font-bold rounded">$4k - $6k</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Contextual FAB */}
      <button className="fixed bottom-10 right-10 w-16 h-16 bg-[#0058be] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-50">
        <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>chat_bubble</span>
      </button>
    </div>
  );
}

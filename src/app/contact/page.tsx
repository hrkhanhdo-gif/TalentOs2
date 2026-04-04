'use client';

import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen">
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl shadow-sm shadow-blue-900/5">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto text-left">
          <Link className="text-2xl font-black text-[#0058be] tracking-tighter font-headline" href="/">TalentOS</Link>
          <div className="hidden md:flex gap-8 font-headline font-semibold tracking-tight">
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/">Trang chủ</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/business">Doanh nghiệp</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/candidate">Ứng viên</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/tools">Công cụ</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/blog">Blog</Link>
            <Link className="text-[#0058be] border-b-2 border-[#0058be] pb-1" href="/contact">Liên hệ</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-slate-600 font-semibold px-4 py-2 hover:bg-blue-50/50 rounded-lg transition-all active:scale-95 duration-150">Đăng nhập</Link>
            <Link href="/register" className="bg-[#2170e4] text-white px-6 py-2.5 rounded-full font-bold shadow-lg shadow-blue-500/20 active:scale-95 duration-150">Bắt đầu ngay</Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto">
        {/* Hero Header */}
        <header className="mb-16 max-w-3xl text-left">
          <h1 className="font-headline text-5xl md:text-6xl font-extrabold tracking-tight text-[#131b2e] mb-6 leading-tight">
            Liên hệ với chúng tôi - <span className="text-[#0058be]">Sẵn sàng nâng tầm đội ngũ?</span>
          </h1>
          <p className="text-lg text-[#424754] leading-relaxed">
            Chúng tôi luôn sẵn sàng hỗ trợ doanh nghiệp của bạn tìm kiếm và tối ưu hóa nguồn nhân lực bằng sức mạnh AI. Hãy để lại lời nhắn, chuyên gia của TalentOS sẽ liên hệ trong vòng 24 giờ.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left">
          {/* Left Column: Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 md:p-12 rounded-3xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.05)]">
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#424754] px-1">Họ tên</label>
                  <input className="w-full px-5 py-4 bg-[#f2f3ff] rounded-2xl border-none focus:ring-2 focus:ring-[#005ac2] transition-all placeholder:text-[#c2c6d6] outline-none" placeholder="Nguyễn Văn A" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#424754] px-1">Email công việc</label>
                  <input className="w-full px-5 py-4 bg-[#f2f3ff] rounded-2xl border-none focus:ring-2 focus:ring-[#005ac2] transition-all placeholder:text-[#c2c6d6] outline-none" placeholder="name@company.com" type="email" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#424754] px-1">Số điện thoại</label>
                  <input className="w-full px-5 py-4 bg-[#f2f3ff] rounded-2xl border-none focus:ring-2 focus:ring-[#005ac2] transition-all placeholder:text-[#c2c6d6] outline-none" placeholder="090 000 0000" type="tel" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#424754] px-1">Công ty</label>
                  <input className="w-full px-5 py-4 bg-[#f2f3ff] rounded-2xl border-none focus:ring-2 focus:ring-[#005ac2] transition-all placeholder:text-[#c2c6d6] outline-none" placeholder="Tên doanh nghiệp của bạn" type="text" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#424754] px-1">Lời nhắn</label>
                <textarea className="w-full px-5 py-4 bg-[#f2f3ff] rounded-2xl border-none focus:ring-2 focus:ring-[#005ac2] transition-all placeholder:text-[#c2c6d6] outline-none resize-none" placeholder="Bạn cần chúng tôi hỗ trợ điều gì?" rows={4}></textarea>
              </div>
              <button className="w-full md:w-auto px-10 py-4 bg-gradient-to-r from-[#0058be] to-[#2170e4] text-white rounded-full font-bold text-lg hover:shadow-lg hover:shadow-blue-500/20 active:scale-[0.98] transition-all">
                Gửi yêu cầu
              </button>
            </form>
          </div>

          {/* Right Column: Details & FAQ */}
          <div className="lg:col-span-5 space-y-12">
            {/* Contact Info Cards */}
            <div className="space-y-6">
              <div className="flex gap-6 p-6 rounded-3xl bg-[#f2f3ff] border border-[#c2c6d6]/10">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#0058be]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#0058be]">mail</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-lg mb-1">Email</h3>
                  <p className="text-[#424754]">hello@talentos.ai</p>
                </div>
              </div>
              <div className="flex gap-6 p-6 rounded-3xl bg-[#f2f3ff] border border-[#c2c6d6]/10">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#0058be]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#0058be]">call</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-lg mb-1">Điện thoại</h3>
                  <p className="text-[#424754]">1900 88 99 00</p>
                </div>
              </div>
              <div className="flex gap-6 p-6 rounded-3xl bg-[#f2f3ff] border border-[#c2c6d6]/10">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#0058be]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#0058be]">location_on</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-lg mb-1">Văn phòng</h3>
                  <div className="space-y-3 mt-2 text-sm">
                    <div>
                      <p className="font-semibold text-[#0058be]">TP. Hồ Chí Minh</p>
                      <p className="text-[#424754]">Toà nhà Innovation, Công viên phần mềm Quang Trung, Q.12</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0058be]">Hà Nội</p>
                      <p className="text-[#424754]">Keangnam Landmark Tower, Phạm Hùng, Q. Nam Từ Liêm</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="space-y-6">
              <h2 className="font-headline text-2xl font-bold tracking-tight">Câu hỏi thường gặp</h2>
              <div className="space-y-4">
                {['TalentOS có hỗ trợ dùng thử không?', 'Chi phí triển khai được tính như thế nào?', 'AI của TalentOS có bảo mật dữ liệu không?', 'Mất bao lâu để tích hợp vào hệ thống hiện tại?'].map((q, i) => (
                  <div key={i} className="group border-b border-[#c2c6d6]/20 pb-4">
                    <button className="flex justify-between items-center w-full text-left font-semibold text-[#131b2e] group-hover:text-[#0058be] transition-colors">
                      {q}
                      <span className="material-symbols-outlined text-sm">expand_more</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-slate-50 text-sm leading-relaxed antialiased">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 px-8 py-16 max-w-7xl mx-auto text-left">
          <div className="col-span-1 md:col-span-1">
            <div className="text-xl font-bold text-slate-900 mb-6 font-headline">TalentOS</div>
            <p className="text-slate-500 mb-6">Nền tảng quản trị tài năng thông minh hàng đầu khu vực.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-6 font-headline">Sản phẩm</h4>
            <ul className="space-y-4 text-slate-500">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/business">Tuyển dụng AI</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/tools">Đánh giá năng lực</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/dashboard">Quản lý đào tạo</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-6 font-headline">Công ty</h4>
            <ul className="space-y-4 text-slate-500">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/about">Về chúng tôi</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/blog">Nghề nghiệp</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/contact">Liên hệ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-6 font-headline">Pháp lý</h4>
            <ul className="space-y-4 text-slate-500">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/privacy">Chính sách bảo mật</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/terms">Điều khoản sử dụng</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/security">An ninh</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-8 py-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs">
          <p>© 2024 TalentOS. All rights reserved. Intelligent Canvas Design.</p>
          <div className="flex space-x-6">
            <span className="material-symbols-outlined text-slate-400">language</span>
            <span className="material-symbols-outlined text-slate-400">public</span>
            <span className="material-symbols-outlined text-slate-400">share</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

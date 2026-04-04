import Link from 'next/link';
import Image from 'next/image';

export default function Page() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen">
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-[#faf8ff]/80 backdrop-blur-xl shadow-sm shadow-blue-900/5 transition-all">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto text-left">
          <div className="text-2xl font-black text-[#0058be] tracking-tighter font-headline">TalentOS</div>
          <div className="hidden md:flex items-center gap-8 font-headline font-semibold tracking-tight">
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/">Trang chủ</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/business">Doanh nghiệp</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/candidate">Ứng viên</Link>
            <Link className="text-[#0058be] border-b-2 border-[#0058be] pb-1" href="/tools">Công cụ</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/blog">Blog</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors" href="/contact">Liên hệ</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[#0058be] font-semibold px-4 py-2 hover:bg-blue-50/50 rounded-lg transition-colors text-center">Đăng nhập</Link>
            <Link href="/register" className="bg-[#2170e4] text-white font-semibold px-6 py-2.5 rounded-full shadow-lg shadow-blue-500/20 active:scale-95 duration-150 text-center">Bắt đầu ngay</Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        {/* Hero Section for Tools */}
        <header className="mb-20 text-center">
          <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wider uppercase text-[#0058be] bg-[#0058be]/10 rounded-full font-headline">Hệ sinh thái thông minh</span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-[#131b2e] tracking-tight mb-6 font-headline">
            Công cụ <span className="text-[#0058be]">SEO & AI</span> cho Tuyển dụng
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-[#424754] leading-relaxed">
            Tối ưu hóa quy trình làm việc của bạn với bộ công cụ thông minh, giúp tiết kiệm 70% thời gian xử lý dữ liệu và tạo nội dung.
          </p>
        </header>

        {/* Tool Grid (Bento Style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Tool Card: Salary Calculator */}
          <div className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 border border-slate-50 hover:border-emerald-500/10 flex flex-col justify-between h-full text-left">
            <div className="absolute top-0 right-0 p-4">
              <span className="bg-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Chuẩn 2026</span>
            </div>
            <div>
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 text-emerald-600">
                <span className="material-symbols-outlined text-3xl">calculate</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tính lương Gross/Net</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Công cụ tính toán lương chuẩn xác nhất theo quy định mới 2026, hỗ trợ tính ngược Net sang Gross.</p>
            </div>
            <Link href="/tools/salary" className="flex items-center justify-between w-full group-hover:bg-emerald-600 group-hover:text-white bg-emerald-50 text-emerald-600 px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">payments</span>
            </Link>
          </div>

          {/* Tool Card: PIT Calculator */}
          <div className="group relative bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 border border-slate-50 hover:border-blue-500/10 flex flex-col justify-between h-full text-left">
            <div className="absolute top-0 right-0 p-4">
              <span className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Luật 109/2025</span>
            </div>
            <div>
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                <span className="material-symbols-outlined text-3xl">account_balance_wallet</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tính thuế TNCN</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Tra cứu và tính toán thuế thu nhập cá nhân theo biểu thuế 5 bậc và 7 bậc (chuẩn 2025 - 2026).</p>
            </div>
            <Link href="/tools/pit" className="flex items-center justify-between w-full group-hover:bg-blue-600 group-hover:text-white bg-blue-50 text-blue-600 px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">payments</span>
            </Link>
          </div>

          {/* Tool Card: QR Code */}
          <div className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#0058be]/10 flex flex-col justify-between h-full text-left">
            <div>
              <div className="w-14 h-14 bg-[#f2f3ff] rounded-2xl flex items-center justify-center mb-6 text-[#0058be]">
                <span className="material-symbols-outlined text-3xl">qr_code_2</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tạo mã QR</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Thiết kế mã QR nhanh chóng cho thông tin liên hệ, link hồ sơ hoặc tin tuyển dụng.</p>
            </div>
            <Link href="/tools/qr" className="flex items-center justify-between w-full group-hover:bg-[#0058be] group-hover:text-white bg-[#f2f3ff] text-[#0058be] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>

          {/* Tool Card: Shorten Link */}
          <div className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#0058be]/10 flex flex-col justify-between h-full text-left">
            <div>
              <div className="w-14 h-14 bg-[#f2f3ff] rounded-2xl flex items-center justify-center mb-6 text-[#0058be]">
                <span className="material-symbols-outlined text-3xl">link</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Rút gọn link</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Quản lý liên kết thông minh, theo dõi lượt click và tối ưu hóa hiển thị thương hiệu.</p>
            </div>
            <Link href="/tools/shorten" className="flex items-center justify-between w-full group-hover:bg-[#0058be] group-hover:text-white bg-[#f2f3ff] text-[#0058be] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>

          {/* Tool Card: AI Email Assistant */}
          <div className="group relative bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#924700]/20 flex flex-col justify-between h-full overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-4">
              <span className="bg-[#924700] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">AI Powered</span>
            </div>
            <div>
              <div className="w-14 h-14 bg-[#ffdcc6] rounded-2xl flex items-center justify-center mb-6 text-[#924700]">
                <span className="material-symbols-outlined text-3xl">auto_awesome</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Trợ lý viết Email AI</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Soạn thảo email chuyên nghiệp cho ứng viên và đối tác chỉ với vài từ khóa mô tả.</p>
            </div>
            <Link href="/tools/email" className="flex items-center justify-between w-full group-hover:bg-[#924700] group-hover:text-white bg-[#f2f3ff] text-[#924700] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">smart_toy</span>
            </Link>
          </div>

          {/* Tool Card: Summary */}
          <div className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#0058be]/10 flex flex-col justify-between h-full text-left">
            <div>
              <div className="w-14 h-14 bg-[#f2f3ff] rounded-2xl flex items-center justify-center mb-6 text-[#0058be]">
                <span className="material-symbols-outlined text-3xl">summarize</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tóm tắt văn bản</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Nắm bắt nội dung chính của CV hay hồ sơ năng lực dài chỉ trong vòng 30 giây.</p>
            </div>
            <Link href="/tools/summary" className="flex items-center justify-between w-full group-hover:bg-[#0058be] group-hover:text-white bg-[#f2f3ff] text-[#0058be] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">bolt</span>
            </Link>
          </div>

          {/* Tool Card: Auto JD */}
          <div className="group relative bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#0058be]/10 flex flex-col justify-between h-full text-left">
            <div className="absolute top-0 right-0 p-4">
              <span className="bg-[#0058be]/10 text-[#0058be] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">SEO Optimized</span>
            </div>
            <div>
              <div className="w-14 h-14 bg-[#f2f3ff] rounded-2xl flex items-center justify-center mb-6 text-[#0058be]">
                <span className="material-symbols-outlined text-3xl">description</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tạo JD tự động</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Viết mô tả công việc chuẩn SEO, thu hút nhân tài và tăng tỷ lệ hiển thị trên Google Search.</p>
            </div>
            <Link href="/tools/jd" className="flex items-center justify-between w-full group-hover:bg-[#0058be] group-hover:text-white bg-[#f2f3ff] text-[#0058be] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">add_circle</span>
            </Link>
          </div>

          {/* Tool Card: CV Templates */}
          <div className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-[#0058be]/5 transition-all duration-300 border border-slate-50 hover:border-[#0058be]/10 flex flex-col justify-between h-full text-left">
            <div>
              <div className="w-14 h-14 bg-[#f2f3ff] rounded-2xl flex items-center justify-center mb-6 text-[#0058be]">
                <span className="material-symbols-outlined text-3xl">style</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#131b2e] font-headline">Tạo mẫu CV</h3>
              <p className="text-[#424754] leading-relaxed mb-8">Hàng ngàn mẫu CV miễn phí, hiện đại và chuẩn ATS cho mọi ngành nghề.</p>
            </div>
            <Link href="/tools/cv" className="flex items-center justify-between w-full group-hover:bg-[#0058be] group-hover:text-white bg-[#f2f3ff] text-[#0058be] px-6 py-4 rounded-2xl font-bold transition-all duration-300 active:scale-95 font-headline text-center">
              Sử dụng ngay
              <span className="material-symbols-outlined">dashboard_customize</span>
            </Link>
          </div>
        </div>

        {/* Featured Section: AI Insight */}
        <section className="mt-24 bg-[#e2e7ff] rounded-[3rem] p-12 relative overflow-hidden text-left">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
            <div className="md:w-1/2">
              <h2 className="text-4xl font-extrabold text-[#131b2e] mb-6 leading-tight font-headline">Tại sao chọn công cụ từ TalentOS?</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-[#0058be] font-bold">check_circle</span>
                  <p className="text-[#424754]"><strong className="text-[#131b2e]">Tốc độ vượt trội:</strong> Xử lý yêu cầu trong mili giây với hạ tầng đám mây tiên tiến.</p>
                </div>
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-[#0058be] font-bold">check_circle</span>
                  <p className="text-[#424754]"><strong className="text-[#131b2e]">Dữ liệu an toàn:</strong> Cam kết bảo mật thông tin người dùng 100%.</p>
                </div>
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-[#0058be] font-bold">check_circle</span>
                  <p className="text-[#424754]"><strong className="text-[#131b2e]">Tối ưu SEO:</strong> Mọi nội dung tạo ra đều được cấu trúc để dễ dàng tìm thấy.</p>
                </div>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-[#0058be]/20 blur-3xl rounded-full"></div>
                <img 
                  alt="AI Recruitment Technology Illustration" 
                  className="relative z-10 w-full max-w-md rounded-3xl shadow-2xl" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCxUAXqEGFcWtlA-gQ2ogewL59y2YGoDaCxrPZpRjgocwZAk3N96OubUnhO7jw4JFIR_76KmfSFmynhaoV_eBCC6zaJmiq_uzEPng4XpGXdwEZSZe_8j3SOSMTS-9KYM3_cw1U_Il2yJPg61c5lPTX4ztoEVa6WVMXi-BRX3UXerx0fRk98rJlbErcGB6Elpjf4C37aGkV0AHI48pZkH5zFvC0p0_uB6SRgYwJllvVZusPUxwL7VU-PiomNUnxm_Xr82XS5X1HXax05" 
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#faf8ff] w-full rounded-t-[2.5rem] mt-24 border-t border-slate-100 font-body">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 px-12 py-16 w-full max-w-7xl mx-auto text-left text-sm">
          <div className="col-span-2 md:col-span-1 border-slate-100">
            <div className="text-xl font-black text-[#0058be] mb-6 font-headline">TalentOS</div>
            <p className="text-slate-500 leading-relaxed mb-6 font-Inter">Nền tảng tuyển dụng thông minh khởi tạo bởi AI.</p>
          </div>
          <div>
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest font-headline">Sản phẩm</h4>
            <ul className="space-y-4">
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/">Tin tuyển dụng</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/candidate">Quản lý ứng viên</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/business">Hệ thống ATS</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest font-headline">Tài nguyên</h4>
            <ul className="space-y-4">
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/tools/cv">Mẫu CV</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="#">Hướng dẫn SEO</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/blog">Blog nhân sự</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest font-headline">Công ty</h4>
            <ul className="space-y-4">
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/about">Về chúng tôi</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/contact">Liên hệ</Link></li>
              <li><Link className="text-slate-500 hover:text-[#0058be] text-sm transition-colors" href="/terms">Điều khoản</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 py-8 px-12 max-w-7xl mx-auto text-center md:text-left text-slate-400 text-xs font-Inter">
          <p>© 2024 TalentOS. Nền tảng tuyển dụng thông minh khởi tạo bởi AI. Bảo lưu mọi quyền.</p>
        </div>
      </footer>
    </div>
  );
}

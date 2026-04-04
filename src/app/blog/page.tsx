'use client';

import Link from 'next/link';

export default function BlogPage() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen text-left">
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl shadow-sm font-headline tracking-tight border-b border-slate-100">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto">
          <Link className="text-2xl font-bold tracking-tighter text-[#0058be]" href="/">TalentOS</Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors font-medium" href="/">Trang chủ</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors font-medium" href="/business">Doanh nghiệp</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors font-medium" href="/candidate">Ứng viên</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors font-medium" href="/tools">Công cụ</Link>
            <Link className="text-[#0058be] font-bold border-b-2 border-[#0058be] pb-1" href="/blog">Blog</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors font-medium" href="/contact">Liên hệ</Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/login" className="text-slate-600 font-bold px-4 py-2 hover:bg-slate-50 rounded-lg transition-all">Đăng nhập</Link>
            <Link href="/register" className="bg-[#0058be] hover:bg-[#2170e4] text-white font-bold px-6 py-2.5 rounded-full transition-all shadow-lg shadow-blue-500/20">Bắt đầu ngay</Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24">
        {/* Hero Section */}
        <header className="max-w-7xl mx-auto px-8 mb-16">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0058be] p-12 md:p-20 text-white shadow-2xl shadow-blue-500/20">
            <div className="relative z-10 max-w-3xl font-headline">
              <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-sm font-bold tracking-wide mb-6">Tạp chí Tài năng</span>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-6 leading-tight">Blog & Tài nguyên - Cập nhật xu hướng tuyển dụng AI</h1>
              <p className="text-lg md:text-xl text-white/80 leading-relaxed font-body">Khám phá những góc nhìn mới nhất về thị trường lao động, công nghệ tuyển dụng thông minh và bí quyết phát triển sự nghiệp trong kỷ nguyên số.</p>
            </div>
            {/* Abstract Shape */}
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
              <svg className="w-full h-full scale-150 transform translate-x-20" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
                <path d="M47.1,-62.4C61.3,-54.2,73.1,-41.3,78.8,-26.1C84.5,-10.8,84.1,6.8,77.9,21.8C71.7,36.8,59.7,49.2,45.8,58.3C31.9,67.4,15.9,73.1,-0.6,74.1C-17.1,75.1,-34.1,71.4,-47.5,61.9C-60.9,52.3,-70.6,37,-75.4,20.4C-80.3,3.9,-80.3,-13.9,-73.9,-29.4C-67.4,-44.9,-54.6,-58.1,-40.1,-66.2C-25.7,-74.3,-9.5,-77.3,3.9,-82.7C17.3,-88.1,32.9,-70.6,47.1,-62.4Z" fill="currentColor" transform="translate(200 200)"></path>
              </svg>
            </div>
          </div>
        </header>

        {/* Categories Filter */}
        <section className="max-w-7xl mx-auto px-8 mb-12 font-headline">
          <div className="flex flex-wrap items-center gap-3">
            <button className="px-6 py-2.5 rounded-full bg-[#0058be] text-white font-bold shadow-lg shadow-blue-500/20 transition-all">Tất cả bài viết</button>
            <button className="px-6 py-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold transition-all">Cẩm nang doanh nghiệp</button>
            <button className="px-6 py-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold transition-all">Bí quyết ứng viên</button>
            <button className="px-6 py-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold transition-all">Công nghệ & AI</button>
            <button className="px-6 py-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold transition-all">Tin tức TalentOS</button>
          </div>
        </section>

        {/* Blog Grid */}
        <section className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Blog Card 1 */}
            <article className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col border border-slate-100">
              <div className="relative h-64 overflow-hidden">
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDaMZyqamjXp2wT3yEkTcyUCM787FRMZmZfwUZMC7g9nLXtKB1yV4PUAudUt4djWHqZHgwav25o38evbMDcEpXaMSd2omjs0ZJ5o89IsGqF_VOepSszAriL1_DTh_9CHDEATSeJabCGy9jU8Eabfs8jxfFH0PDEZzOx7BoI7wkYavURB3MlgoWI3s5x2Zrdp5ylGcfhhJ3vJxZZCKGB0esrtzQ0b1vcRwMfLp8vGzTW9_S1qBU2J_9wz8DwQzwUF7nxY5gJ7d9iyW3H" alt="Blog post"/>
                <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-[#0058be] uppercase tracking-widest font-headline">Cẩm nang doanh nghiệp</span>
              </div>
              <div className="p-8 flex-grow flex flex-col font-body">
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-4 font-headline uppercase tracking-wide">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> 15 Th05, 2024</span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">person</span> Nguyễn Minh</span>
                </div>
                <Link href="/blog/xay-dung-van-hoa-doanh-nghiep-tu-xa">
                  <h3 className="text-xl font-bold text-[#131b2e] mb-3 leading-tight group-hover:text-[#0058be] transition-colors font-headline">Xây dựng văn hóa doanh nghiệp từ xa hiệu quả</h3>
                </Link>
                <p className="text-[#424754] text-sm leading-relaxed mb-6 line-clamp-3">Làm thế nào để duy trì sự gắn kết và tinh thần đội ngũ khi mọi người làm việc từ các múi giờ khác nhau? Khám phá 5 chiến lược cốt lõi...</p>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <Link className="inline-flex items-center gap-2 text-[#0058be] font-bold text-sm group-hover:gap-4 transition-all font-headline" href="/blog/xay-dung-van-hoa-doanh-nghiep-tu-xa">
                    Đọc thêm <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Blog Card 2 */}
            <article className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col border border-slate-100">
              <div className="relative h-64 overflow-hidden">
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1Z25QUF74fe20cyXL_y0lG_p7Mnn7aNMTIlfeyHdhuEQMV8hHwm4ccD9-10uzmcwKMFpy_a_VhXmVavOCgWlr-A3_iczh8zBB442ChXKrWeLsqKxtmRf7rxEebo05P82HGwONwFihDMmG7bS4GdNRIMfnv4R4ap-ZPebtD5Emjo0bVe0uBEeR-55hmloHvGs7S6vd44ORDj67z_VVllrT83aKfeREeDbJyZJ5tvDdnHZ5_orstfJmMpYL_877imdriLvG6bYcmcbg" alt="Blog post"/>
                <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-[#924700] uppercase tracking-widest font-headline">Công nghệ & AI</span>
              </div>
              <div className="p-8 flex-grow flex flex-col font-body">
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-4 font-headline uppercase tracking-wide">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> 12 Th05, 2024</span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">person</span> AI Insights</span>
                </div>
                <Link href="/blog/ai-thay-doi-quy-trinh-sang-loc-cv">
                  <h3 className="text-xl font-bold text-[#131b2e] mb-3 leading-tight group-hover:text-[#0058be] transition-colors font-headline">AI đang thay đổi quy trình sàng lọc CV như thế nào?</h3>
                </Link>
                <p className="text-[#424754] text-sm leading-relaxed mb-6 line-clamp-3">Sử dụng trí tuệ nhân tạo để phân tích kỹ năng và tiềm năng thay vì chỉ dựa vào từ khóa truyền thống. Bước tiến mới của TalentOS.</p>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <Link className="inline-flex items-center gap-2 text-[#0058be] font-bold text-sm group-hover:gap-4 transition-all font-headline" href="/blog/ai-thay-doi-quy-trinh-sang-loc-cv">
                    Đọc thêm <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Blog Card 3 */}
            <article className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col border border-slate-100">
              <div className="relative h-64 overflow-hidden">
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCg2uSxyZnLNx7tHAt455WlqUBp5KvH6SRuB6AGgNvuYplHmsiTkiVmFv4G32qe5H-gjA035IKg_JN_FpH9m-KdVqLLrxrdH_Cl_u1Di_PxtBhjMCwvBMDqSrpamaienN2kOdJx1hWZt1u5WGX7KGg0weDPjjfDVV3XF2nH2mHJfNCA7EzUbRBnrhKGJmFGcSU89VtK4pLJCEeWuR3eFNfhD1xzCyILkAAaa4Yik9Sb8zIUP0RCSGdClWDhOqv8bf_pb10hOqwJla0s" alt="Blog post"/>
                <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-[#495e8a] uppercase tracking-widest font-headline">Bí quyết ứng viên</span>
              </div>
              <div className="p-8 flex-grow flex flex-col font-body">
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-4 font-headline uppercase tracking-wide">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> 08 Th05, 2024</span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">person</span> Trần Anh</span>
                </div>
                <Link href="/blog/10-ky-nang-mem-duoc-san-don-nhat-nam-2024">
                  <h3 className="text-xl font-bold text-[#131b2e] mb-3 leading-tight group-hover:text-[#0058be] transition-colors font-headline">10 Kỹ năng mềm được săn đón nhất năm 2024</h3>
                </Link>
                <p className="text-[#424754] text-sm leading-relaxed mb-6 line-clamp-3">Bên cạnh chuyên môn kỹ thuật, khả năng thích nghi và trí tuệ cảm xúc đang trở thành 'vàng mười' trong mắt nhà tuyển dụng.</p>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <Link className="inline-flex items-center gap-2 text-[#0058be] font-bold text-sm group-hover:gap-4 transition-all font-headline" href="/blog/10-ky-nang-mem-duoc-san-don-nhat-nam-2024">
                    Đọc thêm <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Additional cards could be added here following the same pattern */}
          </div>

          {/* Pagination */}
          <div className="mt-20 flex justify-center items-center gap-2 font-headline">
            <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-slate-500">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#0058be] text-white font-bold shadow-lg shadow-blue-500/20">1</button>
            <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 font-bold">2</button>
            <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 font-bold">3</button>
            <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-slate-500">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="max-w-7xl mx-auto px-8 mt-32">
          <div className="relative bg-[#131b2e] rounded-[3rem] p-12 md:p-16 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="absolute top-[-50%] left-[-10%] w-[60%] h-[150%] bg-[#0058be] rounded-full blur-[120px]"></div>
              <div className="absolute bottom-[-50%] right-[-10%] w-[60%] h-[150%] bg-blue-400 rounded-full blur-[120px]"></div>
            </div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center text-left">
              <div>
                <h2 className="text-3xl md:text-5xl font-headline font-extrabold text-white tracking-tight mb-6">Đừng bỏ lỡ những bản tin nhân sự giá trị nhất</h2>
                <p className="text-white/70 text-lg leading-relaxed mb-8 font-body">Chúng tôi gửi đến bạn những cập nhật hàng tuần về thị trường tuyển dụng, các xu hướng AI mới nhất và tài liệu hướng dẫn độc quyền.</p>
                <div className="flex items-center gap-6 text-white/90 font-bold font-headline">
                  <span className="flex items-center gap-2 text-sm"><span className="material-symbols-outlined text-[#0058be]">check_circle</span> Miễn phí</span>
                  <span className="flex items-center gap-2 text-sm"><span className="material-symbols-outlined text-[#0058be]">check_circle</span> Không spam</span>
                </div>
              </div>
              <div>
                <form className="flex flex-col sm:flex-row gap-3 p-2 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
                  <input className="flex-grow bg-transparent border-none text-white focus:ring-0 px-6 py-4 placeholder:text-white/40 font-body outline-none" placeholder="Địa chỉ email của bạn" required type="email"/>
                  <button className="bg-[#0058be] hover:bg-[#2170e4] text-white font-bold px-8 py-4 rounded-xl transition-all shadow-xl shadow-blue-500/20 font-headline" type="submit">Đăng ký ngay</button>
                </form>
                <p className="mt-4 text-white/40 text-xs px-2 font-body text-center sm:text-left">Bằng cách đăng ký, bạn đồng ý với Chính sách bảo mật của chúng tôi.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white w-full border-t border-slate-100 font-body text-left">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 px-8 py-16 max-w-7xl mx-auto text-sm leading-relaxed">
          <div className="col-span-1 md:col-span-1">
            <div className="text-2xl font-bold text-[#0058be] font-headline mb-6">TalentOS</div>
            <p className="text-slate-500 mb-6 font-medium">Nền tảng tuyển dụng thông minh hàng đầu, kết nối tinh hoa nhân sự bằng sức mạnh của AI.</p>
            <div className="flex gap-4 text-left">
              <span className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-[#0058be] hover:text-white transition-all">
                <span className="material-symbols-outlined text-lg">public</span>
              </span>
              <span className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-[#0058be] hover:text-white transition-all">
                <span className="material-symbols-outlined text-lg">group</span>
              </span>
            </div>
          </div>
          <div className="font-headline">
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest">Giải pháp</h4>
            <ul className="space-y-4 text-slate-500 font-semibold text-sm">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/business">Cho doanh nghiệp</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/candidate">Cho ứng viên</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/tools">Sàng lọc AI</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/dashboard">Phân tích dữ liệu</Link></li>
            </ul>
          </div>
          <div className="font-headline">
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest">Liên kết nhanh</h4>
            <ul className="space-y-4 text-slate-500 font-semibold text-sm">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/about">Về chúng tôi</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors text-[#0058be]" href="/blog">Blog & Tài nguyên</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/candidate">Tuyển dụng</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/contact">Liên hệ</Link></li>
            </ul>
          </div>
          <div className="font-headline">
            <h4 className="font-bold text-[#131b2e] mb-6 uppercase text-xs tracking-widest">Pháp lý</h4>
            <ul className="space-y-4 text-slate-500 font-semibold text-sm">
              <li><Link className="hover:text-[#0058be] transition-colors" href="/privacy">Chính sách bảo mật</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/terms">Điều khoản dịch vụ</Link></li>
              <li><Link className="hover:text-[#0058be] transition-colors" href="/security">An ninh bảo mật</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-8 py-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-slate-400 text-xs font-medium">
          <p>© 2024 TalentOS. All rights reserved. Intelligent Canvas Design.</p>
          <div className="flex gap-6 mt-4 md:mt-0 font-headline">
            <span>Hà Nội: Keangnam Landmark Tower</span>
            <span>TP.HCM: Công viên phần mềm Quang Trung</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

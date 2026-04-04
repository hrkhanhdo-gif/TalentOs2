'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function BlogDetailPage() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen text-left">
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl shadow-sm font-headline tracking-tight border-b border-slate-100">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto text-left">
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

      <main className="pt-24 pb-20 max-w-7xl mx-auto px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[#424754] mb-8 font-medium">
          <Link className="hover:text-[#0058be] transition-colors" href="/">Home</Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <Link className="hover:text-[#0058be] transition-colors" href="/blog">Blog</Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-[#131b2e] truncate max-w-[200px] md:max-w-none">Cách AI đang định hình lại tương lai của ngành tuyển dụng 2024</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Article Content */}
          <article className="lg:col-span-8">
            {/* Article Header */}
            <header className="mb-10">
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className="px-3 py-1 bg-[#f2f3ff] text-[#0058be] text-xs font-bold uppercase tracking-wider rounded-lg">CÔNG NGHỆ & AI</span>
                <div className="flex items-center gap-1.5 text-[#424754] text-sm">
                  <span className="material-symbols-outlined text-base">schedule</span>
                  8 phút đọc
                </div>
              </div>
              <h1 className="font-headline font-extrabold text-4xl md:text-5xl text-[#131b2e] leading-tight tracking-tight mb-8">
                Cách AI đang định hình lại tương lai của ngành tuyển dụng 2024
              </h1>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 py-6 border-y border-[#c2c6d6]/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#0058be]/10 flex items-center justify-center text-[#0058be] font-bold text-lg font-headline">LN</div>
                  <div>
                    <p className="font-bold text-[#131b2e]">Lê Hoàng Nam</p>
                    <p className="text-xs text-[#424754]">Trưởng phòng Công nghệ Tuyển dụng • 24/05/2024</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="p-2.5 rounded-full bg-[#f2f3ff] text-[#424754] hover:bg-[#0058be] hover:text-white transition-all">
                    <span className="material-symbols-outlined text-xl">share</span>
                  </button>
                  <button className="p-2.5 rounded-full bg-[#f2f3ff] text-[#424754] hover:bg-[#0058be] hover:text-white transition-all">
                    <span className="material-symbols-outlined text-xl">link</span>
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f2f3ff] text-[#424754] hover:bg-[#0058be] hover:text-white font-medium text-sm transition-all">
                    <span className="material-symbols-outlined text-xl">bookmark</span>
                    Lưu lại
                  </button>
                </div>
              </div>
            </header>

            {/* Featured Image */}
            <div className="mb-12">
              <div className="relative aspect-[2/1] w-full">
                <Image 
                  fill
                  className="object-cover rounded-2xl shadow-xl shadow-[#eaedff]/20" 
                  alt="AI in recruitment" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZoQigDKH8PBBxfUtErTchDzkgg43ITdA0kQV2c2EumAr3mbRHLoQ31pMlQATmyLolN1cKsHGXBn9G1ex6W1fhWBRmX7vOlPJbT8baAUXpaCUDbFznSmrVhFCcu7fOiQ24O1WHTHKNfoGJvFRguJoSUKNnhtsNQALAX2qFwpxePzybQqCf4zGUinKVuxMVxaLVXv5rkVrvV7xXsqkUQgTJOO1OEOXy_CEyG8XpmAXmVkAWL-HERj4yh1qej6LbRA9cQWHB8cnnV_zx"
                />
              </div>
            </div>

            {/* Main Content Body */}
            <div className="prose prose-lg prose-slate max-w-none 
                        prose-headings:font-extrabold prose-headings:tracking-tight prose-headings:font-headline prose-h2:text-3xl prose-h3:text-2xl 
                        prose-p:leading-relaxed prose-p:text-[#424754] font-body
                        prose-a:text-[#0058be] prose-a:no-underline hover:prose-a:underline
                        prose-img:rounded-3xl prose-blockquote:border-l-4 prose-blockquote:border-[#0058be] prose-blockquote:bg-[#f2f3ff] prose-blockquote:p-8 prose-blockquote:rounded-r-2xl prose-blockquote:italic prose-blockquote:text-[#131b2e]">
              <p className="text-xl text-[#424754]/80 font-medium leading-relaxed italic">
                Trong năm 2024, trí tuệ nhân tạo (AI) không còn là một khái niệm xa vời mà đã trở thành "xương sống" của các quy trình tuyển dụng hiện đại. Từ việc lọc hồ sơ đến phỏng vấn, AI đang thay đổi cách chúng ta tìm kiếm tài năng.
              </p>
              <h2>1. Tự động hóa sàng lọc hồ sơ cấp độ chuyên sâu</h2>
              <p>
                Thay vì chỉ quét qua các từ khóa đơn giản, các hệ thống AI thế hệ mới tại TalentOS giờ đây có khả năng hiểu ngữ cảnh và kinh nghiệm thực tế của ứng viên. Hệ thống có thể đánh giá sự tương quan giữa các dự án cũ của ứng viên với yêu cầu công việc hiện tại của doanh nghiệp.
              </p>
              <p>
                Việc này không chỉ giúp giảm thiểu 70% thời gian của bộ phận HR mà còn đảm bảo tính công bằng, loại bỏ các thiên kiến vô hình trong quá trình lựa chọn bước đầu.
              </p>
              <blockquote>
                "Sức mạnh thực sự của AI không nằm ở chỗ thay thế con người, mà là giải phóng con người khỏi những công việc lặp đi lặp lại để họ có thể tập trung vào những tương tác mang tính chiến lược và cảm xúc hơn."
              </blockquote>
              <h2>2. Phỏng vấn ảo: Khi AI trở thành người phỏng vấn sơ loại</h2>
              <p>
                Các buổi phỏng vấn video không đồng bộ được hỗ trợ bởi AI đang trở nên phổ biến. AI có thể phân tích không chỉ nội dung câu trả lời mà còn cả tông giọng, biểu cảm khuôn mặt và sự tự tin của ứng viên.
              </p>
              <p>
                Điều này cho phép các doanh nghiệp quy mô lớn tiếp cận hàng ngàn ứng viên trong thời gian ngắn mà vẫn duy trì được chất lượng đánh giá tiêu chuẩn. Các ứng viên cũng linh hoạt hơn khi có thể thực hiện phỏng vấn vào bất cứ khung giờ nào họ thấy thoải mái nhất.
              </p>
            </div>

            {/* Post Tags */}
            <div className="flex flex-wrap gap-2 mt-16 pt-8 border-t border-[#c2c6d6]/20">
              {['#AI_Recruitment', '#CongNghe2024', '#TalentOS', '#TuyenDung4.0'].map(tag => (
                <span key={tag} className="px-4 py-1.5 bg-[#f2f3ff] text-[#424754] text-sm rounded-full font-medium">{tag}</span>
              ))}
            </div>
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-12 text-left">
            {/* Table of Contents */}
            <div className="bg-white p-8 rounded-2xl border border-[#c2c6d6]/10 shadow-sm">
              <h4 className="font-headline font-bold text-lg text-[#131b2e] mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#0058be]">list_alt</span>
                Mục lục bài viết
              </h4>
              <ul className="space-y-4 text-sm text-[#424754]">
                <li className="hover:text-[#0058be] transition-colors cursor-pointer flex gap-3">
                  <span className="text-[#0058be] font-bold">01.</span>
                  Tự động hóa sàng lọc hồ sơ
                </li>
                <li className="hover:text-[#0058be] transition-colors cursor-pointer flex gap-3">
                  <span className="text-[#0058be] font-bold">02.</span>
                  Phỏng vấn ảo & AI
                </li>
                <li className="ml-8 hover:text-[#0058be] transition-colors cursor-pointer list-disc">
                  Đánh giá kỹ năng mềm qua AI
                </li>
                <li className="hover:text-[#0058be] transition-colors cursor-pointer flex gap-3">
                  <span className="text-[#0058be] font-bold">03.</span>
                  Tương lai ngành nhân sự
                </li>
              </ul>
            </div>

            {/* Newsletter Card */}
            <div className="bg-[#2170e4] p-8 rounded-2xl text-white relative overflow-hidden group">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
              <h4 className="font-headline font-bold text-xl mb-3 relative z-10">Bản tin Tài năng AI</h4>
              <p className="text-sm opacity-90 mb-6 relative z-10 leading-relaxed">
                Cập nhật những xu hướng công nghệ nhân sự mới nhất hàng tuần vào hộp thư của bạn.
              </p>
              <form className="space-y-3 relative z-10">
                <input className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 text-sm outline-none" placeholder="Email của bạn..." type="email"/>
                <button className="w-full py-3 bg-white text-[#0058be] font-bold rounded-xl hover:bg-[#faf8ff] transition-colors shadow-lg">Đăng ký ngay</button>
              </form>
              <p className="text-[10px] mt-4 opacity-70 italic relative z-10 text-center">Không spam. Bạn có thể hủy bất kỳ lúc nào.</p>
            </div>

            {/* Related Posts */}
            <div className="space-y-6">
              <h4 className="font-headline font-bold text-lg text-[#131b2e]">Bài viết liên quan</h4>
              {[
                { title: 'Xây dựng văn hóa doanh nghiệp trong kỷ nguyên số', date: '12/05', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCMH70qD0eui35qa0Ev0US_NsTvZL6P9ayZb5H2sUaH4Vfaa0cmb8bZXPnNwD9DuMO_wyXlzf3E9BZArQMyqI4gnKjgpTBKp-TLl2BjZm-GjKM9eO7ngchzypomsl6fTXEvtFDtPeCAgoVzx_cbq9MphmVSvNSBe5IiKBGMubJj29sL2mRBL3HNbKMFySrC7heqfCFYjDmpsBXwKBk-xSkp4cdfTR8pCD007tklYGMSVeiPtvGsPSd19S6r-d1DxBhXpKCigevQEA_7' },
                { title: 'Tối ưu hóa phễu tuyển dụng bằng dữ liệu Analytics', date: '08/05', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCcgNkiLLLiX8Evs3FpLKH5OipZUIbg50ttMwV53Q7WlyFsP0OukHI9V-RZHUtjxYi7O3eRziiqVwn2gW38urPkzLIMsJFmrAxJyX96Vk22rdi9kenGS-M18EBG3lyhspR9G8kkyZfvzlO1bqABDcqh2X-_n9WGTCm-i5DmftaLtpWNKe191qMtc6z_umlFpSS704Z6fni-PVHjarsOZ_fdDf8uSEr1M1bAwhxBAoEGIg1WfauwmWwTPONyOCR7J71M_8vcjbXadMW' },
              ].map((post, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer text-left">
                  <div className="relative w-20 h-20 flex-shrink-0">
                    <Image fill className="rounded-xl object-cover" src={post.image} alt={post.title}/>
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-[#131b2e] group-hover:text-[#0058be] transition-colors line-clamp-2">{post.title}</h5>
                    <p className="text-xs text-[#424754] mt-2">5 phút đọc • {post.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#f2f3ff] bg-[#faf8ff] font-body text-sm text-left">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 py-12 max-w-7xl mx-auto gap-8">
          <div className="flex flex-col gap-4">
            <div className="font-headline font-bold text-lg text-[#0058be]">TalentOS</div>
            <p className="text-slate-500 max-w-xs">Nền tảng quản trị tài năng và tuyển dụng thông minh được vận hành bởi AI hàng đầu Việt Nam.</p>
          </div>
          <div className="flex gap-8">
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors" href="/privacy">Chính sách bảo mật</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors" href="/terms">Điều khoản dịch vụ</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-colors" href="/contact">Liên hệ</Link>
          </div>
          <div className="text-slate-500">
            © 2024 TalentOS. Tất cả quyền được bảo lưu.
          </div>
        </div>
      </footer>
    </div>
  );
}

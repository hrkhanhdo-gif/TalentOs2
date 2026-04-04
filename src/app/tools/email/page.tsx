'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function EmailAIPage() {
  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen text-left">
      {/* TopNavBar */}
      <nav className="bg-white/80 backdrop-blur-xl shadow-sm fixed top-0 w-full z-50 flex items-center justify-between px-8 h-16 max-w-full mx-auto font-headline tracking-tight border-b border-slate-100">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-[#0058be]">TalentOS</Link>
          <div className="hidden md:flex gap-6">
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-medium" href="/">Dashboard</Link>
            <Link className="text-[#0058be] font-bold border-b-2 border-[#0058be]" href="/tools/email">AI Email</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-medium" href="/tools">Công cụ</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-medium" href="/candidate">AI Recruiting</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-600 hover:bg-slate-50 transition-colors active:scale-95 duration-200">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="p-2 text-slate-600 hover:bg-slate-50 transition-colors active:scale-95 duration-200">
            <span className="material-symbols-outlined">settings</span>
          </button>
          <div className="h-8 w-8 rounded-full overflow-hidden border border-slate-200 bg-[#0058be]/10 flex items-center justify-center font-bold text-[#0058be] text-xs">
            MA
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16 px-6 max-w-7xl mx-auto min-h-screen text-left">
        {/* AI Banner Section */}
        <div className="mb-10 p-10 rounded-3xl bg-[#0058be] text-white flex items-center justify-between overflow-hidden relative shadow-xl shadow-blue-500/20">
          <div className="relative z-10 font-headline">
            <h1 className="text-3xl font-extrabold mb-3">Trợ lý viết Email AI</h1>
            <p className="text-white/80 max-w-2xl text-lg leading-relaxed font-body">Tối ưu hóa quy trình giao tiếp với ứng viên. AI của chúng tôi giúp bạn soạn thảo các email chuyên nghiệp, thân thiện và hiệu quả chỉ trong vài giây.</p>
          </div>
          <div className="hidden lg:block relative z-10 font-headline">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">AI Precision Engine</span>
            </div>
          </div>
          <div className="absolute right-0 top-0 w-80 h-80 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar: Templates & History */}
          <aside className="lg:col-span-3 space-y-6 order-2 lg:order-1 font-body text-left">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-headline font-bold text-sm text-[#131b2e] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#0058be] text-lg">history</span>
                Lịch sử gần đây
              </h3>
              <div className="space-y-3 font-body">
                <div className="p-3 bg-[#faf8ff] rounded-xl hover:bg-[#f2f3ff] transition-all cursor-pointer group">
                  <p className="text-xs font-semibold text-[#131b2e] truncate">Thư mời phỏng vấn - Nguyễn An</p>
                  <p className="text-[10px] text-slate-400 mt-1">2 giờ trước</p>
                </div>
                <div className="p-3 bg-[#f2f3ff] rounded-xl hover:bg-[#e2e7ff] transition-all cursor-pointer group border border-[#0058be]/10">
                  <p className="text-xs font-semibold text-[#0058be] truncate">Thư từ chối - Trần Bình</p>
                  <p className="text-[10px] text-[#0058be]/60 mt-1">Hôm qua</p>
                </div>
                <div className="p-3 bg-[#faf8ff] rounded-xl hover:bg-[#f2f3ff] transition-all cursor-pointer group">
                  <p className="text-xs font-semibold text-[#131b2e] truncate">Thư cảm ơn - HR Summit</p>
                  <p className="text-[10px] text-slate-400 mt-1">3 ngày trước</p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-left">
              <h3 className="font-headline font-bold text-sm text-[#131b2e] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#924700] text-lg">auto_awesome_motion</span>
                Mẫu gợi ý AI
              </h3>
              <div className="space-y-2">
                <button className="w-full text-left px-3 py-2 text-xs font-medium text-[#424754] hover:bg-[#faf8ff] rounded-lg transition-colors">Onboarding ứng viên mới</button>
                <button className="w-full text-left px-3 py-2 text-xs font-medium text-[#424754] hover:bg-[#faf8ff] rounded-lg transition-colors">Thông báo dời lịch phỏng vấn</button>
                <button className="w-full text-left px-3 py-2 text-xs font-medium text-[#424754] hover:bg-[#faf8ff] rounded-lg transition-colors">Yêu cầu bổ sung hồ sơ</button>
                <button className="w-full text-left px-3 py-2 text-xs font-medium text-[#424754] hover:bg-[#faf8ff] rounded-lg transition-colors">Thư mời nhận việc (Offer)</button>
              </div>
            </div>
          </aside>

          {/* Main Content Area: Input & Output */}
          <div className="lg:col-span-9 space-y-8 order-1 lg:order-2 text-left">
            {/* Input Configuration Card */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 font-body text-left">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-[#0058be]/5 flex items-center justify-center text-[#0058be] group transition-all hover:bg-[#0058be] hover:text-white">
                  <span className="material-symbols-outlined">edit_note</span>
                </div>
                <div className="font-headline">
                  <h2 className="font-bold text-lg text-[#131b2e]">Cấu hình Email</h2>
                  <p className="text-xs text-slate-400">Điền thông tin để AI bắt đầu soạn thảo</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest font-headline">Loại Email</label>
                    <select className="w-full bg-[#faf8ff] border-slate-100 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-[#0058be]/10 focus:border-[#0058be] outline-none transition-all text-[#131b2e]">
                      <option>Thư mời phỏng vấn</option>
                      <option>Thư cảm ơn sau phỏng vấn</option>
                      <option>Thư từ chối ứng viên</option>
                      <option>Thư mời nhận việc (Offer Letter)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest font-headline font-bold">Tông giọng</label>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2.5 px-3 bg-[#0058be] text-white rounded-full text-xs font-bold font-headline shadow-md shadow-blue-500/20 transition-all">Chuyên nghiệp</button>
                      <button className="flex-1 py-2.5 px-3 bg-[#faf8ff] text-[#424754] rounded-full text-xs font-semibold font-headline hover:bg-[#f2f3ff] transition-all">Thân thiện</button>
                      <button className="flex-1 py-2.5 px-3 bg-[#faf8ff] text-[#424754] rounded-full text-xs font-semibold font-headline hover:bg-[#f2f3ff] transition-all">Trang trọng</button>
                    </div>
                  </div>
                </div>
                <div className="space-y-4 text-left">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest font-headline font-bold">Thông tin từ khóa</label>
                    <div className="space-y-3">
                      <input className="w-full bg-[#faf8ff] border-slate-100 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-[#0058be]/10 focus:border-[#0058be] outline-none transition-all text-[#131b2e]" placeholder="Tên ứng viên (ví dụ: Nguyễn Văn A)" type="text"/>
                      <input className="w-full bg-[#faf8ff] border-slate-100 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-[#0058be]/10 focus:border-[#0058be] outline-none transition-all text-[#131b2e]" placeholder="Vị trí ứng tuyển (ví dụ: Senior UI Designer)" type="text"/>
                      <div className="flex gap-3">
                        <input className="w-1/2 bg-[#faf8ff] border-slate-100 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-[#0058be]/10 focus:border-[#0058be] outline-none transition-all text-[#131b2e]" placeholder="Thời gian" type="text"/>
                        <input className="w-1/2 bg-[#faf8ff] border-slate-100 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-[#0058be]/10 focus:border-[#0058be] outline-none transition-all text-[#131b2e]" placeholder="Tên công ty" type="text"/>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex justify-end">
                <button className="bg-[#0058be] hover:bg-[#2170e4] text-white px-10 py-3.5 rounded-full font-bold font-headline flex items-center gap-2 shadow-lg shadow-blue-500/25 hover:scale-[1.02] transition-all active:scale-95 outline-none">
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                  Tạo bản thảo AI
                </button>
              </div>
            </div>

            {/* AI Output Editor Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden font-body text-left">
              <div className="bg-[#faf8ff] p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-orange-400"></div>
                    <div className="w-3 h-3 rounded-full bg-[#0058be]/40"></div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 font-headline uppercase tracking-widest leading-none">BẢN THẢO AI TẠO</span>
                </div>
                <div className="flex gap-2">
                  <button className="p-1.5 hover:bg-[#f2f3ff] rounded text-slate-500 transition-colors">
                    <span className="material-symbols-outlined text-lg">content_copy</span>
                  </button>
                  <button className="p-1.5 hover:bg-[#f2f3ff] rounded text-slate-500 transition-colors">
                    <span className="material-symbols-outlined text-lg">share</span>
                  </button>
                </div>
              </div>
              <div className="p-10 text-[#131b2e] text-left">
                <div className="max-w-3xl mx-auto space-y-6">
                  <div className="border-b border-slate-100 pb-6">
                    <span className="text-[10px] font-bold text-slate-400 font-headline uppercase tracking-widest block mb-2 leading-none">Tiêu đề:</span>
                    <h3 className="font-headline font-bold text-xl text-[#131b2e]">Thư mời phỏng vấn - Vị trí Senior UI Designer tại TalentOS</h3>
                  </div>
                  <div className="font-body text-[#424754] leading-relaxed text-sm space-y-4">
                    <p>Chào <strong>Nguyễn Văn A</strong>,</p>
                    <p>Cảm ơn bạn đã quan tâm đến vị trí <strong>Senior UI Designer</strong> tại <strong>TalentOS</strong>. Chúng tôi đã xem xét kỹ hồ sơ của bạn và rất ấn tượng với những kinh nghiệm cũng như các dự án thiết kế mà bạn đã thực hiện.</p>
                    <p>Chúng tôi trân trọng mời bạn tham gia buổi phỏng vấn trực tiếp để cùng trao đổi sâu hơn về định hướng công việc cũng như tầm nhìn sản phẩm của TalentOS trong thời gian tới.</p>
                    <p><strong>Thông tin buổi phỏng vấn:</strong></p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Thời gian:</strong> 10:00 AM, Thứ Tư, ngày 25/10/2023</li>
                      <li><strong>Địa điểm:</strong> Tòa nhà Alpha, Quận 1, TP. HCM (hoặc qua Google Meet)</li>
                      <li><strong>Người phỏng vấn:</strong> Ms. Linh - Head of Design</li>
                    </ul>
                    <p>Vui lòng phản hồi email này để xác nhận sự có mặt của bạn hoặc đề xuất khung giờ khác phù hợp hơn.</p>
                    <p>Trân trọng,<br/><span className="font-headline font-bold text-[#0058be]">Đội ngũ tuyển dụng TalentOS</span></p>
                  </div>
                </div>
              </div>
              <div className="bg-[#faf8ff] p-6 flex flex-wrap gap-4 justify-center md:justify-end border-t border-slate-100 font-headline">
                <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-slate-200 text-[#424754] font-bold hover:bg-white transition-all outline-none">
                  <span className="material-symbols-outlined text-lg">edit</span>
                  Chỉnh sửa bằng tay
                </button>
                <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#131b2e] text-white font-bold shadow-lg shadow-slate-900/10 hover:opacity-90 transition-opacity outline-none">
                  <span className="material-symbols-outlined text-lg">copy_all</span>
                  Sao chép
                </button>
                <button className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-[#0058be] text-white font-bold shadow-lg shadow-blue-500/20 hover:scale-105 transition-transform active:scale-95 outline-none">
                  <span className="material-symbols-outlined text-lg">send</span>
                  Gửi ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white w-full py-16 border-t border-slate-100 font-body text-sm text-left">
        <div className="flex flex-col md:flex-row justify-between items-center px-12 gap-8 max-w-7xl mx-auto shadow-none">
          <div className="flex flex-col items-center md:items-start gap-3">
            <span className="font-headline font-bold text-[#0058be] text-lg">TalentOS</span>
            <p className="text-slate-400 font-medium leading-none">© 2024 TalentOS. Precision Recruitment AI.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 font-headline font-semibold">
            <Link className="text-slate-500 hover:text-[#0058be] transition-all opacity-80 hover:opacity-100" href="#">Privacy Policy</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-all opacity-80 hover:opacity-100" href="#">Terms of Service</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-all opacity-80 hover:opacity-100" href="#">Help Center</Link>
            <Link className="text-slate-500 hover:text-[#0058be] transition-all opacity-80 hover:opacity-100" href="#">API Documentation</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

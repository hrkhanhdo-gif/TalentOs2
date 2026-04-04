import Link from 'next/link';
import Image from 'next/image';

export default function Page() {
  return (
    <div className="bg-landing-surface font-body text-landing-on-surface antialiased overflow-x-hidden min-h-screen">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-landing-surface/80 backdrop-blur-xl shadow-sm shadow-landing-primary/5">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-5">
          <Link href="/" className="text-2xl font-black text-landing-primary tracking-tighter font-headline">TalentOS</Link>
          <div className="hidden md:flex items-center gap-8 font-headline font-semibold tracking-tight">
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/">Trang chủ</Link>
            <Link className="text-landing-primary border-b-2 border-landing-primary pb-1" href="/business">Doanh nghiệp</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/candidate">Ứng viên</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/tools">Công cụ</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/blog">Blog</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/contact">Liên hệ</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="px-5 py-2 text-landing-on-surface-variant font-semibold hover:bg-landing-primary/5 rounded-lg transition-all active:scale-95 text-center duration-150">Đăng nhập</Link>
            <Link href="/register" className="bg-landing-primary text-landing-on-primary px-6 py-2.5 rounded-full font-bold shadow-lg shadow-landing-primary/20 hover:opacity-90 active:scale-95 transition-all duration-150 text-center">Bắt đầu ngay</Link>
          </div>
        </div>
      </nav>

      <main className="pt-24">
        {/* Hero Intro Section */}
        <section className="max-w-7xl mx-auto px-8 py-20 lg:py-32 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 text-left relative z-10">
            <span className="inline-block px-4 py-1.5 bg-landing-primary-fixed text-landing-on-primary-fixed-variant rounded-full text-sm font-bold tracking-wide animate-fade-in shadow-sm">DÀNH CHO DOANH NGHIỆP</span>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-landing-on-surface font-headline">
              Giải pháp quản trị tuyển dụng <span className="bg-clip-text text-transparent bg-gradient-to-r from-landing-primary to-landing-primary-container">thông minh</span>.
            </h1>
            <p className="text-xl text-landing-on-surface-variant leading-relaxed max-w-lg font-medium">
              Kết hợp sức mạnh AI và quy trình quản trị ATS hiện đại để tối ưu hóa nguồn lực và tìm kiếm nhân tài phù hợp nhất cho doanh nghiệp của bạn.
            </p>
            <div className="flex flex-wrap gap-6 pt-4">
              <Link href="/register" className="bg-landing-primary text-landing-on-primary px-10 py-5 rounded-full font-bold text-lg shadow-2xl shadow-landing-primary/30 flex items-center gap-2 hover:translate-y-[-4px] transition-all transform active:scale-95">
                Đăng ký Demo
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
              <Link href="/contact" className="bg-landing-surface-container-highest text-landing-on-surface px-10 py-5 rounded-full font-bold text-lg hover:bg-landing-surface-container transition-all transform active:scale-95 shadow-sm">
                Liên hệ kinh doanh
              </Link>
            </div>
          </div>
          <div className="relative group">
            <div className="absolute -inset-10 bg-landing-primary/5 rounded-[4rem] blur-[100px] transition-opacity group-hover:opacity-100 opacity-70"></div>
            <div className="relative rounded-[2.5rem] overflow-hidden shadow-[0_48px_80px_-16px_rgba(0,88,190,0.2)] bg-white border border-white/50 backdrop-blur-sm p-4 transition-transform duration-700 group-hover:scale-[1.02]">
              <div className="absolute top-8 left-8 flex gap-2 z-10">
                <div className="w-3 h-3 rounded-full bg-red-400 shadow-lg"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400 shadow-lg"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-lg"></div>
              </div>
              <img 
                alt="Dashboard Preview" 
                className="w-full h-auto rounded-[1.5rem]" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuArjeXkQBPbAjSoUSD9h1wvbzA4Utaualj0weIDDEJeRJxlo2Eifak924UixUZUswTWPwEe8VOoJUZynzy1e9kh8MkviYJe7cogT67lharVoVqiOZB6YxDVyRoZmSWFhZRXd4iPpOHg-dYS1ROYLnNBW5fSBIf9k-LCqtugQJSTdE9S4s4c6lmYzrC3GkjhfWUOzYyQS2dacIZUAA2ETtKdu7pB171Q5js-wRIDbCm8DYaYKCPc-Bqk1pS5oUuIwvm5W-yTxpiYuid1" 
              />
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="bg-landing-surface-container-low/50 py-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-landing-primary/5 rounded-full blur-[120px] -mr-96 -mt-96"></div>
          <div className="max-w-7xl mx-auto px-8 relative z-10">
            <div className="text-center mb-20 space-y-6">
              <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight font-headline text-landing-on-surface">Thách thức trong tuyển dụng hiện nay</h2>
              <p className="text-lg text-landing-on-surface-variant max-w-2xl mx-auto font-medium">Việc tìm kiếm ứng viên chất lượng không chỉ tốn thời gian mà còn dễ gặp phải sai sót nếu thực hiện thủ công.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-10">
              <div className="p-10 bg-landing-surface-container-lowest rounded-[2rem] space-y-6 shadow-xl shadow-landing-primary/5 border border-transparent hover:border-landing-primary/10 transition-all duration-300 group">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all transform group-hover:scale-110 duration-300 shadow-sm">
                  <span className="material-symbols-outlined text-3xl">timer_off</span>
                </div>
                <h3 className="text-2xl font-bold font-headline text-landing-on-surface">Lãng phí thời gian</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Mất hàng giờ đồng hồ mỗi ngày chỉ để đọc lướt qua hàng trăm CV không phù hợp, làm giảm hiệu suất làm việc.</p>
              </div>
              <div className="p-10 bg-landing-surface-container-lowest rounded-[2rem] space-y-6 shadow-xl shadow-landing-primary/5 border border-transparent hover:border-landing-primary/10 transition-all duration-300 group">
                <div className="w-16 h-16 bg-landing-primary/5 text-landing-primary rounded-2xl flex items-center justify-center group-hover:bg-landing-primary group-hover:text-white transition-all transform group-hover:scale-110 duration-300 shadow-sm">
                  <span className="material-symbols-outlined text-3xl">person_search</span>
                </div>
                <h3 className="text-2xl font-bold font-headline text-landing-on-surface">Bỏ lỡ nhân tài</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Hệ thống lọc thủ công thường bỏ sót những ứng viên tiềm năng do thiếu sự phân tích chuyên sâu về năng lực.</p>
              </div>
              <div className="p-10 bg-landing-surface-container-lowest rounded-[2rem] space-y-6 shadow-xl shadow-landing-primary/5 border border-transparent hover:border-landing-primary/10 transition-all duration-300 group">
                <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all transform group-hover:scale-110 duration-300 shadow-sm">
                  <span className="material-symbols-outlined text-3xl">analytics</span>
                </div>
                <h3 className="text-2xl font-bold font-headline text-landing-on-surface">Dữ liệu rời rạc</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Thông tin ứng viên nằm rải rác ở nhiều nơi, khó theo dõi hiệu quả, đo lường và lập báo cáo quản trị.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Solution Banner */}
        <section className="py-40">
          <div className="max-w-7xl mx-auto px-8">
            <div className="bg-landing-primary rounded-[4rem] p-16 lg:p-24 text-landing-on-primary flex flex-col lg:flex-row items-center gap-16 overflow-hidden relative shadow-[0_48px_80px_-16px_rgba(0,88,190,0.3)]">
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/10 to-transparent pointer-events-none blur-3xl opacity-50"></div>
              <div className="flex-1 space-y-8 z-10 text-left">
                <h2 className="text-5xl lg:text-7xl font-extrabold tracking-tighter leading-tight font-headline">TalentOS ATS + AI: <br /> Tự động hóa 80% quy trình</h2>
                <p className="text-2xl text-landing-primary-fixed opacity-90 max-w-xl font-medium">Giải pháp toàn diện giúp HR chuyển dịch từ các thao tác thủ công sang tư duy chiến lược nhờ sự hỗ trợ của trí tuệ nhân tạo.</p>
                <ul className="space-y-6 pt-6">
                  <li className="flex items-center gap-4 text-xl font-medium">
                    <span className="material-symbols-outlined text-landing-primary-fixed bg-white/10 p-2 rounded-full">check_circle</span>
                    <span>Tiết kiệm 20+ giờ mỗi tuần cho đội ngũ tuyển dụng</span>
                  </li>
                  <li className="flex items-center gap-4 text-xl font-medium">
                    <span className="material-symbols-outlined text-landing-primary-fixed bg-white/10 p-2 rounded-full">check_circle</span>
                    <span>Tăng tỷ lệ ứng viên phù hợp lên 65%</span>
                  </li>
                </ul>
              </div>
              <div className="lg:w-1/3 bg-white/10 backdrop-blur-xl p-10 rounded-[3rem] border border-white/20 z-10 shadow-2xl">
                <div className="text-center space-y-4">
                  <div className="text-7xl font-black tracking-tighter">80%</div>
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-landing-primary-fixed opacity-80">Tốc độ lọc CV</div>
                </div>
                <hr className="my-10 border-white/20" />
                <div className="text-center space-y-4">
                  <div className="text-7xl font-black tracking-tighter">45%</div>
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-landing-primary-fixed opacity-80">Giảm chi phí tuyển dụng</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Modules Section */}
        <section className="bg-landing-surface-container-lowest py-32">
          <div className="max-w-7xl mx-auto px-8">
            <div className="mb-20 text-left space-y-4">
              <h2 className="text-4xl font-extrabold tracking-tight font-headline text-landing-on-surface">Các phân hệ quản trị mạnh mẽ</h2>
              <p className="text-xl text-landing-on-surface-variant font-medium">Hệ sinh thái công cụ hỗ trợ xuyên suốt vòng đời tuyển dụng.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-8 bg-landing-surface-container-low p-10 rounded-[2.5rem] border border-landing-outline-variant/5 shadow-sm flex flex-col justify-between min-h-[400px] group overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-landing-primary/5 rounded-full blur-[60px] -mr-32 -mt-32"></div>
                <div className="text-left relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-landing-primary/10 flex items-center justify-center text-landing-primary mb-6">
                    <span className="material-symbols-outlined text-4xl">view_kanban</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-4 font-headline text-landing-on-surface text-left">Pipeline (Kanban)</h3>
                  <p className="text-landing-on-surface-variant text-lg max-w-lg">Theo dõi hành trình ứng viên từ lúc nộp hồ sơ đến khi Onboarding một cách trực quan bằng giao diện kéo thả hiện đại.</p>
                </div>
                <div className="mt-12 flex gap-4 overflow-hidden opacity-40 select-none relative z-10">
                  <div className="bg-white p-6 rounded-2xl min-w-[220px] shadow-sm border border-slate-100 font-bold text-center">Mới ứng tuyển</div>
                  <div className="bg-white p-6 rounded-2xl min-w-[220px] shadow-sm border border-slate-100 font-bold text-center">Sơ loại CV</div>
                  <div className="bg-white p-6 rounded-2xl min-w-[220px] shadow-sm border border-slate-100 font-bold text-center">Phỏng vấn</div>
                </div>
              </div>
              <div className="md:col-span-4 bg-landing-primary-container p-10 rounded-[2.5rem] text-landing-on-primary flex flex-col justify-center text-center shadow-xl shadow-landing-primary/10 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-landing-primary/20 to-transparent"></div>
                <div className="relative z-10">
                  <span className="material-symbols-outlined text-6xl mb-8 transform transition-transform group-hover:scale-110 duration-300">description</span>
                  <h3 className="text-3xl font-bold mb-4 font-headline">Quản lý CV</h3>
                  <p className="text-lg opacity-80 leading-relaxed font-medium">Kho lưu trữ hồ sơ tập trung, tìm kiếm thông minh bằng từ khóa AI và kỹ năng cốt lõi.</p>
                </div>
              </div>
              <div className="md:col-span-4 bg-landing-surface-container-high p-10 rounded-[2.5rem] flex flex-col text-left border border-landing-outline-variant/10 shadow-sm hover:shadow-xl transition-all duration-300">
                <span className="material-symbols-outlined text-landing-primary text-4xl mb-6">campaign</span>
                <h3 className="text-2xl font-bold mb-3 font-headline text-landing-on-surface">Quản lý tin tuyển dụng</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Đăng tin đa nền tảng chỉ với 1 click và quản lý hiệu quả ngân sách quảng cáo.</p>
              </div>
              <div className="md:col-span-4 bg-landing-surface-container-high p-10 rounded-[2.5rem] flex flex-col text-left border border-landing-outline-variant/10 shadow-sm hover:shadow-xl transition-all duration-300">
                <span className="material-symbols-outlined text-landing-primary text-4xl mb-6">event_available</span>
                <h3 className="text-2xl font-bold mb-3 font-headline text-landing-on-surface">Theo dõi phỏng vấn</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Đồng bộ lịch biểu, gửi lời mời tự động và ghi chú trực tiếp trong buổi phỏng vấn.</p>
              </div>
              <div className="md:col-span-4 bg-landing-surface-container-high p-10 rounded-[2.5rem] flex flex-col text-left border border-landing-outline-variant/10 shadow-sm hover:shadow-xl transition-all duration-300">
                <span className="material-symbols-outlined text-landing-primary text-4xl mb-6">bar_chart</span>
                <h3 className="text-2xl font-bold mb-3 font-headline text-landing-on-surface">Báo cáo & Phân tích</h3>
                <p className="text-landing-on-surface-variant leading-relaxed">Hệ thống báo cáo chuyên sâu về hiệu quả nguồn, thời gian và chi phí tuyển dụng.</p>
              </div>
            </div>
          </div>
        </section>

        {/* AI Features */}
        <section className="py-32 bg-landing-on-surface text-landing-on-primary rounded-[4rem] mx-4 lg:mx-8 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-landing-primary/10 rounded-full blur-[140px] -mr-96 -mt-96"></div>
          <div className="max-w-7xl mx-auto px-8 relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-end mb-20 gap-10">
              <div className="space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-landing-tertiary-container/30 text-landing-on-tertiary-fixed rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-sm backdrop-blur-md">Powered by TalentAI</div>
                <h2 className="text-5xl lg:text-7xl font-extrabold tracking-tight font-headline">Trí tuệ nhân tạo dẫn dắt</h2>
              </div>
              <p className="text-landing-outline-variant max-w-sm text-left text-lg font-medium opacity-80">Đưa việc tuyển dụng lên một tầm cao mới với những tính năng AI đột phá được tích hợp sâu.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
              <div className="space-y-8 p-8 rounded-[2.5rem] hover:bg-white/5 transition-all group duration-300 cursor-default border border-transparent hover:border-white/10">
                <div className="w-16 h-16 bg-landing-tertiary rounded-2xl flex items-center justify-center transform transition-transform group-hover:rotate-12 duration-300 shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl">filter_alt</span>
                </div>
                <h3 className="text-2xl font-bold font-headline">Lọc CV thông minh</h3>
                <p className="text-landing-outline-variant text-[16px] leading-relaxed opacity-90">AI tự động phân tích kỹ năng, kinh nghiệm và tính cách để chấm điểm độ phù hợp của hồ sơ so với yêu cầu công việc.</p>
              </div>
              <div className="space-y-8 p-8 rounded-[2.5rem] hover:bg-white/5 transition-all group duration-300 cursor-default border border-transparent hover:border-white/10">
                <div className="w-16 h-16 bg-landing-tertiary rounded-2xl flex items-center justify-center transform transition-transform group-hover:rotate-12 duration-300 shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl">psychology</span>
                </div>
                <h3 className="text-2xl font-bold font-headline">Gợi ý ứng viên</h3>
                <p className="text-landing-outline-variant text-[16px] leading-relaxed opacity-90">Tự động tìm kiếm và chủ động đề xuất các ứng viên tiềm năng từ mạng lưới dữ liệu rộng lớn phù hợp với JD của bạn.</p>
              </div>
              <div className="space-y-8 p-8 rounded-[2.5rem] hover:bg-white/5 transition-all group duration-300 cursor-default border border-transparent hover:border-white/10">
                <div className="w-16 h-16 bg-landing-tertiary rounded-2xl flex items-center justify-center transform transition-transform group-hover:rotate-12 duration-300 shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl">smart_toy</span>
                </div>
                <h3 className="text-2xl font-bold font-headline">AI Interviewer</h3>
                <p className="text-landing-outline-variant text-[16px] leading-relaxed opacity-90">Trợ lý ảo thực hiện phỏng vấn sơ loại, phân tích thái độ và kỹ năng ứng viên một cách khách quan qua video/audio.</p>
              </div>
              <div className="space-y-8 p-8 rounded-[2.5rem] hover:bg-white/5 transition-all group duration-300 cursor-default border border-transparent hover:border-white/10">
                <div className="w-16 h-16 bg-landing-tertiary rounded-2xl flex items-center justify-center transform transition-transform group-hover:rotate-12 duration-300 shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl">auto_fix_high</span>
                </div>
                <h3 className="text-2xl font-bold font-headline">Tự tạo JD (AI)</h3>
                <p className="text-landing-outline-variant text-[16px] leading-relaxed opacity-90">Chỉ cần cung cấp tên vị trí và yêu cầu cơ bản, AI sẽ soạn thảo bản mô tả công việc (JD) chuyên nghiệp và tối ưu SEO.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-32">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="text-4xl lg:text-5xl font-extrabold text-center mb-24 font-headline text-landing-on-surface">Quy trình triển khai 4 bước</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="relative p-10 bg-landing-surface-container-low rounded-[2.5rem] transition-all hover:bg-landing-surface-container-high group border border-landing-outline-variant/10 shadow-sm">
                <div className="text-6xl font-black text-landing-primary/5 absolute top-8 right-8 transition-colors group-hover:text-landing-primary/10">01</div>
                <h4 className="font-bold text-2xl mb-4 font-headline text-landing-on-surface text-left">Đăng ký & Cấu hình</h4>
                <p className="text-landing-on-surface-variant text-lg leading-relaxed text-left">Thiết lập bộ nhận diện thương hiệu và quy trình HRM riêng biệt cho doanh nghiệp của bạn.</p>
              </div>
              <div className="relative p-10 bg-landing-surface-container-low rounded-[2.5rem] transition-all hover:bg-landing-surface-container-high group border border-landing-outline-variant/10 shadow-sm">
                <div className="text-6xl font-black text-landing-primary/5 absolute top-8 right-8 transition-colors group-hover:text-landing-primary/10">02</div>
                <h4 className="font-bold text-2xl mb-4 font-headline text-landing-on-surface text-left">Đăng tuyển & Thu hút</h4>
                <p className="text-landing-on-surface-variant text-lg leading-relaxed text-left">Tạo tin tuyển dụng thu hút ứng viên và tự động phân phối đến các job boards tiềm năng.</p>
              </div>
              <div className="relative p-10 bg-landing-surface-container-low rounded-[2.5rem] transition-all hover:bg-landing-surface-container-high group border border-landing-outline-variant/10 shadow-sm">
                <div className="text-6xl font-black text-landing-primary/5 absolute top-8 right-8 transition-colors group-hover:text-landing-primary/10">03</div>
                <h4 className="font-bold text-2xl mb-4 font-headline text-landing-on-surface text-left">Lọc & Phỏng vấn</h4>
                <p className="text-landing-on-surface-variant text-lg leading-relaxed text-left">Sử dụng AI thông minh để sàng lọc hồ sơ và quản lý lịch trình các vòng phỏng vấn tập trung.</p>
              </div>
              <div className="relative p-10 bg-landing-surface-container-low rounded-[2.5rem] transition-all hover:bg-landing-surface-container-high group border border-landing-outline-variant/10 shadow-sm">
                <div className="text-6xl font-black text-landing-primary/5 absolute top-8 right-8 transition-colors group-hover:text-landing-primary/10">04</div>
                <h4 className="font-bold text-2xl mb-4 font-headline text-landing-on-surface text-left">Tuyển chọn & Onboard</h4>
                <p className="text-landing-on-surface-variant text-lg leading-relaxed text-left">Gửi lời mời nhận việc (Offer Letter) và hoàn tất các thủ tục tiếp nhận nhân sự mới dễ dàng.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 mb-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-landing-primary-container/10 -z-10 rounded-[4rem] mx-4 lg:mx-8"></div>
          <div className="max-w-4xl mx-auto px-8 text-center space-y-10 py-16">
            <h2 className="text-5xl lg:text-7xl font-extrabold tracking-tight font-headline text-landing-on-surface leading-tight">Sẵn sàng nâng tầm đội ngũ?</h2>
            <p className="text-2xl text-landing-on-surface-variant max-w-2xl mx-auto font-medium">Bắt đầu trải nghiệm nền tảng quản trị nhân tài thông minh hàng đầu ngay hôm nay để tối phá rào cản tuyển dụng.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 font-bold">
              <Link href="/register" className="bg-landing-primary text-landing-on-primary px-12 py-6 rounded-full font-bold text-xl shadow-2xl shadow-landing-primary/30 text-center hover:-translate-y-1 transition-all active:scale-95 transform">Đăng ký trải nghiệm miễn phí</Link>
              <Link href="/contact" className="bg-white text-landing-on-surface border border-landing-outline-variant/20 px-12 py-6 rounded-full font-bold text-xl hover:bg-landing-surface-container transition-all text-center active:scale-95 transform shadow-sm">Xem bảng giá & Liên hệ</Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-landing-surface w-full rounded-t-[3rem] border-t border-landing-outline-variant/10 font-body relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-landing-primary/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-16 px-12 py-24 w-full max-w-7xl mx-auto relative z-10">
          <div className="col-span-2 md:col-span-1 space-y-8">
            <div className="text-3xl font-black text-landing-primary font-headline tracking-tighter">TalentOS</div>
            <p className="text-landing-on-surface-variant text-base leading-relaxed max-w-xs font-medium">Nền tảng tuyển dụng thông minh khởi tạo bởi AI, đồng hành cùng sự nghiệp của bạn.</p>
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
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Sản phẩm</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/business"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Hệ thống ATS</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/candidate#ai-interview"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> AI Interviewer</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/tools/cv"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> CV Optimizer</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/pricing"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Bảng giá</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Công ty</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/about"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Về chúng tôi</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/jobs"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Tuyển dụng</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/blog"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Blog tin tức</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/contact"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Liên hệ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-landing-on-surface mb-8 text-lg font-headline">Hỗ trợ</h4>
            <ul className="space-y-4 text-base">
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/help"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Trung tâm trợ giúp</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/terms"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Điều khoản dịch vụ</Link></li>
              <li><Link className="text-landing-on-surface-variant hover:text-landing-primary transition-all flex items-center gap-2 group" href="/privacy"><div className="w-1 h-1 bg-landing-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></div> Chính sách bảo mật</Link></li>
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

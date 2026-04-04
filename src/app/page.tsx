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
            <Link className="text-landing-primary border-b-2 border-landing-primary pb-1" href="/">Trang chủ</Link>
            <Link className="text-landing-on-surface-variant hover:text-landing-primary transition-colors" href="/business">Doanh nghiệp</Link>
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

      <main className="pt-24 font-body">
        {/* Hero Section */}
        <section className="relative px-8 pt-20 pb-32 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 opacity-30">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-landing-primary-container rounded-full blur-[140px]"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-landing-tertiary-fixed rounded-full blur-[120px]"></div>
          </div>
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-landing-surface-container-high text-landing-primary font-semibold text-sm mb-8 animate-fade-in shadow-sm">
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              Đột phá tuyển dụng cùng AI Intelligence
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-landing-on-surface mb-8 leading-[1.1] font-headline">
              Nền tảng tuyển dụng <span className="bg-clip-text text-transparent bg-gradient-to-r from-landing-primary to-landing-primary-container">AI tất-cả-trong-một</span>
            </h1>
            <p className="text-xl text-landing-on-surface-variant max-w-2xl mx-auto leading-relaxed mb-12 font-body font-medium">
              Hợp nhất ATS cho doanh nghiệp và công cụ sự nghiệp cho ứng viên trên một hệ điều hành nhân tài thông minh.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/register" className="w-full sm:w-auto px-10 py-5 bg-landing-primary text-landing-on-primary font-bold rounded-full shadow-2xl shadow-landing-primary/30 hover:-translate-y-1 transition-all text-center text-lg">
                Đăng ký Demo
              </Link>
              <Link href="/tools" className="w-full sm:w-auto px-10 py-5 bg-landing-surface-container-lowest text-landing-primary font-bold border border-landing-outline-variant/30 rounded-full hover:bg-landing-surface-container transition-all text-center text-lg shadow-sm">
                Sử dụng công cụ miễn phí
              </Link>
            </div>
          </div>
        </section>

        {/* Product Preview */}
        <section className="px-8 -mt-16 mb-40">
          <div className="max-w-6xl mx-auto bg-landing-surface-container-lowest p-6 rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,88,190,0.15)] border border-white backdrop-blur-sm">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 aspect-[16/9] shadow-inner ring-1 ring-white/10">
              <img 
                className="w-full h-full object-cover opacity-90 transition-transform duration-1000 hover:scale-105" 
                alt="Modern recruitment dashboard interface with AI data visualization" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDHd64sll156-Y1dlx_r-25uKxsDy8P-E7wBr-e7lKzhe9ZUZleax-lHSYlE67aszTXYXt1LQNIBAqoIcQZZ4UXjpkwRYP9evK-U1-l2fg5Im-8Gb0afQfJESrPmRfQuZuQI9PDXhKUzShCc4o6JwInHRvRIys1Xec4OpZ1zO15czsLJHBQs_FW0xwMSY3IIUlLtG7lTzy0gDFmQckolqMKeFpUNeu0Vqlp3puZTmyYOJERG88SVM0R_FlqbwInm3D4zMdJXy6YPHxk" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
              <div className="absolute top-8 left-8 flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              </div>
              <div className="absolute bottom-8 left-8 right-8 flex items-center justify-between">
                <div className="flex gap-4">
                  <div className="h-3 w-20 rounded-full bg-white/20"></div>
                  <div className="h-3 w-12 rounded-full bg-white/10"></div>
                </div>
                <div className="flex -space-x-3">
                  <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-blue-400 shadow-xl"></div>
                  <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-purple-400 shadow-xl"></div>
                  <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-emerald-400 shadow-xl"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition */}
        <section className="px-8 py-32 bg-landing-surface-container-low/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-landing-primary/5 rounded-full blur-[100px] -mr-96 -mt-96"></div>
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-landing-on-surface mb-6 font-headline">Giá trị cốt lõi của TalentOS</h2>
              <p className="text-lg text-landing-on-surface-variant font-body max-w-2xl mx-auto">Tối ưu hóa mọi điểm chạm trong hành trình nhân sự với công nghệ AI hàng đầu.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Card 1 */}
              <Link href="/business" className="group p-8 bg-landing-surface-container-lowest rounded-[2.5rem] hover:shadow-2xl hover:shadow-landing-primary/10 transition-all duration-300 border border-transparent hover:border-landing-primary/10">
                <div className="w-16 h-16 rounded-2xl bg-landing-primary/10 flex items-center justify-center text-landing-primary mb-8 group-hover:bg-landing-primary group-hover:text-white transition-all transform group-hover:scale-110 duration-300">
                  <span className="material-symbols-outlined text-3xl">corporate_fare</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 font-headline">Hệ thống ATS</h3>
                <p className="text-landing-on-surface-variant text-base leading-relaxed">Quản lý tuyển dụng chuyên nghiệp, tập trung dữ liệu ứng viên thông minh.</p>
              </Link>
              {/* Card 2 */}
              <Link href="/tools" className="group p-8 bg-landing-surface-container-lowest rounded-[2.5rem] hover:shadow-2xl hover:shadow-landing-primary/10 transition-all duration-300 border border-transparent hover:border-landing-primary/10">
                <div className="w-16 h-16 rounded-2xl bg-landing-tertiary-fixed flex items-center justify-center text-landing-on-tertiary-fixed mb-8 group-hover:bg-landing-tertiary group-hover:text-white transition-all transform group-hover:scale-110 duration-300">
                  <span className="material-symbols-outlined text-3xl">psychology</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 font-headline">Công cụ AI</h3>
                <p className="text-landing-on-surface-variant text-base leading-relaxed">Tối ưu hóa CV và phỏng vấn tự động với trợ lý AI thế hệ mới.</p>
              </Link>
              {/* Card 3 */}
              <Link href="/candidate" className="group p-8 bg-landing-surface-container-lowest rounded-[2.5rem] hover:shadow-2xl hover:shadow-landing-primary/10 transition-all duration-300 border border-transparent hover:border-landing-primary/10">
                <div className="w-16 h-16 rounded-2xl bg-landing-secondary-container flex items-center justify-center text-landing-on-secondary-container mb-8 group-hover:bg-landing-secondary group-hover:text-white transition-all transform group-hover:scale-110 duration-300">
                  <span className="material-symbols-outlined text-3xl">person_celebrate</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 font-headline">Công cụ Ứng viên</h3>
                <p className="text-landing-on-surface-variant text-base leading-relaxed">Lộ trình phát triển sự nghiệp cá nhân hóa dựa trên năng lực thực tế.</p>
              </Link>
              {/* Card 4 */}
              <div className="group p-8 bg-landing-surface-container-lowest rounded-[2.5rem] hover:shadow-2xl hover:shadow-landing-primary/10 transition-all duration-300 border border-transparent hover:border-landing-primary/10 cursor-default">
                <div className="w-16 h-16 rounded-2xl bg-landing-surface-container-highest flex items-center justify-center text-landing-primary mb-8 group-hover:bg-landing-primary group-hover:text-white transition-all transform group-hover:scale-110 duration-300">
                  <span className="material-symbols-outlined text-3xl">bolt</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 font-headline">Tự động hóa</h3>
                <p className="text-landing-on-surface-variant text-base leading-relaxed">Quy trình tinh gọn, giảm 70% thời gian xử lý hồ sơ lặp lại.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Split Section */}
        <section className="px-8 py-40">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* For Enterprises */}
            <div className="relative group overflow-hidden rounded-[3.5rem] min-h-[500px] flex flex-col justify-end p-12 text-on-primary">
              <img 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt="Professional business team collaborating in a modern office" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvyfqiwItwDjuzwuiSHnts9CQZCCfphyZPw8It2TZ44AcXodiOHJ_GetVbY3FNa2GQmeAOiu9b_plf_9IceWMfv3YdjGzG9pc8AxeZ4ISxKbrOOVcPNBqMGxR_dIy1_EbKt1JAdxvFx3_r34fWVjXXQ3rnwciUABawjjtkWVZ2EkUFaYCcrk1_b7pdrf7Odox8XsBHVLD-JDgWAw47Q3wfkxzACHReOfCFz6kBfnbbSFRiXW-pyNTB3fEJw3cwZ-LcVBeMGtQFyHy5" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-landing-primary/95 via-landing-primary/40 to-transparent"></div>
              <div className="relative z-10">
                <span className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-widest mb-6 inline-block">B2B SaaS</span>
                <h3 className="text-5xl font-black mb-6 font-headline leading-tight">Dành cho Doanh nghiệp</h3>
                <p className="text-xl text-landing-primary-fixed mb-10 max-w-md font-medium">Nâng cấp quy trình HR với trí tuệ nhân tạo, tối ưu hóa chi phí và chất lượng nhân sự đầu vào.</p>
                <Link href="/business" className="flex items-center gap-3 font-bold text-xl group/btn transition-all">
                  Tìm hiểu thêm 
                  <span className="material-symbols-outlined transition-transform group-hover/btn:translate-x-3 bg-white/20 p-2 rounded-full">arrow_forward</span>
                </Link>
              </div>
            </div>
            {/* For Candidates */}
            <div className="relative group overflow-hidden rounded-[3.5rem] min-h-[500px] flex flex-col justify-end p-12 text-landing-on-surface">
              <img 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt="Confident professional candidate focusing on digital career tools" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDls1_Sn6oOZog1CdiXy5XC4xy6Reel0VuhvYRorPWMioAc6VluFoTHDIK9sP0oGrUADrx-R0egxRQNNShs_f-fIoWl33j7O8abWpGSPfndKBzDqVv4eaUZol7-WI3DFQNyfDd0BzzQahYm9-NtR-osW9tDf83PFZMygnyE7urr-6kjcVRG6n7kPpzVPRZ0AB3huCUc9xU0rDoGllZ9yBWHzTyqKMR2u8y5gkYWb9LQo4djzzhK27CPPoxBxFJTqdZ-IPFGK6gMPv0J" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-landing-surface-container-high/95 via-landing-surface-container-low/40 to-transparent"></div>
              <div className="relative z-10">
                <span className="px-4 py-1.5 rounded-full bg-landing-primary/10 text-landing-primary text-xs font-bold uppercase tracking-widest mb-6 inline-block">Career Growth</span>
                <h3 className="text-5xl font-black mb-6 font-headline leading-tight">Dành cho Ứng viên</h3>
                <p className="text-xl text-landing-on-surface-variant mb-10 max-w-md font-medium">Làm chủ sự nghiệp với các công cụ tối ưu CV, luyện phỏng vấn và kết nối việc làm mơ ước.</p>
                <Link href="/candidate" className="flex items-center gap-3 font-bold text-landing-primary text-xl group/btn transition-all">
                  Khám phá ngay 
                  <span className="material-symbols-outlined transition-transform group-hover/btn:translate-x-3 bg-landing-primary/10 p-2 rounded-full">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="px-8 pb-40">
          <div className="max-w-7xl mx-auto rounded-[4rem] bg-landing-primary relative overflow-hidden p-16 md:p-28 text-center shadow-3xl shadow-landing-primary/20">
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-[80px] -mr-48 -mt-48"></div>
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-landing-tertiary-container/30 rounded-full blur-[60px] -ml-24 -mb-24"></div>
            <h2 className="text-4xl md:text-6xl font-black text-landing-on-primary mb-10 relative z-10 font-headline leading-tight">Sẵn sàng nâng tầm nhân sự của bạn?</h2>
            <p className="text-landing-primary-fixed text-xl mb-16 max-w-2xl mx-auto relative z-10 font-medium">Tham gia cùng hơn 500+ doanh nghiệp hàng đầu đang sử dụng TalentOS để định hình tương lai đội ngũ.</p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center relative z-10 font-bold">
              <Link href="/register" className="px-12 py-6 bg-landing-surface-container-lowest text-landing-primary rounded-full hover:shadow-2xl transition-all active:scale-95 text-center text-xl shadow-xl">Bắt đầu miễn phí</Link>
              <Link href="/contact" className="px-12 py-6 bg-landing-primary-container text-white border border-white/20 rounded-full hover:bg-white/10 transition-all active:scale-95 text-center text-xl">Liên hệ kinh doanh</Link>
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
            <p className="text-landing-on-surface-variant text-base leading-relaxed max-w-xs">Nền tảng tuyển dụng thông minh khởi tạo bởi AI, đồng hành cùng sự nghiệp của bạn.</p>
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

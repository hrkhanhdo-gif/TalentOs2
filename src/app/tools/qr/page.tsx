'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

export default function QRCodePage() {
  const [qrValue, setQrValue] = useState('https://talentos.ai/job/frontend-developer');
  const [fgColor, setFgColor] = useState('#000000');
  const [size, setSize] = useState(256);
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'talentos-qr.png';
      link.href = url;
      link.click();
    }
  };

  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen text-left">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/20 shadow-sm flex justify-between items-center px-6 py-3 max-w-full mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-[#0058be] to-[#2170e4] bg-clip-text text-transparent font-headline tracking-tight">TalentOS</Link>
          <div className="hidden md:flex gap-6 items-center">
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline font-semibold" href="/">Dashboard</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline font-semibold" href="/candidate">AI Recruiting</Link>
            <Link className="text-[#0058be] border-b-2 border-[#0058be] pb-1 font-headline font-semibold" href="/tools">SEO Tools</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline font-semibold" href="/tools">Analytics</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#f2f3ff] rounded-full">
            <span className="material-symbols-outlined text-slate-400 text-sm">search</span>
            <input className="bg-transparent border-none focus:ring-0 text-sm w-40 outline-none" placeholder="Tìm kiếm công cụ..." type="text"/>
          </div>
          <button className="material-symbols-outlined p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-all">notifications</button>
          <button className="material-symbols-outlined p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-all">settings</button>
          <Link href="/register?plan=pro" className="bg-[#2170e4] text-white px-4 py-2 rounded-full font-semibold text-sm active:scale-95 duration-200 shadow-md">Upgrade Pro</Link>
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#d8e2ff] bg-[#0058be]/10 flex items-center justify-center font-bold text-[#0058be] text-xs">
            MA
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 text-left">
          <Link href="/tools" className="flex items-center gap-2 text-[#0058be] font-medium mb-2 w-fit">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span className="text-sm">Quay lại SEO Tools</span>
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#131b2e] font-headline">Tạo mã QR thông minh</h1>
          <p className="text-[#424754] mt-2 text-lg">Chuyển đổi URL, văn bản hoặc thông tin liên hệ thành mã QR thương hiệu chỉ trong vài giây.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Customization Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Content Input Card */}
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-left">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-[#0058be]/10 rounded-lg">
                  <span className="material-symbols-outlined text-[#0058be]">link</span>
                </div>
                <h2 className="text-xl font-bold font-headline">1. Nội dung mã QR</h2>
              </div>
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-semibold text-[#424754] mb-2 block font-headline">Nhập URL hoặc Văn bản</span>
                  <textarea 
                    className="w-full rounded-xl border-[#c2c6d6] bg-[#faf8ff] focus:border-[#0058be] focus:ring-4 focus:ring-[#0058be]/10 transition-all p-4 text-[#131b2e] outline-none" 
                    placeholder="Ví dụ: https://talentos.ai/job/frontend-developer" 
                    rows={3}
                    value={qrValue}
                    onChange={(e) => setQrValue(e.target.value)}
                  ></textarea>
                </label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => navigator.clipboard.readText().then(text => setQrValue(text))}
                    className="px-4 py-2 rounded-full bg-[#eaedff] text-[#405682] text-xs font-semibold hover:bg-[#b6ccff] transition-colors"
                  >
                    Dán URL
                  </button>
                  <button className="px-4 py-2 rounded-full bg-[#eaedff] text-[#405682] text-xs font-semibold hover:bg-[#b6ccff] transition-colors">Tải lên Vcard</button>
                </div>
              </div>
            </section>

            {/* Customization Options Grid */}
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-left">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-[#924700]/10 rounded-lg">
                  <span className="material-symbols-outlined text-[#924700]">palette</span>
                </div>
                <h2 className="text-xl font-bold font-headline">2. Tùy chỉnh thiết kế</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Colors */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#424754] uppercase tracking-wider font-headline font-bold">Màu sắc</h3>
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={() => setFgColor('#000000')}
                      className={`w-10 h-10 rounded-full border-4 border-white shadow-md bg-[#000000] ${fgColor === '#000000' ? 'ring-2 ring-[#0058be]' : ''}`}
                    ></button>
                    <button 
                      onClick={() => setFgColor('#0058be')}
                      className={`w-10 h-10 rounded-full border-4 border-white shadow-md bg-[#0058be] ${fgColor === '#0058be' ? 'ring-2 ring-[#0058be]' : ''}`}
                    ></button>
                    <button 
                      onClick={() => setFgColor('#924700')}
                      className={`w-10 h-10 rounded-full border-4 border-white shadow-md bg-[#924700] ${fgColor === '#924700' ? 'ring-2 ring-[#0058be]' : ''}`}
                    ></button>
                    <button 
                      onClick={() => setFgColor('#ba1a1a')}
                      className={`w-10 h-10 rounded-full border-4 border-white shadow-md bg-[#ba1a1a] ${fgColor === '#ba1a1a' ? 'ring-2 ring-[#0058be]' : ''}`}
                    ></button>
                    <div className="relative w-10 h-10 rounded-full border-2 border-dashed border-[#c2c6d6] flex items-center justify-center cursor-pointer overflow-hidden">
                      <input 
                        type="color" 
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <span className="material-symbols-outlined text-sm text-[#727785]">add</span>
                    </div>
                  </div>
                </div>

                {/* Logo Selection */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#424754] uppercase tracking-wider font-headline">Logo ở giữa</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl border-2 border-dashed border-[#c2c6d6] flex flex-col items-center justify-center bg-[#faf8ff] hover:bg-[#f2f3ff] transition-colors cursor-pointer group">
                      <span className="material-symbols-outlined text-[#727785] group-hover:text-[#0058be] transition-colors">upload_file</span>
                      <span className="text-[10px] text-[#727785] mt-1">Tải lên</span>
                    </div>
                    <div className="flex gap-2">
                      <div className="w-12 h-12 rounded-lg bg-[#eaedff] border border-[#c2c6d6]/30 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 cursor-pointer transition-all">
                        <span className="material-symbols-outlined text-[#0058be]">captive_portal</span>
                      </div>
                      <div className="w-12 h-12 rounded-lg bg-[#eaedff] border border-[#c2c6d6]/30 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 cursor-pointer transition-all">
                        <span className="material-symbols-outlined text-[#0058be]">auto_awesome</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Size & Resolution */}
                <div className="space-y-4 md:col-span-2">
                  <h3 className="text-sm font-bold text-[#424754] uppercase tracking-wider font-headline">Kích thước & Độ phân giải</h3>
                  <div className="flex items-center gap-6">
                    <input 
                      className="w-full h-2 bg-[#eaedff] rounded-lg appearance-none cursor-pointer accent-[#0058be]" 
                      type="range" 
                      min="128" 
                      max="1024" 
                      step="128"
                      value={size}
                      onChange={(e) => setSize(Number(e.target.value))}
                    />
                    <span className="text-sm font-bold text-[#0058be] w-20">{size} x {size}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* AI Smart Suggestion */}
            <div className="bg-[#2170e4]/10 p-4 rounded-xl flex items-start gap-4 border border-[#0058be]/10 text-left">
              <span className="material-symbols-outlined text-[#2170e4]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <div>
                <h4 className="text-sm font-bold text-[#2170e4] font-headline">Gợi ý AI</h4>
                <p className="text-xs text-[#424754] mt-1">Dựa trên URL của bạn, chúng tôi gợi ý sử dụng màu <span className="font-bold text-[#0058be]">#0058be</span> và chèn logo TalentOS để tăng 40% tỷ lệ quét.</p>
              </div>
            </div>
          </div>

          {/* Right Side: Preview */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-[#c2c6d6]/20 text-center">
                <div className="bg-[#f2f3ff] px-6 py-4 flex justify-between items-center border-b border-slate-100">
                  <h2 className="font-bold text-[#131b2e] font-headline">Xem trước trực tiếp</h2>
                  <span className="flex items-center gap-1.5 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-widest font-headline">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Sẵn sàng
                  </span>
                </div>
                <div className="p-10 flex flex-col items-center bg-[#faf8ff]" style={{ backgroundImage: "radial-gradient(#dae2fd 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
                  <div className="relative p-6 bg-white rounded-2xl shadow-2xl border border-slate-100" ref={qrRef}>
                    <QRCodeCanvas
                      value={qrValue || ' '}
                      size={256}
                      fgColor={fgColor}
                      bgColor="#ffffff"
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <div className="mt-10 w-full space-y-4 font-headline">
                    <button 
                      onClick={downloadQR}
                      className="w-full py-4 bg-gradient-to-r from-[#0058be] to-[#2170e4] text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95"
                    >
                      <span className="material-symbols-outlined">download</span>
                      Tải xuống QR (.PNG)
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <button className="py-3 px-4 bg-white border border-[#c2c6d6] text-[#424754] rounded-xl font-semibold text-sm hover:bg-[#faf8ff] transition-colors flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-sm">slide_library</span>
                        Xuất SVG
                      </button>
                      <button 
                        onClick={() => window.print()}
                        className="py-3 px-4 bg-white border border-[#c2c6d6] text-[#424754] rounded-xl font-semibold text-sm hover:bg-[#faf8ff] transition-colors flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-sm">print</span>
                        In mã QR
                      </button>
                    </div>
                  </div>
                </div>
                <div className="bg-[#0058be]/5 p-4 mx-6 mb-6 rounded-xl border border-[#0058be]/10">
                  <p className="text-xs text-center text-[#0058be] font-medium">Định dạng khuyến nghị: PNG (2000x2000px) cho chất lượng in ấn tốt nhất.</p>
                </div>
              </div>

              {/* Scan Stats */}
              <div className="mt-6 flex items-center justify-center gap-8 px-4 text-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#727785] tracking-widest font-headline">Độ quét</p>
                  <p className="text-lg font-bold text-[#131b2e]">Tối ưu</p>
                </div>
                <div className="w-px h-8 bg-[#c2c6d6]/30"></div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#727785] tracking-widest font-headline">Phức tạp</p>
                  <p className="text-lg font-bold text-[#131b2e]">Thấp</p>
                </div>
                <div className="w-px h-8 bg-[#c2c6d6]/30"></div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#727785] tracking-widest font-headline">Lỗi (ECC)</p>
                  <p className="text-lg font-bold text-[#131b2e]">7%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full mt-auto bg-[#f2f3ff] flex flex-col md:flex-row justify-between items-center px-8 py-12 gap-6 border-t border-slate-100 text-left">
        <div>
          <span className="font-headline font-bold text-[#131b2e] text-lg">TalentOS</span>
          <p className="text-sm leading-relaxed text-[#424754] mt-2">© 2024 TalentOS AI Recruitment Platform. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-8 text-sm">
          <Link className="text-[#424754] hover:text-[#0058be] transition-colors" href="#">Privacy Policy</Link>
          <Link className="text-[#424754] hover:text-[#0058be] transition-colors" href="#">Terms of Service</Link>
          <Link className="text-[#424754] hover:text-[#0058be] transition-colors" href="#">API Documentation</Link>
          <Link className="text-[#424754] hover:text-[#0058be] transition-colors" href="#">Help Center</Link>
          <Link className="text-[#424754] hover:text-[#0058be] transition-colors" href="/contact">Contact Support</Link>
        </div>
      </footer>
    </div>
  );
}

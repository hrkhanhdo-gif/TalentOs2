'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { shortenLink } from './actions';
import toast, { Toaster } from 'react-hot-toast';

export default function ShortenLinkPage() {
  const [url, setUrl] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('shorten_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const handleShorten = async () => {
    if (!url) {
      toast.error('Vui lòng nhập URL');
      return;
    }
    
    setLoading(true);
    const res = await shortenLink(url);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else if (res.success && res.shortCode) {
      setShortCode(res.shortCode);
      const newItem = {
        title: url.substring(0, 30) + '...',
        originalUrl: url,
        shortCode: res.shortCode,
        clicks: 0,
        createdAt: new Date().toISOString()
      };
      const newHistory = [newItem, ...history];
      setHistory(newHistory);
      localStorage.setItem('shorten_history', JSON.stringify(newHistory));
      toast.success('Rút gọn link thành công!');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Đã sao chép vào clipboard');
  };

  const fullShortUrl = typeof window !== 'undefined' ? `${window.location.origin}/s/${shortCode}` : '';

  return (
    <div className="bg-[#faf8ff] font-body text-[#131b2e] antialiased min-h-screen flex flex-col text-left">
      <Toaster position="top-right" />
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-[#ffffff]/80 backdrop-blur-xl border-b border-slate-200/20 shadow-sm flex justify-between items-center px-6 py-3 max-w-full mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-[#0058be] to-[#2170e4] bg-clip-text text-transparent font-headline tracking-tight">TalentOS</Link>
          <div className="hidden md:flex gap-6">
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline tracking-tight font-semibold" href="/">Dashboard</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline tracking-tight font-semibold" href="/candidate">AI Recruiting</Link>
            <Link className="text-[#0058be] border-b-2 border-[#0058be] pb-1 font-headline tracking-tight font-semibold" href="/tools">SEO Tools</Link>
            <Link className="text-slate-600 hover:text-[#0058be] transition-colors font-headline tracking-tight font-semibold" href="/tools">Analytics</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-slate-50 rounded-lg transition-all active:scale-95">
            <span className="material-symbols-outlined text-slate-600">notifications</span>
          </button>
          <button className="p-2 hover:bg-slate-50 rounded-lg transition-all active:scale-95">
            <span className="material-symbols-outlined text-slate-600">settings</span>
          </button>
          <div className="h-8 w-8 rounded-full overflow-hidden bg-[#0058be]/10 flex items-center justify-center font-bold text-[#0058be] text-xs border border-[#0058be]/20">
            MA
          </div>
          <Link href="/register?plan=pro" className="bg-[#0058be] hover:bg-[#2170e4] text-white px-4 py-2 rounded-full font-semibold transition-all active:scale-95">Upgrade Pro</Link>
        </div>
      </nav>

      {/* Main Content Canvas */}
      <main className="flex-grow pt-24 pb-16 px-6 max-w-7xl mx-auto w-full text-left">
        {/* Header Section */}
        <header className="mb-12 text-center md:text-left">
          <div className="flex items-center gap-3 mb-2 justify-center md:justify-start">
            <span className="bg-[#ffdcc6] text-[#723600] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">AI Powered</span>
            <span className="text-slate-400 text-sm">Công cụ tối ưu hóa link tuyển dụng</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#131b2e] tracking-tight mb-4 font-headline">Rút gọn link</h1>
          <p className="text-[#424754] max-w-2xl text-lg leading-relaxed">Tạo các đường dẫn ngắn gọn, dễ nhớ cho các tin tuyển dụng và chiến dịch truyền thông của bạn. Theo dõi hiệu quả theo thời gian thực.</p>
        </header>

        {/* Main Input Section */}
        <div className="grid grid-cols-1 gap-8 mb-16">
          <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.04)] relative overflow-hidden border border-slate-100">
            {/* Decorative element */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#0058be]/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="relative z-10 flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-[#0058be] ml-1">Dán link gốc của bạn vào đây</label>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-grow relative group">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0058be] transition-colors">link</span>
                    <input 
                      className="w-full bg-[#f2f3ff] border-transparent focus:border-[#0058be]/20 focus:ring-4 focus:ring-[#0058be]/10 rounded-2xl py-4 pl-12 pr-4 text-[#131b2e] placeholder:text-slate-400 transition-all font-body outline-none" 
                      placeholder="https://talentos.vn/careers/senior-ai-engineer-recruitment-2024..." 
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleShorten}
                    disabled={loading}
                    className="bg-[#0058be] hover:bg-[#2170e4] text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-[#0058be]/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                    {loading ? 'Đang xử lý...' : 'Rút gọn ngay'}
                  </button>
                </div>
              </div>
              
              {/* Result Card */}
              {shortCode && (
                <div className="bg-[#f2f3ff] border border-[#0058be]/10 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4 text-left">
                    <div className="bg-[#0058be]/10 p-3 rounded-xl">
                      <span className="material-symbols-outlined text-[#0058be]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    </div>
                    <div>
                      <p className="text-xs text-[#424754] font-medium uppercase tracking-widest font-headline">Link rút gọn của bạn</p>
                      <p className="text-xl font-bold text-[#0058be] tracking-tight">{fullShortUrl.replace('http://', '').replace('https://', '')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={() => copyToClipboard(fullShortUrl)}
                      className="flex-1 md:flex-none border border-[#c2c6d6] bg-white hover:bg-[#faf8ff] text-[#424754] px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">content_copy</span>
                      Sao chép
                    </button>
                    <Link 
                      href="/tools/qr"
                      className="flex-1 md:flex-none bg-[#131b2e] text-white hover:bg-[#283044] px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">qr_code_2</span>
                      Mã QR
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Analytics & History Section */}
        <section className="space-y-6 text-left">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold text-[#131b2e] font-headline">Link đã rút gọn gần đây</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400 font-medium">Lọc theo:</span>
              <button className="text-sm font-semibold text-[#0058be] flex items-center gap-1 font-headline">
                7 ngày qua
                <span className="material-symbols-outlined text-sm">expand_more</span>
              </button>
            </div>
          </div>
          <div className="bg-white rounded-[1.5rem] overflow-hidden border border-slate-100 shadow-sm text-left">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f2f3ff]/50">
                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider font-headline">Tên chiến dịch / Link gốc</th>
                    <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider font-headline text-center">Link rút gọn</th>
                    <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-right font-headline">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.length > 0 ? (
                    history.map((item, index) => (
                      <tr key={index} className="hover:bg-[#f2f3ff]/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <span className="font-bold text-[#131b2e] line-clamp-1">{item.title}</span>
                            <span className="text-sm text-[#424754] truncate max-w-[280px]">{item.originalUrl}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center">
                          <span className="font-mono text-[#0058be] font-semibold">/s/{item.shortCode}</span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <div className="flex justify-end gap-2 text-left">
                            <button 
                              onClick={() => copyToClipboard(`${window.location.origin}/s/${item.shortCode}`)}
                              className="p-2 text-slate-400 hover:text-[#0058be] hover:bg-[#0058be]/5 rounded-lg transition-all"
                            >
                              <span className="material-symbols-outlined">content_copy</span>
                            </button>
                            <button 
                              onClick={() => {
                                const newHistory = history.filter((_, i) => i !== index);
                                setHistory(newHistory);
                                localStorage.setItem('shorten_history', JSON.stringify(newHistory));
                              }}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-8 py-20 text-center text-[#424754]">
                        <span className="material-symbols-outlined text-4xl mb-2 opacity-20 block">history</span>
                        Chưa có lịch sử rút gọn link
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {history.length > 0 && (
              <div className="px-8 py-5 bg-[#f2f3ff]/20 border-t border-slate-100 flex justify-center">
                <button 
                  onClick={() => {
                    setHistory([]);
                    localStorage.removeItem('shorten_history');
                  }}
                  className="text-sm font-bold text-[#0058be] hover:underline transition-all"
                >
                  Xóa lịch sử
                </button>
              </div>
            )}
          </div>
        </section>

        {/* AI Insights Section */}
        <section className="mt-16 bg-[#eaedff] p-8 rounded-[2rem] border border-white/40 text-left">
          <div className="flex flex-col md:flex-row gap-8 items-center text-left">
            <div className="w-16 h-16 bg-[#ffdcc6] rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/10 border border-[#ffb786]">
              <span className="material-symbols-outlined text-[#723600] text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
            <div className="flex-grow">
              <h3 className="text-xl font-bold text-[#131b2e] mb-2 font-headline">Gợi ý từ AI: Tối ưu hóa chuyển đổi</h3>
              <p className="text-[#424754] leading-relaxed">Dựa trên dữ liệu click, các link có độ dài dưới 15 ký tự và sử dụng từ khóa hành động (như "/apply", "/join") có tỷ lệ click cao hơn 24% tại thị trường Việt Nam. Hãy thử đổi slug của bạn!</p>
            </div>
            <button className="bg-[#924700] text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-orange-500/20 active:scale-95 transition-all whitespace-nowrap">Áp dụng gợi ý</button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#f2f3ff] w-full mt-auto flex flex-col md:flex-row justify-between items-center px-8 py-12 gap-6 border-t border-slate-100 text-left">
        <div>
          <span className="font-headline font-bold text-[#131b2e] text-lg">TalentOS</span>
          <p className="text-sm leading-relaxed text-[#424754] mt-2">© 2024 TalentOS AI Recruitment Platform. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-8 text-sm text-left">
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

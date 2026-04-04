'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function AIInterviewCheckPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [micLevel, setMicLevel] = useState(0);

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

        const audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(mediaStream);
        const analyzer = audioContext.createAnalyser();
        source.connect(analyzer);
        analyzer.fftSize = 256;
        const dataArray = new Uint8Array(analyzer.frequencyBinCount);

        const updateLevel = () => {
          analyzer.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setMicLevel(average);
          requestAnimationFrame(updateLevel);
        };
        updateLevel();
      } catch (err) {
        console.error("Error accessing media devices:", err);
      }
    }

    startCamera();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const handleStart = () => {
    router.push('/candidate/ai-interview/session/test-session-id');
  };

  return (
    <div className="bg-landing-surface text-landing-on-surface min-h-screen font-body flex flex-col text-left antialiased">
      {/* Header */}
      <header className="px-10 py-8 flex justify-between items-center border-b border-landing-outline-variant/10 bg-white/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Link href="/candidate/ai-interview/setup" className="w-12 h-12 flex items-center justify-center hover:bg-landing-surface-container rounded-2xl transition-all border border-landing-outline-variant/10 group">
            <span className="material-symbols-outlined text-landing-on-surface-variant group-hover:text-landing-primary transition-colors">close</span>
          </Link>
          <div>
            <h1 className="text-2xl font-black font-headline tracking-tighter">Phòng chờ kỹ thuật</h1>
            <p className="text-xs text-landing-on-surface-variant font-bold uppercase tracking-[0.2em] opacity-60">Kiểm tra kết nối & Thiết bị</p>
          </div>
        </div>
        <div className="flex items-center gap-4 px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 shadow-sm">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Tín hiệu ổn định</span>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-10">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Left: Video Preview */}
          <div className="lg:col-span-7 space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="relative aspect-video bg-landing-on-surface rounded-[3.5rem] overflow-hidden shadow-3xl border border-landing-outline-variant/20 group">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-full object-cover grayscale-[10%] group-hover:grayscale-0 transition-all duration-1000"
              />
              <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-landing-on-surface/90 via-landing-on-surface/40 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <button className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-2xl flex items-center justify-center border border-white/20 hover:bg-white/20 transition-all shadow-xl">
                      <span className="material-symbols-outlined text-white text-3xl">videocam</span>
                    </button>
                    <button className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-2xl flex items-center justify-center border border-white/20 hover:bg-white/20 transition-all shadow-xl">
                      <span className="material-symbols-outlined text-white text-3xl">mic</span>
                    </button>
                  </div>
                  <div className="flex gap-2 items-end h-12">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <div 
                        key={i} 
                        className="w-2 rounded-full bg-landing-primary transition-all duration-75 shadow-sm"
                        style={{ height: `${Math.max(6, micLevel * (i / 4))}px`, opacity: micLevel > 5 ? 1 : 0.2 }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute top-8 left-8">
                <div className="px-4 py-2 bg-landing-primary/20 backdrop-blur-md rounded-xl border border-landing-primary/30 text-[10px] font-black text-landing-primary uppercase tracking-[0.2em]">HD 1080p • 60 FPS</div>
              </div>
            </div>
          </div>

          {/* Right: Checklist & CTA */}
          <div className="lg:col-span-5 space-y-10 animate-in fade-in slide-in-from-right-8 duration-700 delay-150">
            <div className="text-left">
              <h2 className="text-4xl font-black font-headline mb-6 tracking-tighter">Bạn đã sẵn sàng?</h2>
              <p className="text-landing-on-surface-variant text-lg font-medium leading-relaxed opacity-80">Hãy dành 1 phút để tối ưu hóa không gian phỏng vấn, giúp AI dễ dàng nhận diện và đánh giá bạn chính xác nhất.</p>
            </div>

            <div className="space-y-5">
              {[
                { icon: 'light_mode', text: 'Đảm bảo gương mặt đủ ánh sáng trực diện', color: 'bg-landing-tertiary-container/20 text-landing-on-tertiary-fixed' },
                { icon: 'volume_up', text: 'Nên dùng tai nghe để lọc bỏ tạp âm môi trường', color: 'bg-landing-primary/10 text-landing-primary' },
                { icon: 'wifi', text: 'Ưu tiên kết nối mạng ổn định (WiFi/Ethernet)', color: 'bg-landing-primary/10 text-landing-primary' },
                { icon: 'block', text: 'Hãy chọn một căn phòng yên tĩnh và riêng tư', color: 'bg-landing-tertiary-container/20 text-landing-on-tertiary-fixed' }
              ].map((tip, idx) => (
                <div key={idx} className="flex items-center gap-6 p-6 rounded-[2rem] bg-landing-surface-container border border-landing-outline-variant/10 hover:shadow-xl hover:border-landing-primary/20 transition-all text-left group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 ${tip.color} shadow-inner`}>
                    <span className="material-symbols-outlined text-2xl">{tip.icon}</span>
                  </div>
                  <p className="text-sm font-black text-landing-on-surface opacity-90">{tip.text}</p>
                </div>
              ))}
            </div>

            <div className="pt-6">
              <button 
                onClick={handleStart}
                className="w-full py-6 bg-landing-primary text-landing-on-primary rounded-[2.5rem] font-black font-headline text-2xl shadow-3xl shadow-landing-primary/40 hover:opacity-95 transition-all transform hover:-translate-y-2 active:scale-95 flex items-center justify-center gap-4"
              >
                Vào phỏng vấn chính thức
                <span className="material-symbols-outlined text-3xl">rocket_launch</span>
              </button>
              <div className="mt-8 p-4 rounded-2xl bg-landing-surface-container/50 border border-landing-outline-variant/10">
                <p className="text-center text-[10px] text-landing-on-surface-variant font-black uppercase tracking-[0.2em] leading-tight">Bằng cách tiếp tục, dữ liệu video & audio của bạn sẽ được xử lý bảo mật bởi TalentOS AI Engine.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="px-10 py-10 border-t border-landing-outline-variant/10 text-center text-landing-on-surface-variant/40 text-[10px] font-black uppercase tracking-[0.3em] mt-auto">
        TalentOS AI Precision Interview Engine v1.0.4 • SaaS Standard
      </footer>
    </div>
  );
}

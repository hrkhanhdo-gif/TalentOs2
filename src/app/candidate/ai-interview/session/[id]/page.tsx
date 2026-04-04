'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AIInterviewSessionPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60); 
  const [messages, setMessages] = useState<any[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [isGeneratingNext, setIsGeneratingNext] = useState(false);
  const [blurCount, setBlurCount] = useState(0);

  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  const [micVolume, setMicVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const [micGain, setMicGain] = useState(1.0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimerRef = useRef<any>(null);

  const speakQuestion = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Select voice based on gender and language
    const voices = window.speechSynthesis.getVoices();
    const isEnglish = sessionData?.config?.language === 'en';
    const targetGender = sessionData?.config?.gender || 'Female';
    
    // Basic heuristics for voice selection
    const voice = voices.find(v => {
      const name = v.name.toLowerCase();
      const langMatch = isEnglish ? v.lang.startsWith('en') : v.lang.startsWith('vi');
      const genderMatch = targetGender === 'Male' ? 
        (name.includes('male') || name.includes('david') || name.includes('trung')) : 
        (name.includes('female') || name.includes('google') || name.includes('lan') || name.includes('linh'));
      return langMatch && genderMatch;
    }) || voices.find(v => isEnglish ? v.lang.startsWith('en') : v.lang.startsWith('vi'));

    if (voice) utterance.voice = voice;
    utterance.rate = 0.9;
    utterance.pitch = targetGender === 'Male' ? 0.9 : 1.1;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (questions.length > 0 && sessionData) {
      speakQuestion(questions[currentQuestionIndex]);
    }
  }, [currentQuestionIndex, questions, sessionData]);

  useEffect(() => {
    const savedData = localStorage.getItem('ai_interview_session');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setSessionData(parsed);
      const initialQuestions = parsed.questions || [];
      setQuestions(initialQuestions);
      setTotalQuestions(parsed.config?.questionCount || 10);
      if (initialQuestions.length > 0) {
        setMessages([{ role: 'assistant', content: initialQuestions[0] }]);
      }
    }
  }, []);

  useEffect(() => {
    async function setupMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) videoRef.current.srcObject = stream;

        // Setup Mic volume meter
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = micGain;

        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        
        source.connect(gainNodeRef.current);
        gainNodeRef.current.connect(analyserRef.current);
        // We don't connect to destination to avoid feedback loop (eco)
        
        analyserRef.current.fftSize = 256;
        
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateVolume = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
          const average = sum / bufferLength;
          setMicVolume(average);
          requestAnimationFrame(updateVolume);
        };
        updateVolume();

      } catch (err) {
        console.error("Error accessing media devices:", err);
      }
    }
    setupMedia();

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(timer);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [currentQuestionIndex]);

  useEffect(() => {
    const handleBlur = () => {
      setBlurCount(prev => prev + 1);
      // We can show a notification or just track it
      console.warn("User left the tab! Proctoring alert.");
    };
    
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = sessionData?.config?.language === 'en' ? 'en-US' : 'vi-VN';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setTranscript((prev) => prev + event.results[i][0].transcript + ' ');
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };
    }
  }, [sessionData]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    } else {
      setTranscript('');
      setRecordingSeconds(0);
      recognitionRef.current?.start();
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    }
    setIsRecording(!isRecording);
  };


  const handleNext = async () => {
    const currentAnswers = [...answers];
    currentAnswers[currentQuestionIndex] = transcript.trim();
    setAnswers(currentAnswers);

    const nextMessages = [
      ...messages,
      { role: 'user', content: transcript.trim() }
    ];
    setMessages(nextMessages);

    if (currentQuestionIndex < totalQuestions - 1) {
      setIsGeneratingNext(true);
      try {
        const res = await fetch('/api/ai-interview/generate-next', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextMessages,
            position: sessionData?.config?.position,
            level: sessionData?.config?.level,
            language: sessionData?.config?.language
          })
        });

        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const nextQuestion = data.question;
        const newQuestions = [...questions];
        newQuestions[currentQuestionIndex + 1] = nextQuestion;
        setQuestions(newQuestions);
        
        setMessages([...nextMessages, { role: 'assistant', content: nextQuestion }]);
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setTranscript('');
        setTimeLeft(60);
      } catch (err) {
        console.error("Error generating next question:", err);
        // Fallback or retry logic
        alert("Có lỗi xảy ra khi tạo câu hỏi tiếp theo. Vui lòng thử lại.");
      } finally {
        setIsGeneratingNext(false);
      }
    } else {
      // Finalize and Evaluate
      setIsEvaluating(true);
      try {
        const responseData = questions.map((q, i) => ({
          question: q,
          answer: i === currentQuestionIndex ? transcript.trim() : currentAnswers[i]
        }));

        const res = await fetch('/api/ai-interview/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: sessionData?.sessionId,
            position: sessionData?.config?.position,
            language: sessionData?.config?.language,
            level: sessionData?.config?.level,
            responses: responseData
          })
        });

        const evalResult = await res.json();
        if (!res.ok) throw new Error(evalResult.error);

        localStorage.setItem('ai_interview_result', JSON.stringify(evalResult));
        router.push(`/candidate/ai-interview/result/${params.id}`);
      } catch (err) {
        console.error("Evaluation error:", err);
        alert("Có lỗi xảy ra khi chấm điểm. Vui lòng thử lại.");
      } finally {
        setIsEvaluating(false);
      }
    }
  };

  return (
    <div className="bg-[#0a0f1a] text-white min-h-screen font-body flex flex-col justify-between p-8 antialiased">
      {/* Top Header */}
      <header className="flex justify-between items-center bg-white/5 backdrop-blur-3xl border border-white/10 p-5 rounded-[2rem] shadow-2xl animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-landing-primary rounded-2xl flex items-center justify-center font-black font-headline text-lg shadow-lg shadow-landing-primary/20 transition-transform hover:scale-105 active:scale-95">OS</div>
          <div>
            <h2 className="text-sm font-black font-headline leading-none tracking-tight">AI Interview Session</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.3em] font-black mt-1.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-landing-primary rounded-full"></span>
              ID: {params.id.substring(0, 8).toUpperCase()} • PRO ENGINE
            </p>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <div className="hidden md:flex items-center gap-4">
            <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Tiến trình:</span>
            <div className="flex gap-1.5">
              {questions.map((_, i) => (
                <div key={i} className={`h-1.5 w-8 rounded-full transition-all duration-500 ${i <= currentQuestionIndex ? 'bg-landing-primary shadow-[0_0_10px_rgba(0,88,190,0.5)]' : 'bg-white/5'}`}></div>
              ))}
            </div>
          </div>
          <div className="h-10 w-px bg-white/10 mx-2"></div>
          <div className="flex items-center gap-3 bg-red-500/10 text-red-400 px-5 py-2.5 rounded-full border border-red-500/20 shadow-inner">
            <span className="material-symbols-outlined text-sm font-bold animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>timer</span>
            <span className="text-sm font-black tabular-nums">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-10 my-10 text-left">
        {/* Left: AI Avatar & Question */}
        <div className="lg:col-span-8 space-y-8 flex flex-col items-center animate-in fade-in slide-in-from-left-8 duration-700">
          <div className="w-full bg-white/5 rounded-[3.5rem] p-5 border border-white/5 flex flex-col items-center h-full shadow-inner relative overflow-hidden group">
            <div className="w-full h-full bg-[#0a0f1a] rounded-[2.5rem] overflow-hidden relative shadow-3xl">
              {/* AI Avatar Mockup */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0a0f1a] to-[#1a2333]">
                <div className="w-64 h-64 rounded-full bg-landing-primary/5 flex items-center justify-center border-[6px] border-landing-primary/10 relative shadow-2xl">
                  <span className="material-symbols-outlined text-9xl text-landing-primary transition-all duration-1000 group-hover:scale-110">smart_toy</span>
                  <div className="absolute -inset-8 border-[1px] border-landing-primary/20 rounded-full animate-ping opacity-20"></div>
                  <div className="absolute -inset-16 border-[1px] border-landing-primary/10 rounded-full animate-ping opacity-10 delay-300"></div>
                  <div className="absolute -bottom-4 bg-landing-primary text-white font-black px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest shadow-xl">AI Assistant</div>
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-12 bg-gradient-to-t from-[#0a0f1a] via-[#0a0f1a]/80 to-transparent">
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="inline-flex items-center gap-3 px-4 py-2 bg-landing-primary/10 rounded-full border border-landing-primary/20 backdrop-blur-md">
                    <span className="w-2.5 h-2.5 bg-landing-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(0,88,190,0.8)]"></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-landing-primary">AI Interviewer is speaking...</span>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    <h3 className="text-3xl lg:text-4xl font-black font-headline leading-relaxed text-white drop-shadow-sm flex-grow">
                      {isGeneratingNext ? (
                        <span className="opacity-50 animate-pulse">Đang chuẩn bị câu hỏi tiếp theo...</span>
                      ) : (
                        `"${questions[currentQuestionIndex]}"`
                      )}
                    </h3>
                    <button 
                      onClick={() => speakQuestion(questions[currentQuestionIndex])}
                      className="flex-shrink-0 flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl border border-white/10 transition-all font-black uppercase tracking-widest text-[10px]"
                    >
                      <span className="material-symbols-outlined text-lg">replay</span>
                      Lặp lại câu hỏi
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {/* Visualizer bars at bottom of AI area - Now dynamic with micVolume */}
            <div className="absolute bottom-10 right-10 flex gap-1 items-end h-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
                const height = Math.min(32, (micVolume * (i + 1)) / 4);
                return (
                  <div 
                    key={i} 
                    className={`w-1 rounded-full transition-all duration-75 ${micVolume > 10 ? 'bg-landing-primary' : 'bg-white/20'}`} 
                    style={{ height: `${height}px` }}
                  ></div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Candidate Video & Controls */}
        <div className="lg:col-span-4 flex flex-col gap-8 text-left animate-in fade-in slide-in-from-right-8 duration-700 delay-150">
          <div className="aspect-[4/3] bg-[#0a0f1a] rounded-[3rem] overflow-hidden border border-white/10 shadow-3xl relative group">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700" />
            {isRecording && (
                <div className="absolute top-6 right-6 flex items-center gap-3 bg-red-500 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl animate-in zoom-in-95">
                  <span className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></span>
                  REC {Math.floor(recordingSeconds / 60).toString().padStart(2, '0')}:{(recordingSeconds % 60).toString().padStart(2, '0')}
                </div>
            )}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
              <div className="flex bg-black/60 backdrop-blur-2xl p-2 rounded-2xl border border-white/10 shadow-2xl">
                <button className="p-3 hover:bg-white/10 rounded-xl text-white/40 hover:text-white transition-all text-left group/btn">
                  <span className="material-symbols-outlined text-xl group-hover/btn:scale-110 transition-transform">mic</span>
                </button>
                <button className="p-3 hover:bg-white/10 rounded-xl text-white/40 hover:text-white transition-all text-left group/btn">
                  <span className="material-symbols-outlined text-xl group-hover/btn:scale-110 transition-transform">videocam</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex-grow bg-landing-tertiary-container/5 rounded-[3rem] p-8 border border-landing-tertiary/10 shadow-2xl relative overflow-hidden group text-left transition-all hover:bg-landing-tertiary-container/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-landing-tertiary-container/20 text-landing-on-tertiary-fixed rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>record_voice_over</span>
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-landing-on-tertiary-fixed font-headline">Câu trả lời của bạn</h4>
              </div>
              <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                <span className="material-symbols-outlined text-xs opacity-40">mic</span>
                <input 
                  type="range" 
                  min="0" max="2" step="0.1" 
                  value={micGain}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setMicGain(val);
                    if (gainNodeRef.current) gainNodeRef.current.gain.value = val;
                  }}
                  className="w-16 h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-landing-primary"
                />
                <span className="text-[10px] font-black opacity-40 w-6">{(micGain * 100).toFixed(0)}%</span>
              </div>
            </div>
            <div className="text-base text-white/70 font-medium leading-relaxed italic text-left relative z-10 min-h-[100px]">
              {transcript ? `"${transcript}"` : <span className="opacity-30 italic">Bấm "Bắt đầu trả lời" và nói vào micro...</span>}
            </div>
          </div>

          {/* Controls Footer */}
          <div className="grid grid-cols-1 gap-5 text-left">
            <button 
              onClick={toggleRecording}
              disabled={isEvaluating}
              className={`w-full py-6 rounded-[2.5rem] border-2 font-black font-headline text-lg flex items-center justify-center gap-4 transition-all active:scale-95 shadow-xl ${isRecording ? 'bg-red-500 border-red-500 text-white shadow-red-500/20' : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20'}`}
            >
              <span className="material-symbols-outlined text-3xl">{isRecording ? 'stop_circle' : 'fiber_manual_record'}</span>
              {isRecording ? 'KẾT THÚC CÂU TRẢ LỜI' : 'BẮT ĐẦU TRẢ LỜI'}
            </button>
            <button 
              onClick={handleNext}
              disabled={isEvaluating}
              className="w-full py-6 bg-landing-primary hover:opacity-90 text-white rounded-[2.5rem] font-black font-headline text-xl shadow-2xl shadow-landing-primary/30 transition-all active:scale-95 flex items-center justify-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isEvaluating ? (
                 <>
                   <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   ĐANG CHẤM ĐIỂM...
                 </>
              ) : (
                <>
                  {currentQuestionIndex < totalQuestions - 1 
                    ? (isGeneratingNext ? 'ĐANG TẠO CÂU HỎI...' : 'CÂU HỎI TIẾP THEO') 
                    : 'XEM KẾT QUẢ PHỎNG VẤN'}
                  <span className={`material-symbols-outlined text-3xl transition-transform ${isGeneratingNext ? 'animate-spin' : 'group-hover:translate-x-2'}`}>
                    {isGeneratingNext ? 'sync' : 'double_arrow'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Footer / Caption */}
      <footer className="py-6 text-center">
        <p className="text-[10px] text-white/10 font-black uppercase tracking-[0.5em]">TalentOS AI Precision Interview Engine v1.0.4 • BẢO MẬT TUYỆT ĐỐI</p>
      </footer>
    </div>
  );
}

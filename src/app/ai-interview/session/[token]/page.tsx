'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { testApi } from '@/lib/database';
import { 
    Mic, 
    Video, 
    VideoOff, 
    MicOff, 
    Sparkles, 
    Clock, 
    Send,
    Loader2,
    CheckCircle2,
    MessageSquare,
    Play,
    Pause,
    MoreVertical,
    Trash2,
    Settings,
    ShieldCheck,
    BrainCircuit
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import WaveformVisualizer from '@/components/ui/WaveformVisualizer';
import Image from 'next/image';

export default function AIInterviewSessionPage({ params }: { params: { token: string } }) {
    const router = useRouter();
    const videoRef = useRef<HTMLVideoElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const recognitionRef = useRef<any>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    
    // States
    const [attempt, setAttempt] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(600); 
    const [micVolume, setMicVolume] = useState(0);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [showConsent, setShowConsent] = useState(false);
    const [candidateConsent, setCandidateConsent] = useState(false);
    const [isUploadingMedia, setIsUploadingMedia] = useState(false);
    const [isStarted, setIsStarted] = useState(false);
    const [isEnding, setIsEnding] = useState(false);
    
    // Refs for non-stateful or rapid updates
    const mediaRef = useRef<Record<number, { audio_url: string, snapshot_url: string }>>({});

    useEffect(() => {
        loadSession();
    }, [params.token]);

    const loadSession = async () => {
        try {
            setIsLoading(true);
            const data = await testApi.getByInviteToken(params.token);
            if (!data) {
                toast.error("Phiên phỏng vấn không hợp lệ");
                router.push('/test-center');
                return;
            }
            setAttempt(data);
            
            // Nếu nhà tuyển dụng yêu cầu tracking, hiện form xin quyền
            if (data.tracking_enabled) {
                setShowConsent(true);
            }
            
            // Chỉ lưu greeting vào state, sẽ gọi speakQuestion sau khi nhấn nút Bắt đầu
            const greeting = "Xin chào! Tôi là trợ lý tuyển dụng AI của TalentOS. Chúng ta sẽ bắt đầu buổi phỏng vấn hôm nay nhé. Bạn đã sẵn sàng chưa?";
            setMessages([{ role: 'assistant', content: greeting }]);
        } catch (err) {
            console.error("Error loading session:", err);
            toast.error("Lỗi tải dữ liệu phỏng vấn");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setupMedia();
        setupRecognition();
        
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => {
            clearInterval(timer);
            if (audioContextRef.current) audioContextRef.current.close();
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    const setupMedia = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            if (videoRef.current) videoRef.current.srcObject = stream;

            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);
            analyserRef.current.fftSize = 256;

            const bufferLength = analyserRef.current.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateVolume = () => {
                if (!analyserRef.current) return;
                analyserRef.current.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
                setMicVolume(sum / bufferLength);
                requestAnimationFrame(updateVolume);
            };
            updateVolume();
        } catch (err) {
            console.error("Media setup error:", err);
            toast.error("Không thể truy cập Camera/Micro");
        }
    };

    const handleStart = async () => {
        setIsStarted(true);
        if (audioContextRef.current?.state === 'suspended') {
            await audioContextRef.current.resume();
        }
        // Phát tiếng lời chào đầu tiên
        const greeting = messages.find(m => m.role === 'assistant')?.content;
        if (greeting) speakQuestion(greeting);
    };

    const setupRecognition = () => {
        if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'vi-VN';

            recognitionRef.current.onresult = (event: any) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const text = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        setTranscript(prev => prev + ' ' + text);
                    } else {
                        interim += text;
                    }
                }
            };
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            recognitionRef.current?.stop();
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
        } else {
            setTranscript('');
            try {
                recognitionRef.current?.start();
            } catch (err) {
                console.warn("SpeechRecognition already started:", err);
            }
            
            // Bắt đầu ghi âm và chụp ảnh nếu cả 2 bên đồng ý
            if (attempt?.tracking_enabled && candidateConsent) {
                startMediaRecording();
                captureSnapshot();
            }
        }
        setIsRecording(!isRecording);
    };

    const startMediaRecording = () => {
        if (!videoRef.current?.srcObject) return;
        audioChunksRef.current = [];
        const stream = videoRef.current.srcObject as MediaStream;
        const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.start();
    };

    const captureSnapshot = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const video = videoRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0);
        
        // Lưu ảnh tạm thời
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setAttempt((prev: any) => ({
            ...prev,
            snapshots: [...(prev.snapshots || []), imageData]
        }));
    };

    const speakQuestion = async (text: string) => {
        try {
            setIsSpeaking(true);
            const response = await fetch('/api/ai-interview/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            const data = await response.json();
            if (data.audioContent) {
                const audio = new Audio(`data:audio/mp3;base64,${data.audioContent}`);
                audioRef.current = audio;
                audio.play();
                audio.onended = () => setIsSpeaking(false);
            } else {
                // Fallback to Web Speech API if TTS fails
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'vi-VN';
                utterance.onend = () => setIsSpeaking(false);
                window.speechSynthesis.speak(utterance);
            }
        } catch (error) {
            console.error('Speech error:', error);
            setIsSpeaking(false);
        }
    };

    const handleNext = async () => {
        if (!transcript.trim()) return toast.error("Vui lòng trả lời câu hỏi");
        
        const updatedMessages = [...messages, { role: 'user', content: transcript.trim() }];
        setMessages(updatedMessages);
        setTranscript('');
        setIsRecording(false);
        recognitionRef.current?.stop();
        
        // Dừng ghi âm media nếu đang chạy
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            // Đợi một chút để ondataavailable được kích hoạt
            await new Promise(res => setTimeout(res, 200));
        }

        setIsGenerating(true);
        try {
            const templateQuestions = attempt?.template?.questions || [];
            // Kiểm tra nếu đã hết câu hỏi
            if (currentQuestionIndex >= templateQuestions.length) {
                setIsEnding(true);
                const goodbye = "Cảm ơn bạn đã tham gia buổi phỏng vấn hôm nay. Chúng tôi đã ghi nhận toàn bộ câu trả lời của bạn. Chúng tôi sẽ liên hệ lại với bạn trong thời gian sớm nhất. Chúc bạn một ngày tốt lành!";
                setMessages([...updatedMessages, { role: 'assistant', content: goodbye }]);
                speakQuestion(goodbye);
                return;
            }

            // Lấy câu hỏi hiện tại từ bộ đề
            const nextBaseQuestion = templateQuestions[currentQuestionIndex]?.content;

            const res = await fetch('/api/ai-interview/generate-next', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages,
                    position: attempt?.answers?.config?.position || 'Ứng viên',
                    level: 'Intermediate',
                    language: 'vi',
                    context_question: nextBaseQuestion,
                    jd_text: attempt?.answers?.config?.jd_text || '',
                    cv_text: attempt?.answers?.config?.cv_text || '',
                    interview_mode: attempt?.answers?.config?.interview_mode || 'Flexible'
                })
            });

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            // Xử lý upload media nếu có tracking (AWAIT để tránh mất dữ liệu khi xóa chunks ở finally)
            if (attempt?.tracking_enabled && candidateConsent && audioChunksRef.current.length > 0) {
                await uploadResponseMedia(currentQuestionIndex);
            }

            setMessages([...updatedMessages, { role: 'assistant', content: data.question }]);
            setCurrentQuestionIndex(prev => prev + 1);
            speakQuestion(data.question);
        } catch (err: any) {
            console.error("Handle next error:", err);
            toast.error(`Lỗi: ${err.message || "Không thể tạo câu hỏi tiếp theo"}`);
        } finally {
            setIsGenerating(false);
            // Xóa audio chunks cho câu hỏi tiếp theo
            audioChunksRef.current = [];
        }
    };

    const uploadResponseMedia = async (index: number) => {
        try {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const formData = new FormData();
            formData.append('audio', audioBlob, `q_${index}.webm`);
            formData.append('token', params.token);
            formData.append('index', index.toString());
            
            // Chụp thêm 1 snapshot ngẫu nhiên cho câu trả lời này
            if (canvasRef.current && videoRef.current) {
                canvasRef.current.getContext('2d')?.drawImage(videoRef.current, 0, 0);
                const blob = await new Promise<Blob | null>(res => canvasRef.current?.toBlob(res, 'image/jpeg', 0.8));
                if (blob) formData.append('snapshot', blob, `q_${index}_snap.jpg`);
            }

            const res = await fetch('/api/ai-interview/upload-media', {
                method: 'POST',
                body: formData
            });

            const data = await res.json();
            if (data.success) {
                // Lưu vào Ref để handleFinish lấy được bản mới nhất
                mediaRef.current[index] = {
                    audio_url: data.audio_url,
                    snapshot_url: data.snapshot_url
                };

                // Vẫn cập nhật state để nếu cần render tại chỗ (tương lai)
                setAttempt((prev: any) => ({
                    ...prev,
                    answers: {
                        ...(prev.answers || {}),
                        media: { ...mediaRef.current }
                    }
                }));
            }
        } catch (error) {
            console.error("Error uploading media:", error);
        } finally {
            setIsUploadingMedia(false);
        }
    };

    const handleFinish = async () => {
        setIsEvaluating(true);
        try {
            const res = await fetch('/api/ai-interview/evaluate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: params.token,
                    responses: messages.filter((m: any) => m.role === 'assistant').map((q: any, i: number) => {
                        const nextMsg = messages[messages.indexOf(q) + 1];
                        return {
                            question: q.content,
                            answer: nextMsg?.role === 'user' ? nextMsg.content : '(Không trả lời)'
                        };
                    }),
                    position: attempt?.answers?.config?.position,
                    level: attempt?.template?.difficulty || 'Medium',
                    language: 'vi'
                })
            });
            const result = await res.json();
            
            await testApi.updateAttemptStatus(attempt.id, 'Completed', result.score, { 
                ...attempt.answers, 
                conversation: messages,
                feedback: result.feedback,
                evaluation: {
                    details: result.details,
                    skills: result.skills,
                    softSkills: result.softSkills,
                    summary: result.summary
                },
                media: mediaRef.current 
            });

            toast.success("Đã hoàn thành buổi phỏng vấn!");
            router.push(`/ai-interview/result/${params.token}`);
        } catch (err) {
            toast.error("Lỗi chấm điểm phỏng vấn");
        } finally {
            setIsEvaluating(false);
        }
    };

    if (isLoading) return <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={48}/></div>;

    return (
        <div className="min-h-screen bg-[#0a0f1a] text-white flex flex-col p-4 md:p-8 font-body overflow-hidden relative">
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Start Prompt Overlay - Fix Autoplay */}
            {!isStarted && (
                <div className="fixed inset-0 bg-[#0a0f1a]/80 backdrop-blur-xl z-[9999] flex items-center justify-center p-6 text-center animate-in fade-in duration-500">
                    <div className="max-w-md bg-[#161b2b] rounded-[3rem] p-12 shadow-2xl space-y-8 animate-in zoom-in-95 duration-500 border border-white/5 overflow-hidden relative">
                        {/* Decor */}
                        <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
                        <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>
                        
                        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                            <BrainCircuit className="text-primary animate-pulse" size={48} />
                        </div>
                        
                        <div className="space-y-3">
                            <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-tight">Phòng Phỏng vấn AI</h2>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">Chào mừng bạn đến với TalentOS</p>
                        </div>
                        
                        <div className="bg-[#1e253a] p-6 rounded-3xl space-y-4 text-left border border-white/5">
                            <div className="flex items-center gap-4 text-slate-300">
                                <div className="w-8 h-8 rounded-xl bg-[#0a0f1a] flex items-center justify-center shadow-sm">
                                    <BrainCircuit size={16} className="text-primary" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest">Giao tiếp trực tiếp với AI</span>
                            </div>
                            <div className="flex items-center gap-4 text-slate-300">
                                <div className="w-8 h-8 rounded-xl bg-[#0a0f1a] flex items-center justify-center shadow-sm">
                                    <Sparkles size={16} className="text-emerald-500" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest">Hỗ trợ tiếng Việt tự nhiên</span>
                            </div>
                        </div>

                        <button 
                            onClick={handleStart}
                            className="w-full py-5 bg-primary text-white rounded-[2rem] font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/30 flex items-center justify-center gap-3"
                        >
                            THAM GIA PHỎNG VẤN NGAY <Sparkles size={16} />
                        </button>
                        
                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                            © 2026 TalentOS Engine v8.0
                        </p>
                    </div>
                </div>
            )}
            
            {/* Consent Modal Overlay */}
            {showConsent && (
                <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[9000] flex items-center justify-center p-4">
                    <div className="bg-slate-800 max-w-lg w-full rounded-[3rem] p-10 border border-white/10 shadow-3xl text-center space-y-8 animate-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mx-auto">
                            <ShieldCheck className="text-primary" size={40} />
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-2xl font-black uppercase tracking-tight">Xác nhận Quyền riêng tư</h3>
                            <p className="text-slate-400 text-sm leading-relaxed font-bold">
                                Nhà tuyển dụng yêu cầu **ghi âm câu trả lời** và **chụp ảnh xác thực** trong buổi phỏng vấn này để đối soát kết quả chính xác hơn. 
                                <br/><br/>
                                Bạn có đồng ý cho phép TalentOS lưu trữ các thông tin này không?
                            </p>
                        </div>
                        <div className="flex flex-col gap-4">
                            <button 
                                onClick={async () => {
                                    setCandidateConsent(true);
                                    setShowConsent(false);
                                    // Cập nhật consent vào database
                                    await testApi.updateAttemptStatus(attempt.id, attempt.status, attempt.score, {
                                        ...attempt.answers,
                                        candidate_consent: true
                                    });
                                    toast.success("Đã ghi nhận sự đồng thuận của bạn");
                                }}
                                className="w-full py-5 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest hover:brightness-110 shadow-xl transition-all"
                            >
                                TÔI ĐỒNG Ý VÀ BẮT ĐẦU
                            </button>
                            <button 
                                onClick={() => {
                                    setCandidateConsent(false);
                                    setShowConsent(false);
                                    toast.error("Bạn đã từ chối ghi dữ liệu media");
                                }}
                                className="w-full py-4 text-slate-500 hover:text-white font-black text-xs uppercase tracking-widest transition-all"
                            >
                                TÔI TỪ CHỐI (VẪN PHỎNG VẤN NHƯNG KHÔNG LƯU MEDIA)
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Header */}
            <header className="flex justify-between items-center bg-white/5 backdrop-blur-2xl border border-white/10 p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] mb-6 md:mb-8">
                <div className="flex items-center gap-4 md:gap-6">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-2xl flex items-center justify-center font-black text-lg shadow-lg">OS</div>
                    <div>
                        <h2 className="text-xs md:text-sm font-black uppercase tracking-widest leading-none">AI Interview Session</h2>
                        <p className="text-[10px] text-white/40 font-black mt-2 flex items-center gap-2">
                             <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                             ID: {params.token.substring(0, 8).toUpperCase()} • CANDIDATE: {attempt.candidate?.name}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4 md:gap-6">
                    <div className="hidden md:flex flex-col items-end gap-1">
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Tiến trình</span>
                        <div className="flex gap-1.5 mt-1">
                            {[1, 2, 3, 4, 5].map((_, i) => (
                                <div key={i} className={`h-1.5 w-8 rounded-full transition-all duration-500 ${i <= currentQuestionIndex ? 'bg-primary shadow-[0_0_10px_rgba(0,88,190,0.5)]' : 'bg-white/5'}`}></div>
                            ))}
                        </div>
                    </div>
                    <div className="h-8 md:h-10 w-px bg-white/10 mx-1 md:mx-2"></div>
                    <div className="bg-red-500/10 text-red-400 px-4 md:px-6 py-2 md:py-3 rounded-full border border-red-500/20 flex items-center gap-2 md:gap-3">
                         <Clock size={16} className="animate-pulse" />
                         <span className="font-black text-sm md:text-base tabular-nums">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                    </div>
                </div>
            </header>

            {/* Main Layout */}
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-stretch overflow-hidden">
                {/* AI Persona Section */}
                <div className="lg:col-span-8 flex flex-col items-center">
                    <div className="w-full h-full bg-slate-900/50 rounded-[3rem] p-6 md:p-10 border border-white/5 flex flex-col items-center justify-center relative overflow-hidden group shadow-2xl">
                        {/* Avatar Container */}
                        <div className="relative mb-10">
                            <div className={`w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-[8px] border-white/5 shadow-3xl relative z-10 transition-transform duration-500 ${isSpeaking ? 'scale-105' : 'scale-100'}`}>
                                <Image
                                    src="/images/ai-avatar.png"
                                    alt="AI Interviewer"
                                    layout="fill"
                                    objectFit="cover"
                                    className="filter brightness-90 hover:brightness-100 transition-all"
                                />
                            </div>
                            
                            {/* Ambient Pulse Ring */}
                            {isSpeaking && (
                                <>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-primary/20 rounded-full animate-ping opacity-30"></div>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] border border-primary/10 rounded-full animate-ping opacity-20" style={{ animationDelay: '0.5s' }}></div>
                                </>
                            )}
                        </div>

                        {/* Interactive HUD */}
                        <div className="max-w-3xl w-full text-center space-y-8 z-20">
                            <div className="flex flex-col items-center gap-4">
                                <WaveformVisualizer isSpeaking={isSpeaking} color="#3B82F6" />
                                <div className="inline-flex items-center gap-3 px-6 py-2 bg-primary/10 rounded-full border border-primary/20 backdrop-blur-md">
                                    <span className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-primary animate-pulse shadow-[0_0_8px_rgba(0,88,190,0.8)]' : 'bg-white/20'}`}></span>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                                        {isSpeaking ? 'AI Interviewer is speaking...' : 'AI is listening...'}
                                    </span>
                                </div>
                            </div>

                            <div className="relative min-h-[120px] flex items-center justify-center px-4">
                                <h3 className="text-2xl md:text-3xl font-black leading-snug text-white/90 transition-all duration-300">
                                    {isGenerating ? (
                                        <div className="flex items-center gap-4 opacity-50">
                                            <Loader2 className="animate-spin text-primary" size={32}/>
                                            <span>AI đang chuẩn bị câu hỏi...</span>
                                        </div>
                                    ) : (
                                        `"${messages[messages.length - 1]?.content}"`
                                    )}
                                </h3>
                            </div>

                            <button 
                                onClick={() => speakQuestion(messages[messages.length - 1]?.content)}
                                className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all text-white/40 hover:text-white"
                            >
                                TRUYỀN TẢI LẠI GIỌNG NÓI
                            </button>
                        </div>
                    </div>
                </div>

                {/* Candidate Camera Section */}
                <div className="lg:col-span-4 flex flex-col gap-6 md:gap-8">
                    {/* Video Card */}
                    <div className="aspect-[4/3] bg-black/60 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-3xl relative group">
                        <video ref={videoRef} autoPlay muted playsInline className={`w-full h-full object-cover transition-all duration-700 ${isCameraOff ? 'hidden' : 'block'}`} />
                        {isCameraOff && <div className="w-full h-full flex items-center justify-center bg-slate-900"><VideoOff size={64} className="text-white/10" /></div>}
                        
                        <div className="absolute top-6 left-6 flex items-center gap-3 bg-black/4backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest">
                             <ShieldCheck size={14} className="text-green-500" />
                             Protected Feed
                        </div>

                        <div className={`absolute top-6 right-6 flex items-center gap-3 ${attempt?.tracking_enabled && candidateConsent ? 'bg-red-500' : 'bg-slate-700'} px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl transition-colors`}>
                             <span className={`w-2.5 h-2.5 bg-white rounded-full ${attempt?.tracking_enabled && candidateConsent ? 'animate-pulse' : 'opacity-30'}`}></span>
                             {attempt?.tracking_enabled && candidateConsent ? 'TRACKING ACTIVE' : 'NO TRACKING'}
                        </div>

                        {/* Video Controls */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 p-2 bg-black/40 backdrop-blur-3xl rounded-2xl border border-white/10 transition-opacity">
                            <button onClick={() => setIsMicMuted(!isMicMuted)} className={`p-3 rounded-xl transition-all ${isMicMuted ? 'bg-red-500/20 text-red-500' : 'hover:bg-white/10'}`}>
                                {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
                            </button>
                            <button onClick={() => setIsCameraOff(!isCameraOff)} className={`p-3 rounded-xl transition-all ${isCameraOff ? 'bg-red-500/20 text-red-500' : 'hover:bg-white/10'}`}>
                                {isCameraOff ? <VideoOff size={20} /> : <Video size={20} />}
                            </button>
                            <button className="p-3 hover:bg-white/10 rounded-xl transition-all">
                                <Settings size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Speech Transcript Card */}
                    <div className="flex-1 bg-white/5 rounded-[2.5rem] p-8 border border-white/10 shadow-2xl flex flex-col relative group overflow-hidden">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                                <MessageSquare size={18} className="text-primary" />
                            </div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Ghi chú câu trả lời</h4>
                        </div>
                        <div className="flex-1 overflow-y-auto min-h-[120px] text-lg font-bold text-white/70 leading-relaxed italic scrollbar-hide">
                            {transcript ? `"${transcript}"` : <span className="opacity-10 italic">Bắt đầu nói để thấy bản ghi...</span>}
                        </div>
                        
                        {isRecording && (
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse"></div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-4">
                        <div className="flex gap-4">
                             <button 
                                onClick={toggleRecording}
                                className={`flex-1 py-6 rounded-[2rem] border-2 font-black text-xs md:text-sm flex items-center justify-center gap-4 transition-all active:scale-95 shadow-xl ${isRecording ? 'bg-red-500 border-red-500 text-white' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                            >
                                <Mic size={20} className={isRecording ? 'animate-pulse' : ''} />
                                {isRecording ? 'KẾT THÚC CÂU TRẢ LỜI' : 'BẮT ĐẦU TRẢ LỜI'}
                            </button>
                        </div>

                        <button 
                            onClick={isEnding ? handleFinish : handleNext}
                            disabled={isGenerating || isEvaluating || isSpeaking || (!isEnding && !isRecording && !transcript.trim())}
                            className={`w-full py-6 text-white rounded-[2rem] font-black text-lg hover:brightness-110 transition-all active:scale-95 shadow-2xl flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed group ${isEnding ? 'bg-emerald-500 shadow-emerald-500/30' : 'bg-primary shadow-primary/30'}`}
                        >
                            {isGenerating || isEvaluating ? <Loader2 size={24} className="animate-spin" /> : (
                                <>
                                    <span>{isEnding ? 'HOÀN THÀNH & XEM KẾT QUẢ' : 'GỬI CÂU TRẢ LỜI'}</span>
                                    <div className="group-hover:translate-x-1 transition-transform">
                                        <ArrowRight size={24} />
                                    </div>
                                </>
                            )}
                        </button>

                        <button 
                            onClick={handleFinish}
                            disabled={isEvaluating}
                            className="w-full py-4 text-[9px] font-black text-white/10 uppercase tracking-[0.4em] hover:text-primary transition-all text-center"
                        >
                            {isEvaluating ? 'ĐANG PHÂN TÍCH...' : 'KẾT THÚC BUỔI PHỎNG VẤN'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}

function ArrowRight({ size, className }: { size?: number, className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
        </svg>
    );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Mic, Send, Bot, User, Play, Square, Loader2, Sparkles, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import Link from 'next/link';

interface Message {
    id: string;
    role: 'ai' | 'user';
    content: string;
    isAudio?: boolean;
    analysis?: {
        score: number;
        feedback: string;
        strengths: string[];
        improvements: string[];
        sample_answer: string;
    };
}

export default function InterviewCoachPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [position, setPosition] = useState('general');
    const [isStarted, setIsStarted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [recording, setRecording] = useState(false);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const supabase = createClientComponentClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setIsLoggedIn(!!session);
        };
        checkUser();
        
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsLoggedIn(!!session);
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const startSession = async () => {
        setIsStarted(true);
        setLoading(true);
        try {
            const res = await fetch('/api/interview-coach', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: position, questionIndex: 0 })
            });
            const data = await res.json();
            
            if (res.ok) {
                setMessages([{
                    id: Date.now().toString(),
                    role: 'ai',
                    content: `Chào bạn! Tôi là AI Interview Coach. Chúng ta sẽ bắt đầu buổi phỏng vấn giả định cho vị trí ${position === 'general' ? 'Chung' : position.toUpperCase()}.\n\nCâu hỏi đầu tiên: **${data.question}**`
                }]);
                setQuestionIndex(data.questionIndex + 1);
            }
        } catch (error) {
            console.error("Lỗi khởi tạo", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/interview-coach', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: position,
                    questionIndex: questionIndex,
                    userAnswer: input
                })
            });
            const data = await res.json();

            if (res.ok) {
                const aiMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'ai',
                    content: `**Câu hỏi tiếp theo:** ${data.next_question}`,
                    analysis: {
                        score: data.score,
                        feedback: data.feedback,
                        strengths: data.strengths,
                        improvements: data.improvements,
                        sample_answer: data.sample_answer
                    }
                };
                setMessages(prev => [...prev, aiMsg]);
                setQuestionIndex(data.questionIndex + 1);
            }
        } catch (error) {
            console.error("Lỗi gửi tin nhắn", error);
        } finally {
            setLoading(false);
        }
    };

    // Note: Audio recording requires MediaRecorder API setup. Using a placeholder for MVP.
    const toggleRecording = () => {
        if (recording) {
            setRecording(false);
            // placeholder: Stop recording and set input text
            setInput("Câu trả lời của tôi bằng giọng nói (Demo)");
        } else {
            setRecording(true);
        }
    };


    return (
        <MainLayout>
            <div className="bg-slate-50 min-h-screen py-10">
                <div className="max-w-4xl mx-auto px-4">
                    
                    {/* Header */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                                <Mic className="w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="text-xl font-extrabold text-slate-900">Luyện phỏng vấn với AI</h1>
                                <p className="text-sm text-slate-500">Gemini sẽ đặt câu hỏi, phân tích câu trả lời và chấm điểm trực tiếp.</p>
                            </div>
                        </div>

                        {!isStarted && (
                            <div className="flex items-center gap-3 w-full md:w-auto">
                                <select 
                                    value={position}
                                    onChange={e => setPosition(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-purple-500/20"
                                >
                                    <option value="general">Mọi vị trí (General)</option>
                                    <option value="engineering">Lập trình viên (IT)</option>
                                    <option value="marketing">Marketing / Truyền thông</option>
                                    <option value="sales">Sales / Kinh doanh</option>
                                    <option value="hr">Nhân sự (HR)</option>
                                </select>
                                <Button onClick={startSession} disabled={loading} className="bg-purple-600 hover:bg-purple-700 w-full md:w-auto">
                                    <Play className="w-4 h-4 mr-2" /> Bắt đầu ngay
                                </Button>
                            </div>
                        )}
                        {isStarted && (
                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 bg-slate-100 px-4 py-2 rounded-xl">
                                Vị trí: <span className="text-purple-600 capitalize">{position}</span>
                            </div>
                        )}
                    </div>

                    {/* Chat Area & Start Area */}
                    {!isLoggedIn ? (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm h-96 flex flex-col items-center justify-center text-center p-8 animate-in zoom-in-95 duration-500">
                            <Lock className="w-16 h-16 text-purple-500 mb-6 opacity-80" />
                            <h3 className="text-2xl font-bold text-slate-800 mb-4">Tính năng yêu cầu Đăng nhập</h3>
                            <p className="text-slate-500 max-w-md mb-8">Bạn cần đăng nhập bằng tài khoản ứng viên để vào phòng phỏng vấn ảo, tương tác trực tiếp với AI và nhận đánh giá chuyên sâu.</p>
                            <Link href="/login" className="bg-purple-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-purple-700 transition shadow-lg shadow-purple-200">
                                Đăng nhập ngay
                            </Link>
                        </div>
                    ) : isStarted ? (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px] overflow-hidden">
                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {messages.map((msg) => (
                                    <div key={msg.id} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                                        <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${msg.role === 'ai' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                                            {msg.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                                        </div>
                                        <div className={`space-y-3 ${msg.role === 'user' ? 'items-end' : ''}`}>
                                            {/* AI Analysis (If exists) */}
                                            {msg.analysis && (
                                                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 w-full">
                                                    <div className="flex items-center gap-3 mb-3 border-b border-slate-200 pb-3">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold border-4 ${msg.analysis.score >= 8 ? 'bg-green-50 text-green-600 border-green-200' : msg.analysis.score >= 5 ? 'bg-yellow-50 text-yellow-600 border-yellow-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                                                            {msg.analysis.score}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 text-sm">Điểm đánh giá câu trước</p>
                                                            <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{msg.analysis.feedback}</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mb-4">
                                                        <div>
                                                            <p className="font-bold text-green-700 flex items-center gap-1.5 mb-1.5"><CheckCircle2 className="w-3.5 h-3.5"/> Điểm tốt</p>
                                                            <ul className="space-y-1 text-slate-600 list-disc pl-4">
                                                                {msg.analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                            </ul>
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-orange-700 flex items-center gap-1.5 mb-1.5"><AlertCircle className="w-3.5 h-3.5"/> Cần cải thiện</p>
                                                            <ul className="space-y-1 text-slate-600 list-disc pl-4">
                                                                {msg.analysis.improvements.map((s, i) => <li key={i}>{s}</li>)}
                                                            </ul>
                                                        </div>
                                                    </div>

                                                    <div className="bg-white border text-xs border-purple-100 rounded-xl p-3 text-slate-700">
                                                        <span className="font-bold text-purple-700 flex items-center gap-1.5 mb-1"><Sparkles className="w-3.5 h-3.5"/> Câu trả lời mẫu (STAR Format):</span>
                                                        {msg.analysis.sample_answer}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Chat Bubble */}
                                            <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed ${
                                                msg.role === 'user' 
                                                ? 'bg-purple-600 text-white rounded-tr-sm shadow-md' 
                                                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm whitespace-pre-line'
                                            }`}>
                                                {/* Render bold text simply for AI questions */}
                                                {msg.role === 'ai' ? (
                                                    <span dangerouslySetInnerHTML={{__html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}}></span>
                                                ) : msg.content}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div className="flex gap-4 max-w-[80%]">
                                        <div className="w-10 h-10 shrink-0 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                                            <Bot className="w-5 h-5" />
                                        </div>
                                        <div className="px-5 py-4 bg-white border border-slate-200 rounded-2xl rounded-tl-sm flex gap-1.5 items-center shadow-sm">
                                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-150"></div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-4 bg-slate-50 border-t border-slate-200">
                                <div className="flex items-end gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-purple-500/20 focus-within:border-purple-300 transition-all">
                                    <button 
                                        onClick={toggleRecording}
                                        className={`p-3 rounded-xl shrink-0 transition-colors ${recording ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500 hover:bg-purple-100 hover:text-purple-600'}`}
                                    >
                                        {recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                    </button>
                                    <textarea
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                        placeholder={recording ? "Đang ghi âm..." : "Nhập câu trả lời của bạn..."}
                                        className="flex-1 max-h-32 min-h-[44px] py-3 px-2 bg-transparent resize-none outline-none text-sm text-slate-700"
                                        rows={1}
                                        disabled={loading || recording}
                                    />
                                    <button 
                                        onClick={handleSend}
                                        disabled={loading || !input.trim() || recording}
                                        className="p-3 bg-purple-600 text-white rounded-xl shrink-0 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-700 transition shadow-md shadow-purple-200"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Send className="w-5 h-5" />}
                                    </button>
                                </div>
                                <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5"/> Hãy trả lời chi tiết theo cấu trúc STAR (Tình huống - Nhiệm vụ - Hành động - Kết quả) để được điểm cao.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-dashed border-slate-300 h-96 flex flex-col items-center justify-center text-center p-8">
                            <Bot className="w-16 h-16 text-slate-200 mb-4" />
                            <h3 className="text-xl font-bold text-slate-700 mb-2">Sẵn sàng đối diện nhà tuyển dụng AI?</h3>
                            <p className="text-slate-500 max-w-md">Chọn vị trí chức danh bên trên và nhấn Bắt đầu để vào phòng phỏng vấn ảo mô phỏng môi trường thực tế.</p>
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}

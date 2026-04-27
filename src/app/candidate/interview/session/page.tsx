'use client';
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';

export default function InterviewSession() {
  const router = useRouter();
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [recording, setRecording] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  useEffect(() => {
    // fetch generated questions for current session (placeholder)
    const fetchQuestions = async () => {
      const { data, error } = await supabase.from('interview_questions').select('question_text');
      if (!error && data) setQuestions(data.map((q: any) => q.question_text));
    };
    fetchQuestions();
  }, []);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    recorder.ondataavailable = e => {
      setAudioChunks(prev => [...prev, e.data]);
    };
    recorder.start();
    setRecording(true);
  };

  const stopRecording = async () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const submitAnswer = async () => {
    // upload audio to Supabase storage
    const blob = new Blob(audioChunks, { type: 'audio/webm' });
    const fileName = `interview_${Date.now()}.webm`;
    const { data, error } = await supabase.storage.from('interview-audio').upload(fileName, blob);
    if (error) return alert('Upload failed');
    const audioUrl = supabase.storage.from('interview-audio').getPublicUrl(data.path).publicURL;
    // send to evaluate API (placeholder)
    const res = await fetch('/api/ai-interview/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioUrl, question: questions[currentIdx] }),
    });
    const result = await res.json();
    // store response (simplified)
    await supabase.from('interview_responses').insert({
      question_id: null, // would link to actual question id
      audio_url: audioUrl,
      transcript: result.transcript,
      ai_feedback: result.feedback,
      score: result.score,
    });
    // move to next question or finish
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1);
      setAudioChunks([]);
    } else {
      router.push('/candidate/interview/result');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-headline mb-4">Phỏng vấn AI</h1>
      {questions.length > 0 ? (
        <div>
          <p className="font-body mb-2">Câu hỏi {currentIdx + 1}/{questions.length}:</p>
          <p className="font-body mb-4">{questions[currentIdx]}</p>
          <div className="mb-4">
            {recording ? (
              <button onClick={stopRecording} className="bg-primary-fixed text-white font-headline py-2 px-4 rounded mr-2">
                Dừng ghi âm
              </button>
            ) : (
              <button onClick={startRecording} className="bg-primary-fixed text-white font-headline py-2 px-4 rounded mr-2">
                Bắt đầu ghi âm
              </button>
            )}
            <button onClick={submitAnswer} disabled={recording || audioChunks.length === 0} className="bg-primary-fixed text-white font-headline py-2 px-4 rounded">
              Gửi câu trả lời
            </button>
          </div>
        </div>
      ) : (
        <p>Đang tải câu hỏi...</p>
      )}
    </div>
  );
}

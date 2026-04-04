import React, { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';

export default function InterviewResult() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [responses, setResponses] = useState<any[]>([]);

  useEffect(() => {
    const fetchResult = async () => {
      // Assuming the latest session for the user
      const user = supabase.auth.user();
      if (!user) return router.push('/login');
      const { data: sessData, error: sessErr } = await supabase
        .from('interview_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      if (sessErr) return console.error(sessErr);
      setSession(sessData);
      const { data: respData, error: respErr } = await supabase
        .from('interview_responses')
        .select('*')
        .eq('session_id', sessData.id);
      if (respErr) return console.error(respErr);
      setResponses(respData);
    };
    fetchResult();
  }, []);

  if (!session) return <p>Đang tải kết quả...</p>;

  const totalScore = responses.reduce((sum, r) => sum + (r.score || 0), 0);
  const avgScore = responses.length ? (totalScore / responses.length).toFixed(1) : 'N/A';

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-headline mb-4">Kết quả Phỏng vấn AI</h1>
      <p className="font-body mb-2">Vị trí: {session.position}</p>
      <p className="font-body mb-2">Ngôn ngữ: {session.language}</p>
      <p className="font-body mb-4">Điểm trung bình: {avgScore}</p>
      <div className="space-y-4">
        {responses.map((r, idx) => (
          <div key={idx} className="border p-3 rounded">
            <p className="font-body"><strong>Câu hỏi {idx + 1}:</strong> {r.question_text || '—'}</p>
            <p className="font-body"><strong>Phản hồi AI:</strong> {r.ai_feedback || '—'}</p>
            <p className="font-body"><strong>Điểm:</strong> {r.score ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

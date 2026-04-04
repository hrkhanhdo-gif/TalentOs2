import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry } from '@/lib/ai-utils';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { session_id, position, language, responses, level = 'Medium' } = await req.json();

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

    console.log(`AI Interview: Evaluating session ${session_id} for ${position} at ${level} level`);

    const levelInstructions: Record<string, string> = {
      'Easy': 'Đánh giá với tư cách Talent Acquisition (TA): Chấm điểm nương tay (khích lệ), tập trung vào sự phù hợp văn hóa, thái độ và kỹ năng cơ bản.',
      'Medium': 'Đánh giá với tư cách HR Manager: Chấm điểm công bằng, chuyên nghiệp. Tập trung vào kinh nghiệm thực tế, kỹ năng mềm và khả năng giải quyết vấn đề.',
      'Hard': 'Đánh giá với tư cách CHRO / Hiring Manager: Chấm điểm KHẮT KHE, tiêu chuẩn cực cao. Tập trung vào tư duy chiến lược, tầm nhìn, sự sắc bén và khả năng chịu áp lực.'
    };

    const prompt = `
Bạn là Chuyên gia Tuyển dụng AI cao cấp. Hãy đánh giá kết quả buổi phỏng vấn giả lập sau đây.
Vị trí: ${position} / Cấp độ đánh giá: ${level}
${levelInstructions[level] || levelInstructions['Medium']}
Ngôn ngữ: ${language === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'}

Nội dung phỏng vấn (Dưới dạng câu hỏi và câu trả lời):
${responses.map((r: any, i: number) => `Câu hỏi ${i+1}: ${r.question}\nTrả lời: ${r.answer || '(Ứng viên không trả lời)'}`).join('\n\n')}

Yêu cầu đánh giá:
1. Tổng điểm (thang điểm 10). Tổng điểm phải phản ánh đúng độ khó ${level}.
2. Nhận xét tổng quan về buổi phỏng vấn (2-3 câu súc tích).
3. Đánh giá chi tiết cho TỪNG câu hỏi kèm điểm số và phản hồi góp ý cụ thể.
4. Phân tích Thái độ & Cảm xúc (Soft Skills & Sentiment): Dựa trên cách trả lời, hãy nhận xét về thái độ (tích cực/bi quan), cảm xúc (tự tin/lo lắng) và các kỹ năng mềm bộc lộ qua ngôn từ.
5. Chấm điểm 4 trụ cột năng lực (0-100%): Kỹ năng giao tiếp, Kiến thức chuyên môn, Giải quyết vấn đề, Sự tự tin.

Trả về MỘT ĐỐI TƯỢNG JSON duy nhất đúng định dạng sau (không thêm văn bản khác):
{
  "totalScore": 8.5,
  "score": 85,
  "summary": "Phần giới thiệu tốt, tuy nhiên cần chi tiết hơn về mặt kỹ thuật trong câu 3.",
  "feedback": "Phần giới thiệu tốt, tuy nhiên cần chi tiết hơn về mặt kỹ thuật trong câu 3.",
  "details": [
    { "question": "...", "answer": "...", "score": 9.0, "feedback": "..." },
    ...
  ],
  "skills": [
    { "name": "Kỹ năng giao tiếp", "level": 90 },
    { "name": "Kiến thức chuyên môn", "level": 85 },
    { "name": "Giải quyết vấn đề", "level": 75 },
    { "name": "Sự tự tin", "level": 95 }
  ],
  "softSkills": {
    "sentiment": "Tích cực/Hào hứng",
    "attitude": "Cầu thị, trung thực",
    "evaluation": "Ứng viên có kỹ năng mềm tốt, biết cách lắng nghe và phản hồi gãy gọn."
  }
}
`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetchWithRetry(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.2, response_mime_type: "application/json" }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error?.message || response.statusText;
        return NextResponse.json({ error: `Gemini API Error: ${msg}` }, { status: response.status });
    }

    const resultData = await response.json();
    const evaluationText = resultData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    let evaluation;
    try {
        evaluation = JSON.parse(evaluationText);
    } catch (e) {
        console.error("Evaluation Parse Error:", evaluationText);
        throw new Error("Không thể phân tích kết quả từ AI.");
    }

    // Update Supabase Session (Optional - compatibility with legacy AI interview)
    try {
        if (session_id && !session_id.startsWith('temp-')) {
            const { data: session } = await supabase.from('interview_sessions').select('id').eq('id', session_id).single();
            if (session) {
                await supabase.from('interview_sessions').update({
                    overall_score: evaluation.totalScore,
                    overall_feedback: evaluation.summary,
                    status: 'completed'
                }).eq('id', session_id);

                const responseInserts = responses.map((r: any, i: number) => ({
                    session_id,
                    transcript: typeof r === 'string' ? r : r.answer,
                    score: evaluation.details[i]?.score || 0,
                    feedback: evaluation.details[i]?.feedback || ''
                }));
                await supabase.from('interview_responses').insert(responseInserts);
            }
        }
    } catch (dbError) {
        console.warn("Skip DB update in evaluate API (Session might belong to Test Center):", dbError);
    }

    return NextResponse.json(evaluation);

  } catch (error: any) {
    console.error("AI Interview Evaluate Error:", error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}

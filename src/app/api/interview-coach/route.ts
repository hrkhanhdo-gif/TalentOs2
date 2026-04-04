import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry } from '@/lib/ai-utils';

const apiKey = (process.env.GEMINI_API_KEY || '').trim();

// Câu hỏi mẫu theo vị trí
const STARTER_QUESTIONS: Record<string, string[]> = {
    marketing: [
        'Hãy kể về chiến dịch marketing thành công nhất bạn từng thực hiện?',
        'Bạn đo lường ROI của chiến dịch như thế nào?',
        'Bạn theo dõi xu hướng thị trường bằng cách nào?',
    ],
    engineering: [
        'Mô tả kiến trúc hệ thống phức tạp nhất bạn từng thiết kế?',
        'Bạn xử lý technical debt trong dự án như thế nào?',
        'Hãy kể về một bug khó nhất bạn từng fix?',
    ],
    sales: [
        'Bạn tiếp cận một khách hàng khó tính như thế nào?',
        'Kể về lần bạn vượt chỉ tiêu doanh số ấn tượng nhất?',
        'Bạn quản lý sales pipeline của mình như thế nào?',
    ],
    hr: [
        'Bạn xử lý xung đột nội bộ giữa nhân viên như thế nào?',
        'Kể về chiến lược tuyển dụng hiệu quả nhất bạn áp dụng?',
        'Bạn đo lường mức độ gắn kết nhân viên bằng những chỉ số nào?',
    ],
    general: [
        'Hãy giới thiệu ngắn gọn về bản thân và lý do bạn muốn ứng tuyển vị trí này?',
        'Điểm mạnh lớn nhất của bạn là gì và hãy minh chứng bằng ví dụ cụ thể?',
        'Bạn xử lý áp lực và deadline như thế nào?',
        'Trong 5 năm tới bạn muốn phát triển sự nghiệp theo hướng nào?',
        'Kể về một thất bại bạn đã học được nhiều nhất?',
    ],
};

function parseSafeJson(text: string) {
    try {
        const match = text.match(/\{[\s\S]*\}/);
        return match ? JSON.parse(match[0]) : JSON.parse(text);
    } catch {
        return null;
    }
}

async function callGemini(prompt: string, temperature = 0.7) {
    if (!apiKey) throw new Error("Chưa cấu hình API Key cho Gemini.");

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetchWithRetry(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature, response_mime_type: "application/json" }
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export async function POST(req: NextRequest) {
    try {
        const { role = 'general', questionIndex = 0, userAnswer, conversationHistory = [], userId } = await req.json();

        const roleKey = (role as string).toLowerCase();
        const questions = STARTER_QUESTIONS[roleKey] || STARTER_QUESTIONS.general;

        // Mode 1: Lấy câu hỏi tiếp theo (không có userAnswer)
        if (!userAnswer) {
            const question = questions[questionIndex % questions.length];
            return NextResponse.json({ question, questionIndex });
        }

        // Mode 2: Phân tích câu trả lời của user
        const currentQuestion = questions[(questionIndex - 1 + questions.length) % questions.length];

        const prompt = `Bạn là AI Interview Coach chuyên nghiệp đang hỗ trợ ứng viên luyện phỏng vấn vị trí ${role}.

Câu hỏi phỏng vấn: "${currentQuestion}"
Câu trả lời của ứng viên: "${userAnswer}"

Hãy phân tích và trả về JSON:
{
  "score": (số 1-10),
  "feedback": "Nhận xét tổng quan về câu trả lời (2-3 câu)",
  "strengths": ["điểm mạnh 1", "điểm mạnh 2"],
  "improvements": ["cần cải thiện 1", "cần cải thiện 2"],
  "sample_answer": "Câu trả lời mẫu ngắn gọn theo cấu trúc STAR",
  "next_question": "${questions[questionIndex % questions.length]}"
}

Phân tích thực tế, cụ thể, và khích lệ. Chỉ trả về JSON.`;

        const responseText = await callGemini(prompt, 0.7);
        const parsed = parseSafeJson(responseText);

        if (!parsed) {
            return NextResponse.json({ error: 'AI không phân tích được câu trả lời' }, { status: 500 });
        }

        // Lưu log lịch sử dùng AI_INTERVIEW nếu có userId
        if (userId && userAnswer) {
            try {
                const { createClient } = await import('@supabase/supabase-js');
                const supabase = createClient(
                    process.env.NEXT_PUBLIC_SUPABASE_URL!,
                    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
                );
                await supabase.from('ai_usage_logs').insert({
                    candidate_id: userId,
                    feature: 'AI_INTERVIEW',
                    tokens_used: 1
                });
            } catch (err) {}
        }

        return NextResponse.json({
            score: parsed.score ?? 7,
            feedback: parsed.feedback ?? 'Câu trả lời tốt, cần bổ sung ví dụ cụ thể hơn.',
            strengths: parsed.strengths ?? [],
            improvements: parsed.improvements ?? [],
            sample_answer: parsed.sample_answer ?? '',
            next_question: parsed.next_question ?? questions[questionIndex % questions.length],
            questionIndex,
        });
    } catch (error: any) {
        console.error('Interview Coach API error:', error);
        return NextResponse.json({ error: 'AI đang bận, vui lòng thử lại.' }, { status: 500 });
    }
}

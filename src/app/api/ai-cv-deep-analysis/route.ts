import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry, extractJSON } from '@/lib/ai-utils';

export async function POST(req: NextRequest) {
    try {
        const { text, type, position } = await req.json();

        if (!text) return NextResponse.json({ error: 'Missing CV text' }, { status: 400 });

        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

        let prompt = '';
        if (type === 'salary') {
            prompt = `
Bạn là một chuyên gia tư vấn lương thưởng (C&B) quốc tế am hiểu thị trường Việt Nam. 
Dựa vào nội dung CV hoặc dữ liệu phân tích dưới đây và vị trí mục tiêu là "${position || 'phù hợp nhất'}", hãy dự báo mức lương thị trường hiện tại (VND).

Phân tích các yếu tố: Số năm kinh nghiệm, kỹ năng tech stack, cấp độ (Junior/Mid/Senior/Lead) và quy mô dự án.

Yêu cầu cực kỳ quan trọng: CHỈ TRẢ VỀ JSON DUY NHẤT. KHÔNG CÓ LỜI CHÀO, KHÔNG GIỚI THICH NGOÀI LỀ.
Định dạng JSON bắt buộc:
{
  "salaryRange": "Loảng lương gợi ý (ví dụ: 25.000.000 - 40.000.000 VND)",
  "explanation": "Giải thích ngắn gọn tại sao dựa trên kinh nghiệm và kỹ năng trong CV.",
  "negotiationTips": ["Mẹo 1", "Mẹo 2", "Mẹo 3"]
}

Dữ liệu đầu vào:
${text.substring(0, 10000)}
`;
        } else if (type === 'skill_gap') {
            prompt = `
Bạn là một chuyên gia đào tạo và phát luyện (L&D) trong ngành công nghệ. 
Dựa vào dữ liệu CV dưới đây và vị trí mục tiêu là "${position || 'phù hợp nhất'}", hãy phân tích "Khoảng trống kỹ năng" (Skill Gap) so với tiêu chuẩn ngành hiện nay.

Yêu cầu cực kỳ quan trọng: CHỈ TRẢ VỀ JSON DUY NHẤT. KHÔNG CÓ LỜI CHÀO, KHÔNG GIẢI THÍCH NGOÀI LỀ.
Định dạng JSON bắt buộc:
{
  "missingSkills": ["Danh sách 3-5 kỹ năng/công cụ quan trọng còn thiếu"],
  "trendingSkills": ["Danh sách các kỹ năng xu hướng nên học thêm"],
  "learningPath": "Gợi ý lộ trình học tập ngắn gọn trong 3-6 tháng tới."
}

Dữ liệu đầu vào:
${text.substring(0, 10000)}
`;
        }

        if (!prompt) return NextResponse.json({ error: 'Invalid analysis type' }, { status: 400 });

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const response = await fetchWithRetry(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { 
                    temperature: 0.1,
                    response_mime_type: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gemini API Error (${response.status}): ${errorText}`);
        }

        const resultData = await response.json();
        const rawResponse = resultData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const evaluation = extractJSON(rawResponse);

        if (!evaluation) {
            throw new Error("Không thể phân tích dữ liệu từ AI.");
        }

        return NextResponse.json(evaluation);
    } catch (error: any) {
        console.error('Deep Analysis Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

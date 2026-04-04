import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry, extractJSON } from '@/lib/ai-utils';

export async function POST(req: NextRequest) {
    try {
        const { cvText } = await req.json();

        if (!cvText) return NextResponse.json({ error: 'Missing CV text' }, { status: 400 });

        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

        const prompt = `
Bạn là một chuyên gia hoạch định chiến lược sự nghiệp. 
Dựa vào CV dưới đây, hãy dự đoán lộ trình phát triển sự nghiệp trong 5 năm tới của ứng viên này.

Yêu cầu cực kỳ quan trọng: CHỈ TRẢ VỀ JSON DUY NHẤT. KHÔNG CÓ LỜI CHÀO, KHÔNG CÓ GIẢI THÍCH NGOÀI LỀ.
Định dạng JSON:
{
  "futureRoles": [
    { "title": "Chức danh 1 (Ngắn hạn - 1 năm)", "why": "Tại sao phù hợp" },
    { "title": "Chức danh 2 (Trung hạn - 3 năm)", "why": "Tại sao phù hợp" },
    { "title": "Chức danh 3 (Dài hạn - 5 năm)", "why": "Tại sao phù hợp" }
  ],
  "requiredSteps": ["3-5 bước hành động cụ thể để đạt được lộ trình này"],
  "longTermPotential": "Đánh giá tiềm năng dài hạn của ứng viên này."
}

CV Content:
${cvText.substring(0, 10000)}
`;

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
        const result = extractJSON(rawResponse);

        if (!result) {
            throw new Error("Không thể phân tích dữ liệu lộ trình sự nghiệp.");
        }

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Career Pathing Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

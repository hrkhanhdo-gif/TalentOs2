import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry, extractJSON } from '@/lib/ai-utils';

export async function POST(req: NextRequest) {
    try {
        const { section, jobTitle, currentContent } = await req.json();

        if (!section) return NextResponse.json({ error: 'Missing section name' }, { status: 400 });

        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

        const prompts: Record<string, string> = {
            'summary': `Bạn là một chuyên gia viết CV. Hãy viết 3 đoạn văn mẫu "Mục tiêu nghề nghiệp" chuyên nghiệp và thu hút cho vị trí "${jobTitle}". 
                         Mỗi đoạn nên khoảng 2-3 câu. Trả về dưới dạng mảng JSON các chuỗi ký tự.`,
            'experience': `Bạn là chuyên gia nhân sự. Hãy gợi ý 3 cách viết mô tả công việc (bullet points) chuyên nghiệp cho vị trí "${jobTitle}" tại một công ty. 
                            Tập trung vào thành tựu và con số. Trả về dưới dạng mảng JSON các chuỗi ký tự.`,
            'skills': `Hãy liệt kê 5-8 kỹ năng quan trọng (cả cứng và mềm) cho vị trí "${jobTitle}". Trả về dưới dạng mảng JSON các đối tượng {name, level}.`
        };

        const basePrompt = prompts[section] || `Hãy gợi ý nội dung chuyên nghiệp cho mục "${section}" của CV vị trí "${jobTitle}". Trả về 3 phương án dưới dạng mảng JSON.`;
        const prompt = `${basePrompt}\n\nYêu cầu cực kỳ quan trọng: CHỈ TRẢ VỀ JSON DUY NHẤT. KHÔNG CÓ LỜI CHÀO, KHÔNG CÓ GIẢI THÍCH NGOÀI LỀ.`;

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
        const rawResponse = resultData.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
        const suggestions = extractJSON(rawResponse);

        if (!suggestions) {
            throw new Error("Không thể phân tích dữ liệu gợi ý CV.");
        }

        return NextResponse.json({ suggestions });
    } catch (error: any) {
        console.error('AI CV Suggest Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

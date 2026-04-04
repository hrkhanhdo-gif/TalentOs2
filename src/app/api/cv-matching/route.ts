import { NextRequest, NextResponse } from 'next/server';
import { createRequire } from 'module';
import { fetchWithRetry } from '@/lib/ai-utils';
const require = createRequire(import.meta.url);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const fileCV = formData.get('fileCV') as File | null;
    const fileJD = formData.get('fileJD') as File | null;
    const textCV = formData.get('textCV') as string || '';
    const textJD = formData.get('textJD') as string || '';

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

    const pdfParser = require('pdf-parse/lib/pdf-parse.js');
    const mammoth = require('mammoth');

    async function extractText(file: File | null, fallbackText: string): Promise<string> {
      if (!file) return fallbackText;
      const buffer = Buffer.from(await file.arrayBuffer());
      
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const data = await pdfParser(buffer);
        return data.text || '';
      } else if (file.name.toLowerCase().endsWith('.docx')) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value || '';
      }
      return fallbackText;
    }

    const finalCVText = await extractText(fileCV, textCV);
    const finalJDText = await extractText(fileJD, textJD);

    if (!finalCVText || !finalJDText) {
      return NextResponse.json({ error: 'Thiếu nội dung CV hoặc JD để phân tích.' }, { status: 400 });
    }

    console.log(`AI Matcher: Processing CV (${finalCVText.length} chars) vs JD (${finalJDText.length} chars)`);

    const prompt = `
Bạn là một chuyên gia tuyển dụng (HR Tech Specialist) chuyên về tối ưu hóa hồ sơ theo chuẩn ATS.
Nhiệm vụ của bạn là so sánh CV của ứng viên với Mô tả công việc (JD) được cung cấp.

Hãy phân tích theo 3 giai đoạn và trả về MỘT OBJECT JSON DUY NHẤT:
1. ĐÁNH GIÁ (Evaluation): Chấm điểm 0-100 và dữ liệu biểu đồ Radar (trục 0-100) cho: Nội dung, Kỹ năng, Định dạng, Các mục, Phong cách.
2. SỬA ĐỔI (Editing): Đưa ra các lời khuyên cụ thể để sửa CV khớp với JD hơn.
3. COVER LETTER: Một bản nháp Cover Letter chuyên nghiệp.

ĐỊNH DẠNG JSON YÊU CẦU (Đảm bảo JSON hợp lệ, không có markdown text bên ngoài):
{
  "matchScore": 75,
  "summary": "Tóm tắt mức độ phù hợp...",
  "radarData": [
    { "subject": "Nội dung", "value": 80 },
    { "subject": "Kỹ năng", "value": 65 },
    { "subject": "Định dạng", "value": 90 },
    { "subject": "Các mục", "value": 85 },
    { "subject": "Phong cách", "value": 70 }
  ],
  "highlights": ["Điểm mạnh 1", "Điểm mạnh 2"],
  "improvements": ["Điểm cần sửa 1", "Điểm cần sửa 2"],
  "sections": {
    "content": { "score": 80, "desc": "Mô tả phần nội dung...", "checkpoints": ["Đã có X", "Thiếu Y"] },
    "skills": { 
        "hardSkills": [{ "name": "Java", "match": true }, { "name": "AWS", "match": false }],
        "softSkills": [{ "name": "Teamwork", "match": true }]
    },
    "format": { "score": 90, "desc": "Định dạng ổn..." },
    "style": { "score": 70, "desc": "Giọng văn chuyên nghiệp nhưng hơi lạm dụng sáo rỗng...", "buzzwords": ["Motivated", "Hardworking"] }
  },
  "editAdvice": [
    { "original": "Đoạn văn cũ trong CV...", "suggested": "Đoạn văn mới tối ưu...", "reason": "Tại sao cần sửa?" }
  ],
  "coverLetterDraft": "Kính gửi ban tuyển dụng..."
}

JD (Mô tả công việc):
${finalJDText.substring(0, 5000)}

CV (Hồ sơ ứng viên):
${finalCVText.substring(0, 8000)}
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
        const errorText = await response.text();
        console.error("AI Matcher: Gemini Error:", errorText);
        let userErrorMessage = `Hệ thống AI đang bận (${response.status})`;
        if (response.status === 503 || response.status === 429) {
            userErrorMessage = "Hệ thống AI hiện đang quá tải. Vui lòng thử lại sau giây lát.";
        }
        return NextResponse.json({ error: userErrorMessage }, { status: 500 });
    }

    const resultData = await response.json();
    let responseText = resultData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    
    return NextResponse.json(JSON.parse(responseText));

  } catch (error: any) {
    console.error("AI Matcher Error:", error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}

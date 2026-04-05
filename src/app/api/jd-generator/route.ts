import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry } from '@/lib/ai-utils';
import { isFeatureEnabled } from '@/lib/feature';
import { usageApi } from '@/lib/usage';

const apiKey = (process.env.GEMINI_API_KEY || '').trim();

function parseSafeJson(text: string) {
    try {
        const match = text.match(/\{[\s\S]*\}/);
        return match ? JSON.parse(match[0]) : JSON.parse(text);
    } catch {
        return null;
    }
}

async function callGemini(prompt: string, temperature = 1.0) {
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
        if (!(await isFeatureEnabled('jd_generator'))) {
            return NextResponse.json({ error: 'Tính năng Tạo JD chưa được kích hoạt cho tổ chức của bạn.' }, { status: 403 });
        }

        if (!(await usageApi.checkLimit('jd_generator'))) {
            return NextResponse.json({ error: 'Hết lượt tạo JD cho gói cước hiện tại.' }, { status: 403 });
        }
        
        const body = await req.json();
        const { position, department, requirements, experience, mode = 'jd' } = body;

        if (mode === 'summarize') {
            // Tóm tắt văn bản
            const { text } = body;
            if (!text?.trim()) return NextResponse.json({ error: 'Văn bản không được trống' }, { status: 400 });

            const prompt = `Tóm tắt văn bản sau thành 5 gạch đầu dòng ngắn gọn, súc tích bằng tiếng Việt:

"${text}"

Trả về JSON: { "summary": ["điểm 1", "điểm 2", "điểm 3", "điểm 4", "điểm 5"] }`;

            const responseText = await callGemini(prompt, 0.7);
            const parsed = parseSafeJson(responseText);
            return NextResponse.json({ summary: parsed?.summary ?? [] });
        }

        if (mode === 'email') {
            // Viết Email AI
            const { context, tone = 'professional' } = body;
            if (!context?.trim()) return NextResponse.json({ error: 'Nội dung không được trống' }, { status: 400 });

            const prompt = `Soạn email chuyên nghiệp bằng tiếng Việt với giọng văn ${tone === 'friendly' ? 'thân thiện' : 'trang trọng'} dựa trên yêu cầu:

"${context}"

Trả về JSON: { "subject": "Tiêu đề email", "body": "Nội dung email đầy đủ" }`;

            const responseText = await callGemini(prompt, 0.7);
            const parsed = parseSafeJson(responseText);
            return NextResponse.json({ subject: parsed?.subject ?? '', body: parsed?.body ?? '' });
        }

        // Default: Tạo JD
        if (!position?.trim()) {
            return NextResponse.json({ error: 'Vị trí công việc không được trống' }, { status: 400 });
        }

        const prompt = `Bạn là chuyên gia nhân sự. Hãy tạo Mô tả Công việc (JD) chuẩn SEO, chuyên nghiệp bằng tiếng Việt cho vị trí sau:

Vị trí: ${position}
Phòng ban: ${department || 'Chưa xác định'}
Yêu cầu: ${requirements || 'Theo tiêu chuẩn ngành'}
Kinh nghiệm: ${experience || '2+ năm'}

Tạo JD đầy đủ, hấp dẫn ứng viên với các phần:
- Mô tả công ty (ngắn gọn)
- Mô tả công việc (5-7 gạch đầu dòng)
- Yêu cầu ứng viên (5-6 điểm)
- Quyền lợi (4-5 điểm)
- Cách ứng tuyển

Trả về JSON:
{
  "title": "Tiêu đề JD thu hút",
  "slug_keywords": ["keyword1", "keyword2", "keyword3"],
  "jd_content": "Toàn bộ nội dung JD được format đẹp",
  "requirements": ["yêu cầu 1", "yêu cầu 2"],
  "benefits": ["quyền lợi 1", "quyền lợi 2"]
}`;

        const responseText = await callGemini(prompt, 1.0);
        const parsed = parseSafeJson(responseText);

        if (!parsed) {
            return NextResponse.json({ error: 'AI không tạo được JD' }, { status: 500 });
        }

        // Ghi log sử dụng AI
        await usageApi.logUsage('jd_generator', 1, { position });

        return NextResponse.json({
            title: parsed.title ?? `${position} - ${department}`,
            slug_keywords: parsed.slug_keywords ?? [],
            jd_content: parsed.jd_content ?? '',
            requirements: parsed.requirements ?? [],
            benefits: parsed.benefits ?? [],
        });
    } catch (error: any) {
        console.error('JD Generator API error:', error);
        return NextResponse.json({ error: 'AI đang bận, vui lòng thử lại.' }, { status: 500 });
    }
}

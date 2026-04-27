import { NextRequest, NextResponse } from 'next/server';
import { createRequire } from 'module';
import { fetchWithRetry, extractTextFromFile } from '@/lib/ai-utils';
import { supabase, getOrgId } from '@/lib/supabase';
import { isFeatureEnabled } from '@/lib/feature';
import { usageApi } from '@/lib/usage';

const require = createRequire(import.meta.url);

export async function POST(req: NextRequest) {
  try {
    if (!(await isFeatureEnabled('interview_coach'))) {
      return NextResponse.json({ error: 'Tính năng Interview Coach chưa được kích hoạt cho tổ chức của bạn.' }, { status: 403 });
    }

    if (!(await usageApi.checkLimit('ai_calls'))) {
      return NextResponse.json({ error: 'Hết lượt gọi AI cho gói cước hiện tại.' }, { status: 403 });
    }
    
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const position = formData.get('position') as string || '';
    const language = formData.get('language') as string || 'vi';
    const level = formData.get('level') as string || 'Medium';
    const gender = formData.get('gender') as string || 'Female';
    const questionCount = parseInt(formData.get('questionCount') as string || '10');
    const jdText = formData.get('jdText') as string || '';
    const userId = formData.get('userId') as string || '';

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

    const pdfParser = require('pdf-parse/lib/pdf-parse.js');
    const mammoth = require('mammoth');

    console.log(`AI Interview: Generating ${questionCount} questions at ${level} level for ${position}`);

    const cvText = file ? await extractTextFromFile(file, '', pdfParser, mammoth) : '';
    
    const personaMap: Record<string, string> = {
      'Easy': 'Talent Acquisition (TA) - tập trung vào văn hóa, thái độ và kỹ năng cơ bản. Ngôn ngữ thân thiện, khích lệ.',
      'Medium': 'HR Manager - tập trung vào kinh nghiệm chuyên môn, kỹ năng mềm và khả năng thích nghi. Ngôn ngữ chuyên nghiệp, điềm đạm.',
      'Hard': 'CHRO / Hiring Manager - tập trung vào tư duy chiến lược, khả năng giải quyết vấn đề phức tạp và tầm nhìn. Ngôn ngữ sắc bén, đòi hỏi cao.'
    };

    const prompt = `
Bạn là một chuyên gia tuyển dụng ${gender === 'Male' ? 'Nam' : 'Nữ'} trong vai trò ${personaMap[level] || personaMap['Medium']}.
Hãy tạo đúng ${questionCount} câu hỏi phỏng vấn mô phỏng thực tế cho vị trí: ${position}.

${jdText ? `Mô tả công việc (JD):\n${jdText}\n` : ''}

${cvText ? `Dựa trên CV của ứng viên:\n${cvText.substring(0, 8000)}\n` : 'Dựa trên kinh nghiệm phổ biến cho vị trí này.'}

Yêu cầu:
1. Câu hỏi phải sát với kinh nghiệm thực tế (nếu có CV) và yêu cầu của vị trí ${position} ${jdText ? '(dựa theo JD cung cấp)' : ''}.
2. Độ khó của câu hỏi phải tương xứng với cấp độ ${level}.
3. Cấu trúc bộ câu hỏi: 
   - 1 câu phá băng.
   - Các câu hỏi chuyên sâu về kỹ năng, kinh nghiệm và tình huống (STAR method).
   - 1-2 câu về văn hóa hoặc định hướng.
4. Trả về MỘT MẢNG JSON các chuỗi câu hỏi (không thêm văn bản ngoài JSON).

Định dạng JSON yêu cầu:
["Câu hỏi 1", "Câu hỏi 2", ...]
`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetchWithRetry(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { 
                temperature: 0.2, 
                response_mime_type: "application/json",
                maxOutputTokens: 2048
            }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error?.message || response.statusText;
        return NextResponse.json({ error: `Gemini API Error: ${msg}` }, { status: response.status });
    }

    const resultData = await response.json();
    const rawText = resultData.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('').trim() || "[]";
    
    let questions: string[] = [];
    try {
        // Dọn dẹp Markdown
        const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '').trim();
        const parsed = JSON.parse(cleaned);
        questions = Array.isArray(parsed) ? parsed : (parsed.questions || []);
    } catch (e) {
        console.error("JSON Parse Error in generate:", rawText);
        // Fallback: Nếu là mảng bị cắt, thử dùng regex để nhặt các câu hỏi
        const matches = rawText.match(/"([^"]+)"/g);
        if (matches && matches.length > 2) {
            questions = matches.map(m => m.replace(/"/g, '')).filter(q => q.length > 10 && !q.includes('question'));
        }

        if (questions.length === 0) {
            questions = [
                `Hãy giới thiệu về bản thân và kinh nghiệm liên quan đến vị trí ${position}.`,
                "Dự án nào bạn cảm thấy tự hào nhất và vai trò của bạn trong đó là gì?",
                "Làm thế nào để bạn cập nhật kiến thức chuyên môn mới nhất?",
                "Hãy kể về một lần bạn gặp xung đột trong nhóm và cách bạn giải quyết nó.",
                `Tại sao bạn lại chọn ứng tuyển vào vị trí ${position} tại thời điểm này?`
            ];
        }
    }

    // Save to Supabase (attempt to include new columns)
    let sessionId = 'temp-' + Date.now();
    try {
        const { data: session, error: sErr } = await supabase.from('interview_sessions').insert({
            user_id: userId || null,
            org_id: getOrgId() || null,
            position,
            language,
            status: 'in_progress',
            difficulty_level: level,
            interviewer_gender: gender,
            question_count: questionCount,
            jd_text: jdText
        }).select().single();

        if (!sErr && session) {
            sessionId = session.id;
            const questionInserts = questions.map((q: string, i: number) => ({
                session_id: sessionId,
                org_id: getOrgId() || null,
                question_text: q,
                sort_order: i
            }));
            await supabase.from('interview_questions').insert(questionInserts);
        } else {
            console.warn("Session creation fallback (DB might not have new columns):", sErr);
            // Fallback to basic fields if new columns fail
            const { data: basicSession } = await supabase.from('interview_sessions').insert({
                user_id: userId || null,
                org_id: getOrgId() || null,
                position,
                language,
                status: 'in_progress'
            }).select().single();
            if (basicSession) sessionId = basicSession.id;
        }
    } catch (dbErr) {
        console.error("DB Error in generate:", dbErr);
    }

    // Ghi log sử dụng AI
    await usageApi.logUsage('ai_calls', 1, { position });

    return NextResponse.json({ session_id: sessionId, questions });

  } catch (error: any) {
    console.error("AI Interview Generate Error:", error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}

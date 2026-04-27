import { NextRequest, NextResponse } from 'next/server';
import { fetchWithRetry } from '@/lib/ai-utils';
import { supabase, getOrgId } from '@/lib/supabase';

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

LƯU Ý QUAN TRỌNG VỀ GIỌNG NÓI (PHẢI ĐỌC KỸ VÀ ÁP DỤNG):
Toàn bộ câu trả lời của ứng viên là output từ Speech-to-Text (STT) với giọng Việt Nam. Do đó rất hay bị sai chính tả các từ tiếng Anh chuyên ngành. 
Bạn **PHẢI** chủ động sửa lỗi và hiểu đúng ý ứng viên trước khi chấm điểm.

Các ví dụ lỗi phổ biến cần sửa:
- "linh tinh" / "link tin" → LinkedIn
- "sọt sinh" / "sọt sinh ứng viên" → Sourcing (tìm kiếm ứng viên)
- "ai" → AI
- "giê vờ" / "java" → Java
- "ga mê đê vê lốp pơ" → Game Developer
- "rắc tơ" / "ri ắc" → React
- "nốt js" → Node.js
- "phờ ron ten" → Frontend
- "bắc ken" → Backend
- "ten so phờ lo" → TensorFlow
- "kiu benê tê" → Kubernetes
- "dốc cơ" → Docker

Hãy suy luận ngữ cảnh để sửa lỗi trước khi đánh giá chất lượng câu trả lời. Chỉ chấm điểm dựa trên ý nghĩa thực sự sau khi đã sửa, không chấm điểm theo literal text (nghĩa đen văn bản lỗi).

Nội dung phỏng vấn (Dưới dạng câu hỏi và câu trả lời):
${responses.map((r: any, i: number) => `Câu hỏi ${i+1}: ${r.question}\nTrả lời: ${r.answer || '(Ứng viên không trả lời)'}`).join('\n\n')}

Yêu cầu đánh giá:
1. Tổng điểm (thang điểm 10).
2. Nhận xét tổng quan (2-3 câu).
3. Đánh giá chi tiết cho TỪNG câu hỏi.
4. Phân tích Thái độ & năng lực.
5. Đảm bảo JSON hợp lệ, KHÔNG thêm văn bản ngoài JSON.

BẮT BUỘC phải trả về đúng cấu trúc sau và hoàn chỉnh:
{
  "totalScore": number (0-10),
  "summary": "Nhận xét tổng quan",
  "details": [
    {
      "question": "Câu hỏi gốc",
      "original_answer": "Câu trả lời thô từ STT",
      "corrected_answer": "Phiên bản đã sửa lỗi STT",
      "score": number,
      "feedback": "Nhận xét chi tiết"
    }
  ],
  "skills": [
    { "name": "Tên kỹ năng", "level": number (0-100) }
  ],
  "softSkills": {
    "sentiment": "Tích cực / Trung lập / Tiêu cực",
    "attitude": "...",
    "evaluation": "..."
  }
}
`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${apiKey}`;
    const response = await fetchWithRetry(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { 
                temperature: 0.2, 
                response_mime_type: "application/json",
                maxOutputTokens: 4096
            }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error?.message || response.statusText;
        return NextResponse.json({ error: `Gemini API Error: ${msg}` }, { status: response.status });
    }

    const resultData = await response.json();
    let evaluationText = resultData.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('').trim() || "{}";
    
    // Dọn dẹp mạnh
    evaluationText = evaluationText
        .replace(/```json\s*/g, '')
        .replace(/```\s*$/g, '')
        .replace(/^[\s\n]*\{/g, '{') // Loại bỏ text thừa trước dấu {
        .trim();

    let evaluation: any;
    try {
        evaluation = JSON.parse(evaluationText);
    } catch (parseError) {
        console.error("JSON Parse Failed. Raw text samples:", evaluationText.substring(0, 500));

        // Fallback regex mạnh mẽ
        const scoreMatch = evaluationText.match(/"totalScore"\s*:\s*([\d.]+)/i) || evaluationText.match(/"score"\s*:\s*([\d.]+)/i);
        const summaryMatch = evaluationText.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/s) || evaluationText.match(/"feedback"\s*:\s*"((?:[^"\\]|\\.)*)"/s);

        if (scoreMatch) {
            evaluation = {
                totalScore: parseFloat(scoreMatch[1]),
                summary: summaryMatch ? summaryMatch[1].replace(/\\"/g, '"') : "Dữ liệu trả về bị ngắt quãng, hệ thống đã trích xuất điểm số dự phòng.",
                details: [],
                skills: [
                    { name: "Kỹ năng chuyên môn", level: 60 },
                    { name: "Giải quyết vấn đề", level: 60 },
                    { name: "Giao tiếp", level: 60 },
                    { name: "Thái độ", level: 60 }
                ],
                softSkills: { 
                    sentiment: "Trung lập", 
                    attitude: "Chưa rõ", 
                    evaluation: "Dữ liệu trả về bị cắt ngang, hệ thống đã dùng giá trị mặc định." 
                }
            };
        } else {
            return NextResponse.json({ 
                error: "AI trả về định dạng không hợp lệ. Vui lòng thử lại.",
                raw: evaluationText.substring(0, 300)
            }, { status: 422 });
        }
    }

    // Validate cấu trúc cơ bản
    if (!evaluation.totalScore || typeof evaluation.totalScore !== 'number') {
        evaluation.totalScore = 5.0; // fallback an toàn
    }

    try {
        if (session_id && !session_id.startsWith('temp-')) {
            const orgId = getOrgId();
            
            // Cập nhật session
            const { error: sessErr } = await supabase.from('interview_sessions').update({
                overall_score: evaluation.totalScore || evaluation.score / 10 || 0,
                overall_feedback: evaluation.summary || evaluation.feedback,
                status: 'completed'
            }).eq('id', session_id);

            if (sessErr) console.warn("Sess Update Error:", sessErr);

            // Lưu phản hồi chi tiết
            const responseInserts = responses.map((r: any, i: number) => ({
                session_id,
                org_id: orgId || null,
                transcript: typeof r === 'string' ? r : r.answer,
                score: evaluation.details?.[i]?.score || 0,
                feedback: evaluation.details?.[i]?.feedback || ''
            }));
            
            const { error: respErr } = await supabase.from('interview_responses').insert(responseInserts);
            if (respErr) console.warn("Resp Insert Error:", respErr);
        }
    } catch (dbError) {
        console.error("Critical DB Error in evaluate:", dbError);
        // Không throw lỗi ở đây để ứng viên vẫn thấy được kết quả AI vừa trả về
    }

    return NextResponse.json(evaluation);

  } catch (error: any) {
    console.error("AI Interview Evaluate Error:", error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}

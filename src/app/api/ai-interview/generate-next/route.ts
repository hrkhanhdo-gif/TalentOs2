import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { messages, position, level, language, context_question, jd_text, cv_text, interview_mode = 'Flexible' } = await req.json();

        if (!messages || messages.length === 0) {
            return NextResponse.json({ error: 'Missing conversation history' }, { status: 400 });
        }

        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

        const personaPrompt = `
You are an expert ${level === 'Easy' ? 'Talent Acquisition' : level === 'Hard' ? 'CHRO' : 'HR Manager'}. 
You are interviewing a candidate for the position of: ${position}.
Language: ${language === 'en' ? 'English' : 'Vietnamese'}.

CONTEXT:
${jd_text ? `- Job Description: "${jd_text}"` : ''}
${cv_text ? `- Candidate Resume: "${cv_text}"` : ''}

TASK: Generate the NEXT interview question.
INTERVIEW MODE: **${interview_mode}**.

LƯU Ý QUAN TRỌNG VỀ GIỌNG NÓI (RẤT QUAN TRỌNG):
Câu trả lời của ứng viên được chuyển từ giọng nói sang văn bản bằng STT, nên thường bị sai chính tả nặng với các thuật ngữ tiếng Anh do phát âm tiếng Việt. 
Hãy chủ động sửa và suy luận ý nghĩa thực sự dựa trên ngữ cảnh phỏng vấn kỹ thuật.

Các ví dụ phổ biến:
- "linh tinh", "linh tinh", "link tin" → LinkedIn
- "sọt sinh", "sọt sinh ứng viên", "source sinh" → Sourcing
- "ai", "a i" → AI (Artificial Intelligence)
- "giê vờ", "gia va", "j a v a" → Java
- "ga mê đê vê lốp pơ", "game đê vê lốp pơ" → Game Developer
- "rắc tơ", "reactơ", "ri ắc" → React
- "nốt js", "node js", "nốt giây" → Node.js
- "ten so phờ lo", "tensor flow" → TensorFlow
- "kiu benê tê", "kubernetes" → Kubernetes
- "dốc cơ", "docker" → Docker
- "phờ ron ten", "fron tend" → Frontend
- "bắc ken", "back ken" → Backend

Khi thấy các từ nghe giống tiếng Việt hoặc lạ, hãy dịch và hiểu theo nghĩa chuyên môn gần nhất trong lĩnh vực IT/Recruitment.

GUIDELINES:
1. ${interview_mode === 'Strict' 
    ? `STRICT MODE: Ask this specific question: "${context_question}".` 
    : `FLEXIBLE MODE: Base your question on: "${context_question || 'Relevant topics'}" and follow-up on previous answers.`
}
2. Khi theo dõi câu trả lời của candidate, hãy sửa lỗi STT trước khi hiểu nội dung, rồi đặt câu hỏi tiếp theo logic và chuyên nghiệp.
3. ABSOLUTELY NO preamble, NO social chatter, NO "Cám ơn bạn đã chia sẻ", NO giải thích.
4. START DIRECTLY with the question text only.

Bạn PHẢI trả về đúng định dạng JSON và KHÔNG được thêm bất kỳ ký tự nào ngoài JSON.
Không được thêm \`\`\`json hay giải thích gì thêm.
Ví dụ output đúng: {"question": "Nội dung câu hỏi ở đây"}

Conversation History:
${messages.map((m: any) => `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`).join('\n')}

OUTPUT FORMAT: {"question": "..."}
`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        
        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: personaPrompt }] }],
                generationConfig: { 
                    temperature: 0.2,
                    maxOutputTokens: 2048,
                    response_mime_type: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API Error: ${errorData.error?.message || response.statusText}`);
        }

        const resultData = await response.json();
        const rawText = resultData.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('').trim() || "{}";
        
        let nextQuestion = "Xin lỗi, tôi gặp chút trục trặc. Bạn có thể nhắc lại ý vừa rồi không?";

        try {
            // Dọn dẹp Markdown nếu AI tự ý thêm vào
            let cleaned = rawText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(cleaned);
            nextQuestion = parsed.question || nextQuestion;
        } catch (e) {
            console.error("JSON Parse failed, attempting Regex fallback. Raw:", rawText);
            // Regex fallback: Tìm nội dung trong trường "question" kể cả khi JSON bị cắt ngang
            const match = rawText.match(/"question"\s*:\s*"(.*?)"/s) || rawText.match(/"question"\s*:\s*"(.*)/s);
            if (match) {
                nextQuestion = match[1].replace(/\\"/g, '"').replace(/"$/, '').trim();
            }
        }

        return NextResponse.json({ question: nextQuestion });
    } catch (error: any) {
        console.error('Error generating next question:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

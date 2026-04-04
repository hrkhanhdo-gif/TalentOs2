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

CONTEXT FOR PERSONALIZATION:
${jd_text ? `- Job Description / Requirements: "${jd_text}"` : ''}
${cv_text ? `- Candidate Resume / Experience: "${cv_text}"` : ''}

Your task is to generate the NEXT interview question based on the conversation history and the selected interview mode: **${interview_mode}**.

        GUIDELINES:
        1. ${interview_mode === 'Strict' 
            ? `STRICT MODE: YOUR ONLY TASK IS TO ASK THE FOLLOWING QUESTION: "${context_question}". DO NOT ask follow-up questions. DO NOT explore other topics. DO NOT ask for clarification on previous answers. OUTPUT ONLY the question text provided. If "${context_question}" is empty, conclude the interview gracefully.`
            : `FLEXIBLE MODE: ${context_question ? `You should base your question on this Topic/Question: "${context_question}".` : 'The predefined set of questions is finished. Explore other relevant topics.'} You are encouraged to ask follow-up questions.`
        }
2. Reference the candidate's specific experiences from their CV where relevant.
3. Ensure the question challenges the candidate based on the Job Description.
4. Keep questions concise, professional, and engaging.
5. DO NOT repeat yourself.
6. Respond ONLY with the question text.

Conversation History:
${messages.map((m: any) => `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`).join('\n')}
`;

        // Sử dụng Gemini 2.5 Flash mang lại tốc độ và hiệu suất cao nhất
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        
        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: personaPrompt }] }],
                generationConfig: { 
                    temperature: 0.7,
                    maxOutputTokens: 500
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const msg = errorData.error?.message || response.statusText;
            throw new Error(`Gemini API Error: ${msg}`);
        }

        const resultData = await response.json();
        // Hợp nhất tất cả các phần text để tránh bị cắt ngang
        const nextQuestion = resultData.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('').trim().replace(/^"|"$/g, '') || "";

        return NextResponse.json({ question: nextQuestion });
    } catch (error: any) {
        console.error('Error generating next question:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

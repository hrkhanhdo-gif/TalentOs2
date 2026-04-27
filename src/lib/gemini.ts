import { fetchWithRetry } from "./ai-utils";

const apiKey = (process.env.GEMINI_API_KEY || "").trim();

// Hàm helper để trích xuất JSON an toàn
function parseSafeJson(text: string) {
    try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(text);
    } catch (e) {
        console.error("Parse JSON Error:", text);
        throw new Error("Dữ liệu AI trả về không đúng định dạng JSON.");
    }
}

async function callGemini(prompt: string, temperature = 0.5) {
    if (!apiKey) throw new Error("Chưa cấu hình API Key cho Gemini.");

    const models = [
        "gemini-2.5-flash",
        "gemini-3.1-flash-lite-preview",
        "gemini-2.5-pro",
        "gemini-3.1-pro-preview"
    ];

    let lastError = null;

    for (const model of models) {
        try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            
            const response = await fetchWithRetry(geminiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature }
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                const status = response.status;
                
                // Nếu lỗi 503 hoặc 429 sau khi đã retry hết mức ở fetchWithRetry
                // thì ta mới chuyển sang Model tiếp theo.
                if (status === 503 || status === 429) {
                    console.warn(`Model Failover: ${model} busy. Trying next model...`);
                    lastError = new Error(`Gemini API Error (${status}): ${errorText}`);
                    continue; 
                }
                
                throw new Error(`Gemini API Error (${status}): ${errorText}`);
            }

            const data = await response.json();
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        } catch (err: any) {
            if (err.message?.includes('503') || err.message?.includes('429')) {
                lastError = err;
                continue;
            }
            throw err;
        }
    }

    throw lastError || new Error("Tất cả các Model đều bận, vui lòng thử lại sau.");
}

export const CV_SCHEMA = {
    "type": "object",
    "properties": {
        "Name": { "type": "string", "description": "Họ và tên đầy đủ" },
        "Phone": { "type": "string", "description": "Số điện thoại" },
        "Email": { "type": "string", "description": "Địa chỉ email" },
        "Birth_Year": { "type": "integer", "description": "Năm sinh (ví dụ: 1995)" },
        "Experience": { "type": "string", "description": "Tóm tắt kinh nghiệm làm việc" },
        "School": { "type": "string", "description": "Tên trường đại học" },
        "Major": { "type": "string", "description": "Ngành học/Chuyên ngành" },
        "Position": { "type": "string", "description": "Vị trí ứng tuyển (vd: HRBP Manager, Frontend Dev...)" },
        "Department": { "type": "string", "description": "Phòng ban phù hợp" },
        "Summary": { "type": "string", "description": "Tóm tắt ngắn gọn về ứng viên (2-3 câu)" }
    },
    "required": ["Name"]
};

export const geminiApi = {
    // Phân tích CV sang JSON
    async parseCV(text: string) {
        const prompt = `Bạn là một chuyên gia tuyển dụng. Hãy phân tích CV sau và trích xuất thông tin chính xác theo JSON Schema:
        Schema: ${JSON.stringify(CV_SCHEMA)}
        
        Nội dung CV:
        ${text}`;

        const responseText = await callGemini(prompt, 0.1);
        return parseSafeJson(responseText);
    },

    // Nhận diện ý định (Intent Recognition) - V8
    async detectIntent(message: string, history: any[], context: any) {
        const prompt = `Bạn là Trợ lý Tuyển dụng thông minh (TalentOS). Hãy phân tích tin nhắn để xác định hành động.
        
CÁC HÀNH ĐỘNG HỖ TRỢ:
1. "GENERAL_QUERY": Câu hỏi chung, hỏi đáp, tìm kiếm thông tin có sẵn trong Database.
2. "SAVE_CANDIDATE": Lưu thông tin ứng viên mới vào hệ thống.
3. "CREATE_TICKET": Tạo phiếu yêu cầu tuyển dụng. Cần: position, department, quantity.
4. "CREATE_JD": Soạn mô tả công việc (JD). Cần: position.
5. "LINKEDIN_SOURCING": Tìm kiếm ứng viên trên LinkedIn (Boolean Search).
6. "SEND_INTERVIEW_EMAIL": Gửi thư mời phỏng vấn.
7. "SCHEDULE_INTERVIEW": Đặt lịch phỏng vấn.
8. "SUMMARIZE_EVALUATION": Tóm tắt đánh giá ứng viên.

=== CƠ SỞ DỮ LIỆU HIỆN TẠI ===
${JSON.stringify(context || {})}

=== YÊU CẦU NGƯỜI DÙNG ===
Lịch sử hội thoại: ${JSON.stringify((history || []).slice(-3))}
Câu hỏi hiện tại: "${message}"

TRẢ VỀ DUY NHẤT JSON THEO SCHEMA:
{
  "action": "Tên hành động",
  "confidence": number,
  "params": { "field": "value" },
  "missing_fields": ["field_name"]
}`;

        const responseText = await callGemini(prompt, 0.1);
        return parseSafeJson(responseText);
    },

    // AI Trả lời câu hỏi dựa trên ngữ cảnh - V8
    async generateAnswer(message: string, context: any, history: any[]) {
        const prompt = `Bạn là Trợ lý Tuyển dụng thông minh (TalentOS). Hãy trả lời câu hỏi của người dùng.

=== QUY TẮC PHẢN HỒI ===
1. KHÔNG sử dụng ký tự dấu sao (*) để bôi đậm.
2. Sử dụng dấu gạch ngang (-) cho các danh sách.
3. Trình bày rõ ràng, thông thoáng, chuyên nghiệp.
4. Ưu tiên sử dụng dữ liệu từ Database được cung cấp bên dưới.

=== CƠ SỞ DỮ LIỆU ===
${JSON.stringify(context || {})}

=== CÂU HỎI & LỊCH SỬ ===
Lịch sử: ${JSON.stringify((history || []).slice(-5))}
Câu hỏi: "${message}"`;

        const responseText = await callGemini(prompt, 0.7);
        // Xử lý định dạng sạch trước khi trả về
        return responseText.trim()
            .replace(/\*/g, "")
            .replace(/^(\s*)\*(\s+)/gm, "$1-$2");
    },

    // Trích xuất tham số Sourcing LinkedIn - V8
    async extractSourcingParams(message: string) {
        const prompt = `Bạn là một chuyên gia Sourcing. Hãy trích xuất thông tin tìm kiếm từ câu sau sang JSON.
        QUY TẮC: 
        1. "job_title" và "skills" PHẢI LÀ MẢNG CÁC CHUỖI (vd: ["React", "Frontend"]).
        2. KHÔNG TỰ THÊM "OR" VÀO TRONG CHUỖI. Hãy để hệ thống tự xử lý logic.
        3. "location" cần ngắn gọn (vd: "Hồ Chí Minh", "Hà Nội").
        
        {
          "job_title": ["Chức danh 1", "Chức danh 2"],
          "skills": ["Kỹ năng 1", "Kỹ năng 2"],
          "location": "Địa điểm",
          "company": "Công ty",
          "industry": "Ngành nghề"
        }
        
        Câu yêu cầu: "${message}"`;

        const responseText = await callGemini(prompt, 0.1);
        return parseSafeJson(responseText);
    },

    // Trích xuất thông tin ứng viên thuần túy để lưu DB - V8
    async extractCandidateData(message: string, context: any) {
        const prompt = `Bạn là chuyên gia trích xuất dữ liệu CV chuyên nghiệp. Hãy trích xuất thông tin ứng viên từ nội dung dưới đây sang JSON theo đúng Schema.

=== NGUỒN DỮ LIỆU ===
Nội dung file đính kèm (CV): ${JSON.stringify(context.uploaded_file_content || "Không có")}
Nội dung chat: "${message}"

=== RULES ===
1. Ưu tiên tuyệt đối lấy thông tin từ "Nội dung file đính kèm (CV)".
2. Các trường như Email, Số điện thoại, Năm sinh, Trường học PHẢI TÌM KỸ trong CV. (Vd: Email thường có @, SĐT có 10 số).
3. "Position" là chức danh hiện tại hoặc vị trí ứng tuyển gần nhất.
4. Trả về đúng định dạng JSON Schema: ${JSON.stringify(CV_SCHEMA)}
5. Nếu hoàn toàn không thấy thông tin, hãy để "---" hoặc null.

Chỉ trả về JSON, không giải thích.`;

        const responseText = await callGemini(prompt, 0.1);
        return parseSafeJson(responseText);
    },

    // AI Ranking - Xếp hạng ứng viên (V8)
    async rankCandidate(cvText: string, jdText: string) {
        const prompt = `Bạn là một chuyên gia sàng lọc hồ sơ cấp cao. Hãy so sánh CV của ứng viên với Mô tả công việc (JD) sau đây:

=== MÔ TẢ CÔNG VIỆC (JD) ===
${jdText}

=== NỘI DUNG CV ỨNG VIÊN ===
${cvText}

Nhiệm vụ:
1. Tính toán điểm phù hợp (Match Score) từ 0 đến 100%.
2. Liệt kê 3-5 điểm mạnh nhất của ứng viên đối với JD này.
3. Liệt kê các điểm còn thiếu hoặc cần cải thiện.
4. Đưa ra kết luận ngắn gọn: "Rất phù hợp", "Tiềm năng", hoặc "Không phù hợp".

Trả về kết quả dưới dạng JSON:
{
  "score": number,
  "strengths": string[],
  "weaknesses": string[],
  "conclusion": string,
  "ai_summary": string
}`;

        const responseText = await callGemini(prompt, 0.2);
        return parseSafeJson(responseText);
    }
};

// V8: AI soạn đề thi - trích xuất câu hỏi từ JD
export async function generateAIQuestions(jd: string, num: number = 5, difficulty: string = 'Medium') {
    const prompt = `Bạn là chuyên gia soạn thảo đề bài thi tuyển dụng chuyên nghiệp.
Hãy phân tích Mô tả công việc (JD) sau và tạo ra chính xác ${num} câu hỏi trắc nghiệm (Multiple Choice) phù hợp để đánh giá năng lực ứng viên.

=== MÔ TẢ CÔNG VIỆC (JD) ===
${jd}

Yêu cầu:
- Mức độ khó của câu hỏi: ${difficulty}
- Định dạng câu trả lời: JSON array của các object câu hỏi.
- Mỗi object câu hỏi phải có:
  {
    "content": "Nội dung câu hỏi...",
    "type": "Multiple Choice",
    "category": "Tên kỹ năng/mảng kiến thức",
    "difficulty": "${difficulty}",
    "options": {
      "options": ["Lựa chọn A", "Lựa chọn B", "Lựa chọn C", "Lựa chọn D"],
      "correct_index": 0 -- Chỉ số của câu trả lời đúng (0-3)
    }
  }

QUY TẮC:
- Câu hỏi phải sát thực tế công việc mô tả trong JD.
- Chỉ trả về mảng JSON, không có văn bản giải thích.`;

    const responseText = await callGemini(prompt, 0.7);
    const result = parseSafeJson(responseText);
    return Array.isArray(result) ? result : (result.questions || []);
}

// V8: AI Review câu hỏi
export async function reviewAIQuestion(questionContent: string, options: any) {
    const prompt = `Bạn là chuyên gia thẩm định đề thi. Hãy đánh giá câu hỏi sau:
Câu hỏi: "${questionContent}"
Đáp án: ${JSON.stringify(options)}

Yêu cầu:
1. Kiểm tra tính chính xác của đáp án đúng.
2. Kiểm tra độ rõ ràng và tính nhất quán.
3. Chỉnh sửa lại nội dung nếu cần để câu hỏi chuyên nghiệp hơn.

Trả về kết quả JSON:
{
  "is_valid": boolean,
  "feedback": "Nhận xét ngắn gọn...",
  "suggested_fix": {
    "content": "Nội dung đã sửa...",
    "options": { ... options đã sửa ... }
  }
}`;

    const responseText = await callGemini(prompt, 0.3);
    return parseSafeJson(responseText);
}

// V8: AI Chấm điểm câu tự luận/Case Study
export async function scoreAIEssay(questionContent: string, candidateAnswer: string, sampleAnswer: string) {
    const prompt = `Bạn là chuyên gia chấm thi. Hãy chấm điểm câu trả lời tự luận của ứng viên.
Câu hỏi: "${questionContent}"
Đáp án mẫu/Gợi ý: "${sampleAnswer}"
Câu trả lời của ứng viên: "${candidateAnswer}"

Yêu cầu:
1. Đánh giá độ phủ kiến thức và tính chính xác so với đáp án mẫu.
2. Cho điểm trên thang 100.
3. Đưa ra nhận xét chi tiết.

Trả về kết quả JSON:
{
  "score": number,
  "feedback": "Nhận xét chi tiết...",
  "status": "PASSED" | "FAILED" | "PENDING"
}`;

    const responseText = await callGemini(prompt, 0.3);
    return parseSafeJson(responseText);
}

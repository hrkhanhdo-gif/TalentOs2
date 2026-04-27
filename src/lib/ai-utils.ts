/**
 * AI System Resilience Utilities
 * Built for TalentOS by Antigravity
 */

/**
 * AI System Resilience Utilities - PHIÊN BẢN CẢI TIẾN
 * Built for TalentOS by Antigravity
 */

export async function fetchWithRetry(
    url: string, 
    options: RequestInit, 
    retries = 8,                    // tăng từ 5 → 8
    initialDelay = 3000             // tăng từ 2000 → 3000ms
): Promise<Response> {
    let lastResponse: Response | null = null;
    let delay = initialDelay;

    for (let i = 0; i <= retries; i++) {
        try {
            const response = await fetch(url, options);
            
            if (response.ok) return response;

            lastResponse = response;

            if (response.status === 503 || response.status === 429) {
                if (i < retries) {
                    // Jitter: random 0-30% để tránh thundering herd
                    const jitter = Math.random() * 0.3 * delay;
                    const backoff = Math.min(delay + jitter, 45000); // max 45 giây
                    
                    console.warn(`AI Resilience: Gemini ${response.status} (High Demand). Retry ${i + 1}/${retries} sau ${Math.round(backoff)}ms...`);
                    
                    await new Promise(resolve => setTimeout(resolve, backoff));
                    delay *= 2; // exponential backoff
                    continue;
                }
            } else {
                return response; // lỗi vĩnh viễn (400, 401, 404...) thì không retry
            }
        } catch (err: any) {
            console.error(`AI Resilience: Network error (attempt ${i + 1}):`, err);
            if (i < retries) {
                const jitter = Math.random() * 0.3 * delay;
                await new Promise(resolve => setTimeout(resolve, delay + jitter));
                delay *= 2;
                continue;
            }
            throw err;
        }
    }

    // Sau khi retry hết vẫn lỗi → trả về response gốc để geminiApi xử lý
    return lastResponse || new Response(
        JSON.stringify({ error: "Thất bại sau nhiều lần thử" }), 
        { status: 503 }
    );
}

/**
 * Trích xuất văn bản từ File (PDF/Docx) hoặc sử dụng văn bản có sẵn.
 */
export async function extractTextFromFile(
    file: File | null, 
    fallbackText: string,
    pdfParser: any,
    mammoth: any
): Promise<string> {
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
/**
 * Trích xuất JSON từ văn bản (ngay cả khi có markdown hoặc văn bản dư thừa).
 */
export function extractJSON(text: string): any {
    try {
        // Tìm khối JSON đầu tiên
        const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
        if (match) {
            return JSON.parse(match[0]);
        }
        return JSON.parse(text);
    } catch (e) {
        console.error("Extract JSON Error:", text);
        return null;
    }
}

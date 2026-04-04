/**
 * AI System Resilience Utilities
 * Built for TalentOS by Antigravity
 */

export async function fetchWithRetry(
    url: string, 
    options: RequestInit, 
    retries = 2, 
    initialDelay = 1000
): Promise<Response> {
    let lastResponse: Response | null = null;
    let delay = initialDelay;

    for (let i = 0; i <= retries; i++) {
        try {
            const response = await fetch(url, options);
            
            // If success, return immediately
            if (response.ok) return response;

            lastResponse = response;

            // Retry only on specific transient errors: 503 (Service Unavailable) or 429 (Too Many Requests)
            if (response.status === 503 || response.status === 429) {
                if (i < retries) {
                    console.warn(`AI Resilience: Gemini busy (${response.status}). Retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2; // Exponential backoff
                    continue;
                }
            } else {
                // For other errors (400, 401, 404, etc.), don't retry as they are likely permanent
                return response;
            }
        } catch (err) {
            console.error(`AI Resilience: Network error on attempt ${i + 1}:`, err);
            if (i < retries) {
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2;
                continue;
            }
            throw err;
        }
    }

    return lastResponse || new Response(JSON.stringify({ error: "Thất bại sau nhiều lần thử" }), { status: 500 });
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

import { NextRequest, NextResponse } from 'next/server';
import { createRequire } from 'module';
import { fetchWithRetry, extractJSON } from '@/lib/ai-utils';
import { supabase } from '@/lib/supabase';
import { isFeatureEnabled } from '@/lib/feature';
import { usageApi } from '@/lib/usage';

const require = createRequire(import.meta.url);

export async function POST(req: NextRequest) {
  try {
    if (!(await isFeatureEnabled('cv_parsing'))) {
      return NextResponse.json({ error: 'Tính năng Phân tích CV chưa được kích hoạt cho tổ chức của bạn.' }, { status: 403 });
    }

    if (!(await usageApi.checkLimit('cv_parsing'))) {
      return NextResponse.json({ error: 'Hết lượt quét CV cho gói cước hiện tại.' }, { status: 403 });
    }
    
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) return NextResponse.json({ error: 'Không tìm thấy file' }, { status: 400 });

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) return NextResponse.json({ error: 'Chưa cấu hình API Key' }, { status: 500 });

    console.log(`AI Scorer: Analysis START - File: ${file.name}`);

    // Direct import of the parser to avoid pdf-parse's broken debug mode
    const pdf = require('pdf-parse/lib/pdf-parse.js');
    const buffer = Buffer.from(await file.arrayBuffer());
    
    let text = "";
    try {
      const pdfData = await pdf(buffer);
      text = pdfData.text || "";
      console.log(`AI Scorer: PDF text extracted (${text.length} chars)`);
    } catch (pdfErr: any) {
      console.error("AI Scorer: PDF Parse Error:", pdfErr);
      return NextResponse.json({ error: 'Lỗi đọc file PDF: ' + pdfErr.message }, { status: 500 });
    }

    const prompt = `
Bạn là một chuyên gia tuyển dụng nhân sự (HR) cấp cao.
Hãy phân tích nội dung CV dưới đây và chấm điểm chi tiết chuẩn ATS.
Trả về KẾT QUẢ DUY NHẤT LÀ MỘT OBJECT JSON theo đúng định dạng mẫu (đảm bảo JSON hợp lệ):

{
  "candidateName": "Tên",
  "level": "Fresher/Junior/Mid/Senior",
  "category": "Ngành",
  "overallScore": 85,
  "issuesFound": 1,
  "stage1Status": "Đã phân loại",
  "stage2Score": 45,
  "stage3Score": 25,
  "stage4Score": 15,
  "stage2Details": { "formatScore": 15, "formatDetails": ["ok"], "platformScore": 15, "platformDetails": ["ok"], "contentScore": 15, "contentDetails": ["ok"] },
  "stage3Details": { "experienceScore": 15, "experienceDetails": ["ok"], "techScore": 3, "techDetails": ["ok"], "projectScore": 4, "projectDetails": ["ok"], "certScore": 3, "certDetails": ["ok"] },
  "stage4Details": { "bonusScore": 15, "bonusDetails": ["ok"] },
  "priorityActions": [{ "title": "A", "priority": "Cao", "desc": "B" }],
  "strengths": ["Mạnh"],
  "industryStandard": "Chuẩn",
  "keywords": ["key"]
}

Văn bản CV:
${text.substring(0, 10000)}
`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetchWithRetry(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1 }
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("AI Scorer: Gemini Error:", errorText);
        let userErrorMessage = `Hệ thống AI đang bận (${response.status})`;
        if (response.status === 503 || response.status === 429) {
            userErrorMessage = "Hệ thống AI hiện đang quá tải. Vui lòng thử lại sau giây lát.";
        }
        return NextResponse.json({ error: userErrorMessage }, { status: 500 });
    }

    const resultData = await response.json();
    let responseText = resultData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    
    const analysisResult = extractJSON(responseText);

    if (!analysisResult) {
        console.error("AI Scorer: JSON Parse Error:", responseText);
        return NextResponse.json({ error: 'AI trả về dữ liệu không hợp lệ. Vui lòng thử lại.' }, { status: 500 });
    }

    try {
        console.log("AI Scorer: Analysis complete.");

        // Save to Supabase ai_usage_logs
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase.from('ai_usage_logs').insert({
                    candidate_id: user.id,
                    feature: 'CV_SCORER',
                    prompt_tokens: 0, 
                    completion_tokens: 0,
                    overall_score: analysisResult.overallScore,
                    additional_data: {
                        candidateName: analysisResult.candidateName,
                        level: analysisResult.level,
                        category: analysisResult.category,
                        issuesFound: analysisResult.issuesFound
                    }
                });
                
                // Ghi log sử dụng AI
                await usageApi.logUsage('cv_parsing', 1, { candidate_id: user.id });
            }
        } catch (dbErr) {
            console.error("AI Scorer: Failed to save log:", dbErr);
        }

        // Return both analysis AND raw text for deep analysis features
        return NextResponse.json({
            ...analysisResult,
            rawText: text
        });
    } catch (err: any) {
        console.error("AI Scorer Success Processing Error:", err);
        return NextResponse.json({ error: 'Lỗi xử lý kết quả AI: ' + err.message }, { status: 500 });
    }

  } catch (error: any) {
    console.error("AI Scorer Global Error:", error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}

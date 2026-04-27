'use server';

import { geminiApi, CV_SCHEMA } from '@/lib/gemini';
import { generateLinkedInBooleanLink } from '@/lib/sourcing';
import { chatApi, systemApi, interviewApi, candidateApi, evaluationApi, ticketApi } from '@/lib/database';
import { sendCandidateEmail } from './email';
import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function processChatMessage(message: string, history: any[], fileContent?: string, userIdParam?: string) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        const userId = userIdParam || user?.id || 'anonymous';
        if (!process.env.GEMINI_API_KEY) {
            return {
                role: 'assistant',
                content: "Dạ anh ơi, em thấy anh chưa điền **GEMINI_API_KEY** trong tệp `.env.local` ạ. Anh giúp em điền Key vào dòng số 6 để em có thể hoạt động nhé!"
            };
        }

        // 0. Kiểm tra lệnh hủy/reset
        const lowerMsg = message.trim().toLowerCase();
        if (['hủy', 'huỷ', 'huy', 'reset', 'làm lại', 'bỏ qua', 'cancel', 'thôi'].includes(lowerMsg)) {
            await chatApi.deleteSession(userId);
            return { 
                role: 'assistant', 
                content: "✅ Đã hủy tác vụ hiện tại. Bạn có thể bắt đầu yêu cầu mới.",
                suggestions: ["Tôi có bao nhiêu ứng viên?", "Gửi email mời phỏng vấn", "Tạo JD mới"]
            };
        }

        // 1. Lấy trạng thái từ Database (Slot-filling)
        let session = await chatApi.getSession(userId);
        let currentParams = session?.params || {};
        let currentAction = session?.action;

        // 0.5 Lấy ngữ cảnh hệ thống hiện tại (Dự án, ứng viên, v.v.)
        const context = await systemApi.getFullContext();
        const combinedContext = fileContent ? { ...context, uploaded_file_content: fileContent } : context;

        // 2. Nhận diện ý định (Intent) với Ngữ cảnh cũ nếu có
        const intentResult = await geminiApi.detectIntent(message, history, combinedContext);
        let { action, confidence, params, missing_fields } = intentResult;

        // CƠ CHẾ THOÁT LUỒNG THÔNG MINH:
        // Nếu AI nhận diện ý định mới cực kỳ rõ ràng (confidence > 0.8) và khác với session đang có
        // thì ưu tiên chuyển sang luồng mới luôn.
        if (session && action !== session.action && confidence > 0.8) {
            await chatApi.deleteSession(userId);
            // reset các giá trị để dùng action mới
            currentParams = {};
        } else if (session && (confidence < 0.7 || action === 'GENERAL_QUERY')) {
            // Nếu không rõ ràng hoặc là câu hỏi chung, thì tiếp tục luồng cũ
            action = session.action;
            params = { ...currentParams, ...params };
        }

        // 3. Xử lý theo từng loại Action
        switch (action) {
            case 'GENERAL_QUERY': {
                const answer = await geminiApi.generateAnswer(message, combinedContext, history);
                return { role: 'assistant', content: answer };
            }

            case 'SAVE_CANDIDATE': {
                const context = fileContent ? { uploaded_file_content: fileContent } : {};
                try {
                    const candidateData = await geminiApi.extractCandidateData(message, context);
                    
                    const newCandidate = await candidateApi.create({
                        name: candidateData.Name || 'Ứng viên mới',
                        email: candidateData.Email || null,
                        phone: candidateData.Phone || null,
                        position: candidateData.Position || null,
                        experience: candidateData.Experience || null,
                        school: candidateData.School || null,
                        major: candidateData.Major || null,
                        department: candidateData.Department || null,
                        resume_text: candidateData.Summary || candidateData.Experience || message,
                        birth_year: candidateData.Birth_Year || null,
                        status: 'New'
                    });

                    if (newCandidate) {
                        return { 
                            role: 'assistant', 
                            content: `✅ Tuyệt vời! Em đã lưu hồ sơ ứng viên **${candidateData.Name}** vào hệ thống thành công.\n\n[ACTION_BUTTON:Xem hồ sơ ứng viên](/candidates?id=${newCandidate.id})`,
                            action,
                            suggestions: ["Lên lịch phỏng vấn", "Gửi email cho ứng viên", "Đánh giá ứng viên này"]
                        };
                    } else {
                        return { role: 'assistant', content: 'Dạ, em không lưu được vào Database. Anh kiểm tra lại kết nối nhé!' };
                    }
                } catch (e: any) {
                    console.error("SAVE_CANDIDATE Error:", e);
                    if (e.message?.includes('row-level security')) {
                        return { 
                            role: 'assistant', 
                            content: `❌ **Lỗi bảo mật (RLS)**: Database đang chặn quyền lưu ứng viên của em.`
                        };
                    }
                    return { role: 'assistant', content: `Dạ, em gặp lỗi khi trích xuất hoặc lưu dữ liệu: ${e.message}` };
                }
            }

            case 'CREATE_JD': {
                /* 
                Tạm thời comment để tránh lỗi RLS chat_sessions nếu DB chưa cấp quyền
                if (missing_fields && missing_fields.length > 0 && !params.position) {
                    await chatApi.saveSession({ user_id: userId, action, params, missing_fields });
                    return { role: 'assistant', content: `Dạ, để soạn JD chuẩn nhất, anh cho em biết vị trí này dành cho phòng ban nào và yêu cầu chính là gì nhé? 📝` };
                }
                */
                await chatApi.deleteSession(userId);
                // Tạo JD bằng AI thông qua generateAnswer với prompt nâng cao
                const jdPrompt = `Tôi muốn bạn với tư cách chuyên gia nhân sự, hãy soạn thảo một bản mô tả công việc (JD) chi tiết và thu hút cho vị trí: ${params.position}.
Các yêu cầu bổ sung của tôi: ${params.requirements || (message !== params.position ? message : 'Tiêu chuẩn chuyên nghiệp')}.
Bản JD cần bao gồm: Giới thiệu công ty, Trách nhiệm công việc, Yêu cầu ứng viên, Quyền lợi và Quy trình ứng tuyển.`;
                
                const jdDraft = await geminiApi.generateAnswer(jdPrompt, {}, []);
                return { 
                    role: 'assistant', 
                    content: `🤖 **Em đã soạn xong bản thảo JD cho vị trí ${params.position} của anh đây ạ:**\n\n${jdDraft}`,
                    action 
                };
            }

            case 'CREATE_TICKET': {
                await chatApi.deleteSession(userId);
                try {
                    const newTicket = await ticketApi.create({
                        position: params.position || 'Vị trí mới',
                        department: params.department || 'Chưa phân loại',
                        quantity: parseInt(params.quantity) || 1,
                        status: 'Pending',
                        created_by: userId
                    });

                    if (newTicket) {
                        return { 
                            role: 'assistant', 
                            content: `✅ Tuyệt vời! Em đã tạo xong phiếu yêu cầu tuyển dụng cho vị trí **${params.position}** (SL: ${params.quantity}).\n\nAnh có thể xem tại đây: [Danh sách Ticket](/tickets)`,
                            action,
                            suggestions: ["Tìm ứng viên cho vị trí này", "Soạn JD cho ticket này", "Tạo thêm ticket khác"]
                        };
                    } else {
                        return { role: 'assistant', content: 'Dạ, em không lưu được Ticket vào Database. Anh kiểm tra lại kết nối nhé!' };
                    }
                } catch (e: any) {
                    console.error("CREATE_TICKET Error:", e);
                    if (e.message?.includes('row-level security')) {
                        return { 
                            role: 'assistant', 
                            content: `❌ **Lỗi bảo mật (RLS) trên bảng Tickets**: Database đang chặn quyền tạo Ticket của em.\n\nAnh vui lòng chạy lại câu lệnh SQL ở hướng dẫn [này](file:///C:/Users/NEC/.gemini/antigravity/brain/b9c26ae1-192e-4d60-bf2e-969b2ca05b43/huong_dan_sql_supabase.md) để cấp quyền cho em nhé!` 
                        };
                    }
                    if (e.message?.includes('violates foreign key constraint')) {
                        return {
                            role: 'assistant',
                            content: `❌ **Lỗi kết nối User**: Em không tìm thấy thông tin tài khoản của anh để gán vào Ticket.\n\nAnh vui lòng chạy câu lệnh "ALTER TABLE tickets ALTER COLUMN created_by DROP NOT NULL;" trong HD [SQL V10](file:///C:/Users/NEC/.gemini/antigravity/brain/b9c26ae1-192e-4d60-bf2e-969b2ca05b43/huong_dan_sql_supabase.md) để bỏ qua kiểm tra này nhé!`
                        };
                    }
                    return { role: 'assistant', content: `Dạ, em gặp lỗi khi tạo Ticket: ${e.message}` };
                }
            }

            case 'LINKEDIN_SOURCING': {
                if (missing_fields && missing_fields.length > 0 && !params.job_title) {
                    await chatApi.saveSession({ user_id: userId, action, params, missing_fields });
                    return { role: 'assistant', content: `Dạ, để tìm ứng viên LinkedIn chính xác hơn, anh cho em biết **${missing_fields[0]}** là gì ạ?` };
                }

                await chatApi.deleteSession(userId);
                // Cải thiện việc trích xuất params đầy đủ
                const sourcingParams = await geminiApi.extractSourcingParams(message);
                const finalParams = { ...params, ...sourcingParams };
                
                const searchLink = generateLinkedInBooleanLink(finalParams);
                let response = `Dạ, em đã tạo xong câu lệnh Boolean Search giúp anh rùi đây! 🚀\n\n`;
                
                const displayCriteria = [
                    finalParams.job_title,
                    finalParams.industry ? `ngành ${finalParams.industry}` : '',
                    Array.isArray(finalParams.skills) ? finalParams.skills.join(', ') : (finalParams.skills || ''),
                    finalParams.location ? `tại ${finalParams.location}` : ''
                ].filter(Boolean).join(' ');

                response += `🔍 **Tiêu chí:** ${displayCriteria}\n\n`;
                response += `[ACTION_BUTTON:Mở kết quả tìm kiếm trên Google](${searchLink})`;
                response += `\n\n💡 **Mẹo:** Anh có thể sử dụng công cụ [Boolean Builder Pro](/sourcing) để tùy chỉnh sâu hơn các tiêu chí tìm kiếm này nhé!`;
                return { 
                    role: 'assistant', 
                    content: response, 
                    action, 
                    params: finalParams,
                    suggestions: ["Mở công cụ Sourcing", "Lưu hồ sơ tìm được", "Tạo Ticket cho vị trí này"]
                };
            }


            case 'SEND_INTERVIEW_EMAIL': {
                if (missing_fields && missing_fields.length > 0) {
                    await chatApi.saveSession({ user_id: userId, action, params: { ...currentParams, ...params }, missing_fields });
                    const fieldLabels: any = { candidate_name: 'Tên ứng viên', date: 'Ngày phỏng vấn', time: 'Giờ phỏng vấn', location: 'Địa điểm' };
                    return { role: 'assistant', content: `Dạ, để gửi thư mời, anh cho em biết **${fieldLabels[missing_fields[0]] || missing_fields[0]}** nhé!` };
                }

                await chatApi.deleteSession(userId);
                
                // Tìm ứng viên thực tế trong DB
                const candidates = await candidateApi.getAll();
                const candidate = candidates.find(c => c.name.toLowerCase().includes(params.candidate_name.toLowerCase()));
                
                if (!candidate) {
                    return { role: 'assistant', content: `Dạ, em không tìm thấy ứng viên nào tên là **${params.candidate_name}** trong hệ thống để gửi mail ạ.` };
                }

                const result = await sendCandidateEmail({
                    candidate_id: candidate.id,
                    subject: `Thư mời phỏng vấn - ${candidate.name}`,
                    content: `Chào ${candidate.name}, chúng tôi trân trọng mời bạn tham gia buổi phỏng vấn vào lúc ${params.time} ngày ${params.date} tại ${params.location}. Trân trọng!`
                });

                if (result.success) {
                    return { 
                        role: 'assistant', 
                        content: `✅ Tuyệt vời! Em đã đại diện anh gửi email mời phỏng vấn thành công cho **${candidate.name}** rùi ạ.\n\n[ACTION_BUTTON:Xem lịch sử liên lạc](/candidates?id=${candidate.id})`,
                        action 
                    };
                } else {
                    return { 
                        role: 'assistant', 
                        content: `❌ Em rất tiếc, việc gửi email cho **${candidate.name}** bị lỗi: ${result.message}\n\nAnh vui lòng kiểm tra lại cấu hình SMTP trong phần Cài đặt nhé!`,
                        action 
                    };
                }
            }

            case 'SCHEDULE_INTERVIEW': {
                if (missing_fields && missing_fields.length > 0) {
                    await chatApi.saveSession({ user_id: userId, action, params: { ...currentParams, ...params }, missing_fields });
                    const fieldLabels: any = { candidate_name: 'Tên ứng viên', date: 'Ngày', time: 'Giờ', location: 'Địa điểm' };
                    return { role: 'assistant', content: `Dạ, để đặt lịch phỏng vấn, anh cho em xin thông tin về **${fieldLabels[missing_fields[0]] || missing_fields[0]}** nhé!` };
                }

                await chatApi.deleteSession(userId);
                // Lưu vào database
                const startTime = `${params.date}T${params.time}:00`;
                await interviewApi.create({
                    title: `Phỏng vấn: ${params.candidate_name}`,
                    start_time: startTime,
                    end_time: new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString(), // Mặc định 1 tiếng
                    location: params.location,
                    status: 'Scheduled'
                });

                return { 
                    role: 'assistant', 
                    content: `✅ Tuyệt vời! Em đã lưu lịch phỏng vấn cho ứng viên **${params.candidate_name}** vào lúc ${params.time} ngày ${params.date} tại ${params.location} rùi ạ. Anh có thể xem lịch tại đây: [/calendar](/calendar)`,
                    action 
                };
            }

            case 'GET_CALENDAR': {
                return { 
                    role: 'assistant', 
                    content: "Dạ, anh có thể xem toàn bộ lịch phỏng vấn của mình tại trang Quản lý lịch ở đây nhé: [/calendar](/calendar)",
                    action 
                };
            }

            case 'SUMMARIZE_EVALUATION': {
                if (missing_fields && missing_fields.length > 0) {
                    await chatApi.saveSession({ user_id: userId, action, params, missing_fields });
                    return { role: 'assistant', content: "Dạ, anh muốn tóm tắt đánh giá. Anh cho em xin **Tên ứng viên** cần tóm tắt nhé!" };
                }

                const candidates = await candidateApi.getAll();
                const candidate = candidates.find(c => c.name.toLowerCase().includes(params.candidate_name.toLowerCase()));
                
                if (!candidate) {
                    return { role: 'assistant', content: `Dạ, em không tìm thấy ứng viên nào tên là **${params.candidate_name}** trong hệ thống ạ.` };
                }

                const evaluations = await evaluationApi.getByCandidate(candidate.id);
                if (evaluations.length === 0) {
                    return { role: 'assistant', content: `Dạ, ứng viên **${candidate.name}** hiện chưa có bản đánh giá Scorecard nào để em tóm tắt ạ.` };
                }

                await chatApi.deleteSession(userId);
                const summaryPrompt = `Dưới đây là các bản đánh giá Scorecard của ứng viên ${candidate.name}. Hãy tóm tắt lại các điểm mạnh, điểm yếu và đưa ra kết luận cuối cùng xem ứng viên này có nên được tuyển hay không.\n\nDữ liệu đánh giá:\n${JSON.stringify(evaluations)}`;
                const summary = await geminiApi.generateAnswer(summaryPrompt, {}, []);
                
                return { 
                    role: 'assistant', 
                    content: `🤖 **Bản tóm tắt đánh giá cho ứng viên ${candidate.name} của anh đây ạ:**\n\n${summary}`,
                    action 
                };
            }

            default:
                if (confidence < 0.5) {
                    return { role: 'assistant', content: "Em chưa hiểu ý anh lắm. Anh muốn Tìm ứng viên, Gửi mail hay Tạo Ticket ạ?" };
                }
                return { role: 'assistant', content: `Dạ, em đang thực hiện hành động: **${action}**.`, action };
        }
    } catch (error: any) {
        console.error('--- AI CHAT ERROR ---', error);
        
        // Cải thiện thông báo lỗi cho người dùng (đặc biệt là lỗi 503/429)
        const isTransient = error.message?.includes('503') || error.message?.includes('429') || error.message?.includes('high demand');
        
        if (isTransient) {
            return {
                role: 'assistant',
                content: `Dạ, hiện tại hệ thống AI đang **quá tải (High Demand)** nên phản hồi hơi chậm một chút. Em đang cố gắng kết nối lại, anh vui lòng chờ vài giây rồi nhấn gửi lại giúp em nhé! 🙏`
            };
        }

        return {
            role: 'assistant',
            content: `Dạ, em bị "đơ" một chút: **${error.message || 'Lỗi không xác định'}**. Anh thử chat lại hoặc kiểm tra API Key giúp em nhé!`
        };
    }
}

export async function clearChatSession(userIdParam?: string) {
    const supabase = createServerActionClient({ cookies });
    const { data: { user } } = await supabase.auth.getUser();
    const userId = userIdParam || user?.id || 'default-user';
    await chatApi.deleteSession(userId);
    return { success: true };
}
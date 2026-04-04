import { google } from 'googleapis';
import { systemSettingsApi } from './database';

/**
 * Khởi tạo Google Calendar Client từ Settings
 */
async function getCalendarClient() {
    try {
        const settings = await systemSettingsApi.getByType('SYSTEM');
        
        const clientEmail = settings.find(s => s.key === 'GOOGLE_CLIENT_EMAIL')?.value;
        let privateKey = settings.find(s => s.key === 'GOOGLE_PRIVATE_KEY')?.value;

        if (!clientEmail || !privateKey) {
            throw new Error("Chưa cấu hình Google Client Email hoặc Private Key trong Settings.");
        }

        // Xử lý lỗi format private key nếu copy paste bị mất \n
        privateKey = privateKey.replace(/\\n/g, '\n');

        const auth = new google.auth.JWT(
            clientEmail,
            undefined,
            privateKey,
            ['https://www.googleapis.com/auth/calendar']
        );

        return google.calendar({ version: 'v3', auth });
    } catch (error) {
        console.error("Lỗi Google Calendar Auth:", error);
        throw error;
    }
}

/**
 * Tạo sự kiện phỏng vấn + Google Meet link
 */
export async function createInterviewEvent({
    summary,
    description,
    startTime,
    endTime,
    attendees
}: {
    summary: string,
    description: string,
    startTime: string,
    endTime: string,
    attendees: string[]
}) {
    const calendar = await getCalendarClient();

    const event = {
        summary,
        description,
        start: {
            dateTime: startTime, // ISO format
            timeZone: 'Asia/Ho_Chi_Minh',
        },
        end: {
            dateTime: endTime,
            timeZone: 'Asia/Ho_Chi_Minh',
        },
        attendees: attendees.map(email => ({ email })),
        conferenceData: {
            createRequest: {
                requestId: `meet-${Date.now()}`,
                conferenceSolutionKey: { type: 'hangoutsMeet' },
            },
        },
    };

    const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
        conferenceDataVersion: 1,
    });

    return {
        id: response.data.id,
        link: response.data.htmlLink,
        meetLink: response.data.conferenceData?.entryPoints?.find(ep => ep.entryPointType === 'video')?.uri
    };
}

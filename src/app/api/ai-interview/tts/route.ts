import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { text, voice = 'vi-VN-Neural2-A', speed = 1.0 } = await req.json();

        const apiKey = process.env.GEMINI_API_KEY || ''; // Reusing Gemini key if it has Cloud TTS access, or user can add GOOGLE_CLOUD_API_KEY
        if (!apiKey) {
            return NextResponse.json({ error: 'Missing API Key' }, { status: 500 });
        }

        const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                input: { text },
                voice: {
                    languageCode: 'vi-VN',
                    name: voice,
                },
                audioConfig: {
                    audioEncoding: 'MP3',
                    speakingRate: speed,
                    pitch: 0,
                },
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('Google TTS Error:', error);
            return NextResponse.json({ error: 'Failed to synthesize speech' }, { status: response.status });
        }

        const result = await response.json();
        return NextResponse.json({ audioContent: result.audioContent });

    } catch (error: any) {
        console.error('TTS Route Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

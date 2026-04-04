import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const audio = formData.get('audio') as Blob;
        const snapshot = formData.get('snapshot') as Blob;
        const token = formData.get('token') as string;
        const index = formData.get('index') as string;

        if (!token) return NextResponse.json({ error: 'Missing token' }, { status: 400 });

        const results: any = {};

        // 1. Upload Audio
        if (audio) {
            const audioPath = `sessions/${token}/q_${index}_voice.webm`;
            const { data, error } = await supabaseServer.storage
                .from('interview-media')
                .upload(audioPath, audio, { upsert: true });
            
            if (error) console.error("Audio upload error:", error);
            else results.audio_url = audioPath;
        }

        // 2. Upload Snapshot
        if (snapshot) {
            const snapPath = `sessions/${token}/q_${index}_snap.jpg`;
            const { data, error } = await supabaseServer.storage
                .from('interview-media')
                .upload(snapPath, snapshot, { upsert: true });

            if (error) console.error("Snapshot upload error:", error);
            else results.snapshot_url = snapPath;
        }

        return NextResponse.json({ success: true, ...results });
    } catch (error: any) {
        console.error('Media upload error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

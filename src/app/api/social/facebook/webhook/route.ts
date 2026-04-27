import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase';

const VERIFY_TOKEN = process.env.FB_VERIFY_TOKEN;
const APP_SECRET = process.env.FB_APP_SECRET;

// 1. GET: Verification Request for Facebook Webhook Setup
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('FB Webhook Verified!');
        return new NextResponse(challenge, { status: 200 });
    }
    return new NextResponse('Invalid verification token', { status: 403 });
}

// 2. POST: Event Notification (New Messages)
export async function POST(request: Request) {
    const signature = request.headers.get('x-hub-signature-256');
    const rawBody = await request.text();

    // Verify Facebook request signature
    if (!verifySignature(rawBody, signature)) {
        console.error('Invalid FB Signature');
        return new NextResponse('Invalid signature', { status: 403 });
    }

    const payload = JSON.parse(rawBody);
    
    if (payload.object === 'page') {
        const supabaseAdmin = getSupabaseAdmin();

        for (const entry of payload.entry) {
            const pageId = entry.id;
            
            // --- DATA ISOLATION LOOKUP ---
            // Find which organization this Page ID belongs to
            const { data: account, error: accError } = await supabaseAdmin
                .from('social_accounts')
                .select('id, org_id, access_token')
                .eq('external_id', pageId)
                .single();

            if (accError || !account) {
                console.error(`Org not found for Page ID: ${pageId}`);
                continue;
            }

            const orgId = account.org_id;

            for (const messaging of entry.messaging) {
                if (messaging.message) {
                    const psid = messaging.sender.id;
                    const messageText = messaging.message.text;

                    // 1. Find or create conversation
                    const { data: conv, error: convError } = await supabaseAdmin
                        .from('social_conversations')
                        .upsert({
                            org_id: orgId,
                            account_id: account.id,
                            platform: 'Facebook',
                            external_id: psid,
                            participant_name: 'Khách hàng Facebook', // Will sync name later via API
                            last_message: messageText,
                            updated_at: new Date().toISOString()
                        }, { onConflict: 'org_id, external_id' })
                        .select()
                        .single();

                    if (convError) {
                        console.error('Conv Error:', convError);
                        continue;
                    }

                    // 2. Insert message
                    await supabaseAdmin.from('social_messages').insert({
                        org_id: orgId,
                        conversation_id: conv.id,
                        sender_id: psid,
                        text: messageText,
                        is_from_me: false,
                        is_read: false
                    });
                }
            }
        }
    }

    return new NextResponse('EVENT_RECEIVED', { status: 200 });
}

function verifySignature(payload: string, signature: string | null) {
    if (!signature || !APP_SECRET) return false;
    const hmac = crypto.createHmac('sha256', APP_SECRET);
    const digest = Buffer.from('sha256=' + hmac.update(payload).digest('hex'), 'utf8');
    const checksum = Buffer.from(signature, 'utf8');
    return checksum.length === digest.length && crypto.timingSafeEqual(digest, checksum);
}

'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { getSupabaseAdmin } from '@/lib/supabase';

/**
 * Gửi tin nhắn tới Facebook Messenger API
 */
export async function sendFacebookMessage(conversationId: string, text: string, accountId: string, psid: string) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Unauthorized');

        const orgId = (user.user_metadata as any).org_id;

        // 1. Lấy Page Access Token từ DB (Đảm bảo đúng org_id để bảo mật)
        const { data: account, error: accError } = await supabase
            .from('social_accounts')
            .select('access_token, external_id')
            .eq('id', accountId)
            .eq('org_id', orgId)
            .single();

        if (accError || !account) {
            throw new Error('Social account not found or access denied');
        }

        // 2. Gọi Facebook Graph API
        const fbResponse = await fetch(`https://graph.facebook.com/v20.0/me/messages?access_token=${account.access_token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                recipient: { id: psid },
                message: { text }
            })
        });

        const fbResult = await fbResponse.json();
        if (fbResult.error) {
            console.error('FB API Error:', fbResult.error);
            throw new Error(`Facebook API Error: ${fbResult.error.message}`);
        }

        // 3. Lưu tin nhắn vào Database local
        const { data: message, error: msgError } = await supabase
            .from('social_messages')
            .insert({
                org_id: orgId,
                conversation_id: conversationId,
                sender_id: account.external_id,
                text,
                is_from_me: true,
                is_read: true
            })
            .select()
            .single();

        if (msgError) throw msgError;

        // 4. Cập nhật trạng thái hội thoại
        await supabase
            .from('social_conversations')
            .update({ 
                last_message: text, 
                updated_at: new Date().toISOString() 
            })
            .eq('id', conversationId)
            .eq('org_id', orgId);

        return { success: true, message };
    } catch (error: any) {
        console.error('sendFacebookMessage Error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Đồng bộ tên và avatar từ Facebook Profile API
 */
export async function syncFacebookProfile(accountId: string, psid: string, conversationId: string) {
    try {
        const supabase = createServerActionClient({ cookies });
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const orgId = (user.user_metadata as any).org_id;

        const { data: account } = await supabase
            .from('social_accounts')
            .select('access_token')
            .eq('id', accountId)
            .eq('org_id', orgId)
            .single();

        if (!account) return;

        const fbResponse = await fetch(`https://graph.facebook.com/v20.0/${psid}?fields=first_name,last_name,profile_pic&access_token=${account.access_token}`);
        const fbProfile = await fbResponse.json();

        if (fbProfile && !fbProfile.error) {
            const fullName = `${fbProfile.first_name} ${fbProfile.last_name}`;
            await supabase
                .from('social_conversations')
                .update({
                    participant_name: fullName,
                    participant_avatar: fbProfile.profile_pic
                })
                .eq('id', conversationId);
        }
    } catch (e) {
        console.error('Sync Profile Error:', e);
    }
}

// src/app/api/billing/webhook/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhook } from '@/lib/stripe';
import { createClient } from '@supabase/supabase-js';

// Khởi tạo Supabase admin client để update dữ liệu bỏ qua RLS
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(req: NextRequest) {
  const { valid, event, error } = verifyWebhook(req);

  if (!valid || !event) {
    return NextResponse.json({ error: `Webhook Error: ${error}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const orgId = session.client_reference_id;
        const customerId = session.customer;
        const subscriptionId = session.subscription;

        if (orgId) {
          // Lấy thông tin plan từ session line items
          await supabaseAdmin.from('subscriptions').upsert({
            org_id: orgId,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            plan_id: 'pro', // Giả định thanh toán thành công là gói Pro
            status: 'active',
            is_trial: false, // Hủy trạng thái trial
            updated_at: new Date().toISOString()
          }, { onConflict: 'org_id' });
        }
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        const status = subscription.status;
        const cancelAtPeriodEnd = subscription.cancel_at_period_end;
        const currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();

        await supabaseAdmin.from('subscriptions')
          .update({
            status: status,
            current_period_end: currentPeriodEnd,
            cancel_at_period_end: cancelAtPeriodEnd,
            updated_at: new Date().toISOString()
          })
          .eq('stripe_subscription_id', subscription.id);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        await supabaseAdmin.from('subscriptions')
          .update({
            status: 'canceled',
            plan_id: 'free',
            updated_at: new Date().toISOString()
          })
          .eq('stripe_subscription_id', subscription.id);
        break;
      }
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Webhook processing failed:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

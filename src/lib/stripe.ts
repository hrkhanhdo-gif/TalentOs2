// src/lib/stripe.ts

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

/**
 * Create a Stripe Checkout Session for a given organization and plan.
 * Returns the URL that the client should be redirected to.
 */
export async function createCheckoutSession(orgId: string, planId: string, successUrl: string, cancelUrl: string) {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [{ price: planId, quantity: 1 }],
    client_reference_id: orgId,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { org_id: orgId },
  });
  return session.url;
}

/**
 * Generate a Stripe Customer Portal session for the organization.
 */
export async function createCustomerPortalSession(customerId: string, returnUrl: string) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
  return session.url;
}

/**
 * Verify incoming webhook payload using Stripe secret.
 */
export function verifyWebhook(req: Request) {
  const sig = req.headers.get('stripe-signature') || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  const rawBody = (req as any).rawBody; // Vercel provides rawBody via middleware
  try {
    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    return { valid: true, event };
  } catch (err) {
    console.error('⚠️ Stripe webhook verification failed.', err);
    return { valid: false, error: err };
  }
}

export default stripe;

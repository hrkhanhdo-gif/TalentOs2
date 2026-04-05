// src/app/api/billing/checkout/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession } from '@/lib/stripe';
import { getOrgId } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const { planId } = await req.json();
  const orgId = getOrgId();
  if (!orgId) {
    return NextResponse.json({ error: 'Organization not found' }, { status: 400 });
  }

  // Build success/cancel URLs based on environment
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const successUrl = `${baseUrl}/dashboard/settings/billing?session=success`;
  const cancelUrl = `${baseUrl}/dashboard/settings/billing?session=cancel`;

  const sessionUrl = await createCheckoutSession(orgId, planId, successUrl, cancelUrl);
  return NextResponse.json({ url: sessionUrl });
}

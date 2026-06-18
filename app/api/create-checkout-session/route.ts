import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { planId, billing, email, name } = body;

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;

  // ── DEV / DEMO MODE (no Stripe key configured) ─────────────────────────────
  if (!stripeKey || stripeKey.startsWith('sk_test_XXXX')) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3003';
    return NextResponse.json({
      url: `${siteUrl}/plans/success?plan=${planId}&billing=${billing}&email=${encodeURIComponent(email)}&demo=true`,
    });
  }

  // ── PRODUCTION MODE (real Stripe) ──────────────────────────────────────────
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Stripe = require('stripe');
    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' });

    // Get price ID from env based on plan + billing
    const priceEnvKey = `STRIPE_PRICE_${planId.toUpperCase()}_${billing.toUpperCase()}`;
    const priceId = process.env[priceEnvKey];

    if (!priceId) {
      return NextResponse.json(
        { error: `Stripe price not configured. Add ${priceEnvKey} to .env.local` },
        { status: 500 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://wellfilab.com';

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: 7,
        metadata: { planId, billing, name: name ?? '' },
      },
      success_url: `${siteUrl}/plans/success?session_id={CHECKOUT_SESSION_ID}&plan=${planId}`,
      cancel_url: `${siteUrl}/plans/${planId}?billing=${billing}&cancelled=true`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Stripe error';
    console.error('Checkout error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

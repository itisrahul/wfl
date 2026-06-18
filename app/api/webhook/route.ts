import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const stripeKey     = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeKey || !webhookSecret) return NextResponse.json({ received: true });

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Stripe = require('stripe');
    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' });
    const body = await req.text();
    const sig  = req.headers.get('stripe-signature') ?? '';
    const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);

    switch (event.type) {
      case 'checkout.session.completed':
        // TODO: save to DB, send welcome email
        console.log('✅ New subscriber:', event.data.object);
        break;
      case 'customer.subscription.deleted':
        // TODO: revoke access
        console.log('❌ Cancelled:', event.data.object);
        break;
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }
}

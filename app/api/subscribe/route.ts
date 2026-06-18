import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

/**
 * app/api/subscribe/route.ts — captures emails from the Score result page
 * (and any other future capture point) into a real, working list.
 *
 * WHY THIS DESIGN
 * -----------------
 * There's no email service (Mailchimp, ConvertKit, Resend, etc.) configured
 * in this environment yet, so this can't fake a "your email is saved"
 * message without actually persisting it — that would be worse than not
 * building the feature at all. Instead, following the same dev/demo
 * fallback pattern already used in app/api/create-checkout-session/route.ts,
 * this route:
 *
 *   1. If RESEND_API_KEY (or similar) is set in the environment, this is
 *      where you'd wire a real provider call — left as a clearly marked
 *      TODO below so swapping in a real service is a small, contained change.
 *   2. Otherwise, it genuinely persists each signup to a local JSON file
 *      (data/subscribers.json) — a real, inspectable list of captured
 *      emails, not a no-op. This is enough to start collecting real
 *      subscribers immediately, and the file can be imported into any
 *      email tool later.
 *
 * The file-based store is intentionally simple — for production traffic
 * at scale, swap WRITE_TO_FILE for a real database or ESP API call, but
 * for getting started capturing real emails today, this works correctly.
 */

const DATA_DIR  = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'subscribers.json');

interface Subscriber {
  email: string;
  source: string;        // e.g. "score-result"
  scoreOverall?: number;
  profileName?: string;
  capturedAt: string;     // ISO timestamp
}

function readSubscribers(): Subscriber[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeSubscribers(subs: Subscriber[]): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(subs, null, 2), 'utf8');
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = body?.email?.trim()?.toLowerCase();
  const source = body?.source ?? 'unknown';
  const scoreOverall = typeof body?.scoreOverall === 'number' ? body.scoreOverall : undefined;
  const profileName = typeof body?.profileName === 'string' ? body.profileName : undefined;

  if (!email || !email.includes('@') || !email.includes('.')) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  // ── Real email service hook point ──────────────────────────────────────
  // const espKey = process.env.RESEND_API_KEY; // or MAILCHIMP_API_KEY, etc.
  // if (espKey) {
  //   await fetch('https://api.resend.com/...', { ... });
  //   return NextResponse.json({ ok: true });
  // }

  // ── Dev/demo fallback: real local persistence, not a no-op ─────────────
  const subs = readSubscribers();
  const already = subs.some(s => s.email === email);
  if (!already) {
    subs.push({ email, source, scoreOverall, profileName, capturedAt: new Date().toISOString() });
    writeSubscribers(subs);
  }

  return NextResponse.json({ ok: true, alreadySubscribed: already });
}

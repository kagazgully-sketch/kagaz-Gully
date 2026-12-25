import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  const expectedSecret =
    process.env.INTERNAL_MAIL_SECRET || process.env.BACKEND_ADMIN_API_KEY || '';
  const providedSecret = request.headers.get('x-mail-secret') || '';

  if (!expectedSecret || !providedSecret || !timingSafeMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return NextResponse.json(
      { success: false, error: 'SMTP_USER or SMTP_PASS is missing on Vercel.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const to = typeof body?.to === 'string' ? body.to.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
    const html = typeof body?.html === 'string' ? body.html : '';

    if (!EMAIL_RE.test(to) || !subject || !html) {
      return NextResponse.json(
        { success: false, error: 'Invalid email payload.' },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const from = process.env.SMTP_FROM || `Kagaz Gully <${user}>`;
    await transporter.sendMail({ from, to, subject, html });

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP delivery failed';
    console.error('[Vercel Mail Relay] Error:', message);
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}

import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { personalInfo } from '@/data/personal';

export const runtime = 'nodejs';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim().slice(0, 120);
    const email = String(body?.email ?? '').trim().slice(0, 200);
    const message = String(body?.message ?? '').trim().slice(0, 5000);

    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'Please add your name, a valid email and a message.' }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('Resend API key is missing. Set RESEND_API_KEY in .env.local or your deployment environment.');
      return NextResponse.json({ success: false, error: 'Mail service is not configured.' }, { status: 500 });
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: [personalInfo.email],
      replyTo: email,
      subject: `Portfolio: message from ${name}`,
      html: `
        <div style="font-family: system-ui, sans-serif; padding: 32px; background: #06060a; color: #ece8f3; border-radius: 16px;">
          <h2 style="margin: 0 0 20px; font-size: 22px;">New message from your portfolio</h2>
          <p style="margin: 0 0 6px; color: #9c98ab; font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em;">From</p>
          <p style="margin: 0 0 18px; font-size: 16px;">${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
          <p style="margin: 0 0 6px; color: #9c98ab; font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em;">Message</p>
          <p style="margin: 0; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</p>
          <p style="margin: 28px 0 0; color: #9c98ab; font-size: 12px;">Reply to this email to answer ${escapeHtml(name)} directly.</p>
        </div>
      `,
    });
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Email Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to send message' }, { status: 500 });
  }
}

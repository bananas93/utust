import { Resend } from 'resend'
import { NextRequest, NextResponse } from 'next/server'

const resend = new Resend(process.env.RESEND_EMAIL_API_KEY)

export async function POST(req: NextRequest) {
  try {
    const { to, subject, propertyAddress, message, propertyId } = await req.json()

    if (!to || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const platformUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://app.utrust.es'
    const propertyUrl = propertyId === 'dashboard'
  ? `${platformUrl}/dashboard`
  : `${platformUrl}/property/${propertyId}`

    await resend.emails.send({
      from: 'Utrust <noreply@utrust.es>',
      to,
      subject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 24px; background: #ffffff;">
          <img src="https://app.utrust.es/logo.png" alt="Utrust" style="height: 32px; margin-bottom: 32px;" />
          <h2 style="color: #111827; font-size: 18px; font-weight: 600; margin: 0 0 8px;">${propertyAddress}</h2>
          <p style="color: #6B7280; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">${message}</p>
          <a href="${propertyUrl}"
            style="display: inline-block; background: #0335ff; color: #ffffff; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
            View on platform →
          </a>
          <p style="color: #9CA3AF; font-size: 12px; margin-top: 32px; line-height: 1.5;">
            You are receiving this because you have an active operation with utrust.<br/>
            This is an automated notification — please do not reply to this email.
          </p>
        </div>
      `,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Email send error:', err)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}
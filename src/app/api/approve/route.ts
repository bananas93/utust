import { NextResponse } from 'next/server'
import { sendApprovalEmail } from '@/lib/email'
import { sendTelegramNotification } from '@/lib/telegram'

export async function POST(request: Request) {
  const { email, fullName } = await request.json()

  await sendApprovalEmail(email, fullName)

  await sendTelegramNotification(
    `✅ <b>User approved</b>\n\n` +
    `👤 <b>Name:</b> ${fullName}\n` +
    `📧 <b>Email:</b> ${email}`
  )

  return NextResponse.json({ ok: true })
}
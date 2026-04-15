import { NextResponse } from 'next/server'
import { sendTelegramNotification } from '@/lib/telegram'

export async function POST(request: Request) {
  const { fullName, email } = await request.json()
  
  await sendTelegramNotification(
    `🔔 <b>New signup on Utrust</b>\n\n` +
    `👤 <b>Name:</b> ${fullName}\n` +
    `📧 <b>Email:</b> ${email}\n\n` +
    `⏳ Pending your approval in the admin dashboard.`
  )

  return NextResponse.json({ ok: true })
}
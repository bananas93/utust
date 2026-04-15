import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendLawyerWelcomeEmail } from '@/lib/email'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  const { email, fullName, tempPassword, tenantId } = await request.json()

  // Create auth user via admin API (bypasses signup flow)
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: fullName }
  })

  if (error) return NextResponse.json({ ok: false, error: error.message })

  // Set role to lawyer, approved, force password change
  await supabaseAdmin.from('profiles').update({
    role: 'lawyer',
    status: 'approved',
    full_name: fullName,
    tenant_id: tenantId,
    force_password_change: true,
  }).eq('id', data.user.id)

  // Send welcome email
  await sendLawyerWelcomeEmail(email, fullName, tempPassword)

  return NextResponse.json({ ok: true })
}
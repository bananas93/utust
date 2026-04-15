import { supabase } from './supabase'

export async function logActivity({
  property_id,
  event_type,
  description,
  metadata = {},
}: {
  property_id: string
  event_type: string
  description: string
  metadata?: Record<string, unknown>
}) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const actorRole = profile?.role || 'unknown'
  const isLawyer = ['lawyer', 'firm_admin', 'platform_admin'].includes(actorRole)

  await supabase.from('property_activity').insert({
    property_id,
    actor_id: user.id,
    actor_role: actorRole,
    event_type,
    description,
    metadata,
  })

  // Notify opposite side on platform
  const forRole = isLawyer ? 'investor' : 'lawyer'
  await supabase.from('property_notifications').insert({
    property_id,
    for_role: forRole,
    event_type,
    message: description,
  })

  // Fetch property
  const { data: property } = await supabase
    .from('properties')
    .select('investor_id, address')
    .eq('id', property_id)
    .single()

  if (!property) return

  if (isLawyer) {
    // Email investor
    const { data: recipient } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', property.investor_id)
      .single()

    if (recipient?.email) {
      await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipient.email,
          subject: `[Utrust] Update on ${property.address}`,
          propertyAddress: property.address,
          message: description,
          propertyId: property_id,
        }),
      })
    }
  } else {
    // Email assigned lawyer
    const { data: assignedLawyers } = await supabase
      .from('property_lawyers')
      .select('lawyer_id')
      .eq('property_id', property_id)

    if (assignedLawyers && assignedLawyers.length > 0) {
      const { data: lawyerProfile } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', assignedLawyers[0].lawyer_id)
        .single()

      if (lawyerProfile?.email) {
        await fetch('/api/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: lawyerProfile.email,
            subject: `[Utrust] Update on ${property.address}`,
            propertyAddress: property.address,
            message: description,
            propertyId: property_id,
          }),
        })
      }
    }
  }
}
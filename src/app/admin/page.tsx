'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { logActivity } from '@/lib/activity'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

type Profile = {
  id: string
  full_name: string
  email: string
  role: string
  status: string
  email_verified: boolean
  created_at: string
  kyc_profile_status: string | null
}

type Property = {
  id: string
  address: string
  operation_type: string
  status: string
  purchase_price: number | null
  sale_price: number | null
  investor_id: string
}

type Lawyer = {
  id: string
  full_name: string
  email: string
  role: string
  status: string
  created_at: string
}

const ROLE_LABEL: Record<string, string> = {
  senior_lawyer: 'Senior Lawyer',
  junior_lawyer: 'Junior Lawyer',
  secretary: 'Secretary',
  post_sale_admin: 'Post-Sale Admin',
  accountant: 'Accountant',
}

export default function AdminDashboard() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState<string | null>(null)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'properties' | 'investors' | 'lawyers' | 'kyc'>('properties')
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewProperty, setShowNewProperty] = useState(false)
  const [selectedInvestor, setSelectedInvestor] = useState('')
  const [propertyCountry, setPropertyCountry] = useState('ES')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [propertyPrice, setPropertyPrice] = useState('')
  const [operationType, setOperationType] = useState('purchase')
  const [savingProperty, setSavingProperty] = useState(false)
  const [properties, setProperties] = useState<Property[]>([])
  const [lawyers, setLawyers] = useState<Lawyer[]>([])
  const [showNewLawyer, setShowNewLawyer] = useState(false)
  const [lawyerName, setLawyerName] = useState('')
  const [lawyerEmail, setLawyerEmail] = useState('')
  const [lawyerTempPassword, setLawyerTempPassword] = useState('')
  const [savingLawyer, setSavingLawyer] = useState(false)
  const [lawyerError, setLawyerError] = useState('')
  const [showAssignLawyer, setShowAssignLawyer] = useState<string | null>(null)
  const [assignLawyerId, setAssignLawyerId] = useState('')
  const [assignRole, setAssignRole] = useState('junior_lawyer')
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null)
  const [propertyLawyers, setPropertyLawyers] = useState<Record<string, { id: string; full_name: string; role: string }[]>>({})
  const [confirmRemove, setConfirmRemove] = useState<{ propertyId: string; lawyerId: string; name: string } | null>(null)
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null)
  const [activityLogs, setActivityLogs] = useState<Record<string, any[]>>({})
  const [pendingKyc, setPendingKyc] = useState<{
  investor_id: string
  full_name: string
  email: string
  submitted_at: string
  reviewer_id: string | null
}[]>([])
const [assigningKycFor, setAssigningKycFor] = useState<string | null>(null)
const [kycReviewerId, setKycReviewerId] = useState('')
const filteredProperties = properties.filter(p =>
    p.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profiles.find(pr => pr.id === p.investor_id)?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profiles.find(pr => pr.id === p.investor_id)?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredInvestors = profiles.filter(p =>
    p.role === 'investor' && (
      p.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )

  const filteredLawyers = lawyers.filter(l =>
    l.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    checkAdminAndLoad()
  }, [])

  async function checkAdminAndLoad() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', user.id)
      .single()

    if (!profile || !['firm_admin', 'platform_admin'].includes(profile.role)) {
      router.push('/dashboard')
      return
    }

    loadProfiles()
  }

  async function loadProfiles() {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setProfiles(profileData || [])

    const { data: propertyData } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })
    setProperties(propertyData || [])

    const lawyerData = (profileData || []).filter(p => p.role === 'lawyer')
    setLawyers(lawyerData)

    // KYC pending reviews
  const { data: kycData } = await supabase
    .from('kyc_profile')
    .select('investor_id, submitted_at, reviewer_id, profiles:investor_id(full_name, email)')
    .in('status', ['submitted', 'rejected'])
    .order('submitted_at', { ascending: true })

  setPendingKyc((kycData || []).map((k: any) => ({
    investor_id: k.investor_id,
    full_name: k.profiles?.full_name || 'Unknown',
    email: k.profiles?.email || '',
    submitted_at: k.submitted_at,
    reviewer_id: k.reviewer_id,
  })))

    // Load lawyer assignments for all properties
    const { data: plData } = await supabase
      .from('property_lawyers')
      .select('property_id, lawyer_id, role, profiles:lawyer_id(full_name)')

    const grouped: Record<string, { id: string; full_name: string; role: string }[]> = {}
    for (const row of plData || []) {
      if (!grouped[row.property_id]) grouped[row.property_id] = []
      grouped[row.property_id].push({
        id: row.lawyer_id,
        full_name: (row.profiles as { full_name?: string } | null)?.full_name || 'Unknown',
        role: row.role,
      })
    }
    setPropertyLawyers(grouped)
    setLoading(false)
  }

  async function approveUser(profileId: string, email: string, fullName: string) {
    setApproving(profileId)

    await supabase
      .from('profiles')
      .update({ status: 'approved' })
      .eq('id', profileId)

    await fetch('/api/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, fullName })
    })

    await loadProfiles()
    setApproving(null)
  }

  async function createProperty() {
    if (!selectedInvestor || !propertyAddress) return
    setSavingProperty(true)

    await supabase.from('properties').insert({
      tenant_id: 'f596d2bf-8649-4a99-b4d0-9d50abeafe7f',
      investor_id: selectedInvestor,
      address: propertyAddress,
      purchase_price: propertyPrice ? parseFloat(propertyPrice) : null,
      operation_type: operationType,
      country: propertyCountry,
      currency: propertyCountry === 'ES' ? 'EUR' : 'EUR',
      status:
        operationType === 'purchase'
          ? 'KYC'
          : operationType === 'operation'
            ? 'Operation Setup'
            : 'Sale PPC',
    })

    setShowNewProperty(false)
    setSelectedInvestor('')
    setPropertyCountry('ES')
    setPropertyAddress('')
    setPropertyPrice('')
    setSavingProperty(false)
  }

  async function createLawyer() {
    if (!lawyerName || !lawyerEmail || !lawyerTempPassword) return
    setSavingLawyer(true)
    setLawyerError('')

    const res = await fetch('/api/create-lawyer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: lawyerEmail,
        fullName: lawyerName,
        tempPassword: lawyerTempPassword,
        tenantId: 'f596d2bf-8649-4a99-b4d0-9d50abeafe7f',
      }),
    })

    const result = await res.json()
    if (!result.ok) {
      setLawyerError(result.error || 'Failed to create lawyer')
      setSavingLawyer(false)
      return
    }

    setShowNewLawyer(false)
    setLawyerName('')
    setLawyerEmail('')
    setLawyerTempPassword('')
    setSavingLawyer(false)
    await loadProfiles()
  }

async function assignLawyer(propertyId: string) {
    if (!assignLawyerId) return

    await supabase.from('property_lawyers').upsert({
      property_id: propertyId,
      lawyer_id: assignLawyerId,
      role: assignRole,
      assigned_by: (await supabase.auth.getUser()).data.user?.id,
    })

    await logActivity({
      property_id: propertyId,
      event_type: 'lawyer_assigned',
      description: `${ROLE_LABEL[assignRole] || assignRole} assigned to property`,
      metadata: { lawyer_id: assignLawyerId, role: assignRole },
    })

    setShowAssignLawyer(null)
    setAssignLawyerId('')
    setAssignRole('junior_lawyer')
    await loadProfiles()
  }

  async function removeLawyer(propertyId: string, lawyerId: string) {
    await supabase.from('property_lawyers')
      .delete()
      .eq('property_id', propertyId)
      .eq('lawyer_id', lawyerId)

    await logActivity({
      property_id: propertyId,
      event_type: 'lawyer_removed',
      description: `Team member removed from property`,
      metadata: { lawyer_id: lawyerId },
    })

    await loadProfiles()
  }

  async function assignKycReviewer(investorId: string) {
  if (!kycReviewerId) return
  await supabase
    .from('kyc_profile')
    .update({ reviewer_id: kycReviewerId })
    .eq('investor_id', investorId)
  setAssigningKycFor(null)
  setKycReviewerId('')
  await loadProfiles()
}

async function loadActivity(propertyId: string) {
  if (activityLogs[propertyId]) {
    // toggle off if already loaded
    setExpandedActivity(expandedActivity === propertyId ? null : propertyId)
    return
  }
  const { data } = await supabase
    .from('property_activity')
    .select('*, profiles:actor_id(full_name)')
    .eq('property_id', propertyId)
    .order('created_at', { ascending: false })
    .limit(10)
  setActivityLogs(prev => ({ ...prev, [propertyId]: data || [] }))
  setExpandedActivity(propertyId)
}

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const pending = profiles.filter(p => p.status === 'pending')
  const approved = profiles.filter(p => p.status === 'approved' && p.role === 'investor')
  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <img src={LOGO} alt="Utrust" className="h-8" />
        <button
          onClick={handleSignOut}
          className="text-sm text-gray-400 hover:text-gray-600"
        >
          Sign out
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { tab: 'properties', label: 'Properties', count: properties.length },
            { tab: 'investors', label: 'Investors', count: profiles.filter(p => p.role === 'investor').length },
            { tab: 'lawyers', label: 'Legal Team', count: lawyers.length },
            { tab: 'kyc', label: 'KYC Reviews', count: pendingKyc.length },
          ].map(({ tab, label, count }) => (
            <button key={tab}
              onClick={() => { setActiveTab(tab as any); setSearchQuery('') }}
              className="bg-white rounded-xl border p-4 text-left transition-all"
              style={{ borderColor: activeTab === tab ? '#0335ff' : '#E5E7EB' }}>
              <p className="text-gray-400 text-xs mb-1">{label}</p>
              <p className="text-2xl font-bold"
                style={{ color: activeTab === tab ? '#0335ff' : '#1F2937' }}>
                {count}
              </p>
            </button>
          ))}
        </div>

        {/* Search bar */}
        {activeTab !== 'kyc' && (
          <div className="mb-4">
            <input
              type="text"
              placeholder={
                activeTab === 'properties' ? 'Search properties...' :
                activeTab === 'investors' ? 'Search investors...' :
                'Search legal team...'
              }
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-300"
            />
          </div>
        )}

        {/* ── PROPERTIES TAB ── */}
        {activeTab === 'properties' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-700 font-semibold">
                Properties
                <span className="ml-2 text-gray-300 font-normal text-sm">
                  ({filteredProperties.length})
                </span>
              </h2>
              <button
                onClick={() => setShowNewProperty(!showNewProperty)}
                style={{ backgroundColor: '#0335ff' }}
                className="text-white text-sm font-medium px-4 py-2 rounded-lg">
                + New Property
              </button>
            </div>

            {/* New property form */}
            {showNewProperty && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
                <h3 className="text-gray-700 font-medium mb-3">New Property</h3>
                <div className="flex flex-col gap-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Investor</label>
                    <select value={selectedInvestor} onChange={e => setSelectedInvestor(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                      <option value="">Select investor...</option>
                      {profiles.filter(p => p.role === 'investor').map(p => (
                        <option key={p.id} value={p.id}>{p.full_name} — {p.email}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Address</label>
                    <input value={propertyAddress} onChange={e => setPropertyAddress(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                      placeholder="Property address" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Transaction Value (EUR)</label>
                      <input type="number" value={propertyPrice} onChange={e => setPropertyPrice(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        placeholder="e.g. 450000" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Operation Type</label>
                      <select value={operationType} onChange={e => setOperationType(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                        <option value="purchase">Purchase</option>
                        <option value="operation">Management</option>
                        <option value="sale">Sale</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Country</label>
                      <select value={propertyCountry} onChange={e => setPropertyCountry(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                        <option value="ES">Spain</option>
                      </select>
                    </div>
                  </div>
                  <button onClick={createProperty} disabled={savingProperty}
                    style={{ backgroundColor: '#0335ff' }}
                    className="text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
                    {savingProperty ? 'Creating...' : 'Create Property'}
                  </button>
                </div>
              </div>
            )}

            {filteredProperties.length === 0 ? (
              <p className="text-gray-400 text-sm">No properties found.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredProperties.map(prop => {
                  const investor = profiles.find(p => p.id === prop.investor_id)
                  const assignedLawyers = propertyLawyers[prop.id] || []
                  return (
                    <div key={prop.id} className="bg-white rounded-xl border border-gray-200 px-5 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-800 font-medium">{prop.address}</p>
                          <p className="text-gray-400 text-sm">
                            {investor?.full_name || 'Unknown'} · {investor?.email}
                          </p>
                          <div className="flex gap-2 mt-1 flex-wrap">
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-500">
                              {prop.operation_type === 'purchase' ? 'Purchase'
                                : prop.operation_type === 'sale' ? 'Sale'
                                : 'Management'}
                            </span>
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                              {prop.status}
                            </span>
                            {assignedLawyers.length > 0 && (
                              <button
                                onClick={() => setExpandedTeam(expandedTeam === prop.id ? null : prop.id)}
                                className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-500">
                                {assignedLawyers.length} team member{assignedLawyers.length > 1 ? 's' : ''}  {expandedTeam === prop.id ? '▲' : '▼'}
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <p className="text-gray-800 font-medium">
                            {(prop.sale_price || prop.purchase_price)
                              ? `EUR ${(prop.operation_type === 'sale' && prop.sale_price
                                  ? prop.sale_price
                                  : prop.purchase_price || 0).toLocaleString('de-DE')}`
                              : '-'}
                          </p>
                          <button
                            onClick={() => setShowAssignLawyer(showAssignLawyer === prop.id ? null : prop.id)}
                            className="text-xs text-gray-400 border border-gray-200 px-2 py-1 rounded-lg hover:border-blue-300 hover:text-blue-500">
                            + Assign Lawyer
                          </button>
                        </div>
                      </div>
                      {showAssignLawyer === prop.id && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-end gap-3">
                          <div className="flex-1">
                            <label className="text-xs text-gray-400 mb-1 block">Team Member</label>
                            <select value={assignLawyerId} onChange={e => setAssignLawyerId(e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                              <option value="">Select...</option>
                              {lawyers.filter(l => !assignedLawyers.find(a => a.id === l.id)).map(l => (
                                <option key={l.id} value={l.id}>{l.full_name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-gray-400 mb-1 block">Role</label>
                            <select value={assignRole} onChange={e => setAssignRole(e.target.value)}
                              className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                              <option value="senior_lawyer">Senior Lawyer</option>
                              <option value="junior_lawyer">Junior Lawyer</option>
                              <option value="secretary">Secretary</option>
                              <option value="post_sale_admin">Post-Sale Admin</option>
                              <option value="accountant">Accountant</option>
                            </select>
                          </div>
                          <button onClick={() => assignLawyer(prop.id)} disabled={!assignLawyerId}
                            style={{ backgroundColor: '#0335ff' }}
                            className="text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
                            Assign
                          </button>
                        </div>
                      )}

                      {/* Team panel */}
                      {expandedTeam === prop.id && assignedLawyers.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex flex-col gap-2">
                            {assignedLawyers.map(l => (
                              <div key={l.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-purple-300 flex-shrink-0" />
                                  <span className="text-xs text-gray-600">{l.full_name}</span>
                                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-400">
                                    {ROLE_LABEL[l.role] || l.role}
                                  </span>
                                </div>
                                <button
                                  onClick={() => setConfirmRemove({ propertyId: prop.id, lawyerId: l.id, name: l.full_name })}
                                  className="text-xs text-red-400 hover:text-red-600">
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Activity toggle */}
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <button onClick={() => loadActivity(prop.id)}
                          className="text-xs text-gray-400 hover:text-blue-500 font-medium flex items-center gap-1">
                          {expandedActivity === prop.id ? '▲' : '▼'}
                          {expandedActivity === prop.id ? 'Hide activity' : 'Show activity'}
                        </button>
                        {expandedActivity === prop.id && (
                          <div className="mt-3 flex flex-col gap-2">
                            {(activityLogs[prop.id] || []).length === 0 ? (
                              <p className="text-xs text-gray-300">No activity yet</p>
                            ) : (
                              (activityLogs[prop.id] || []).map((event: any) => (
                                <div key={event.id} className="flex items-start gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                                  <div>
                                    <p className="text-xs text-gray-600">{event.description}</p>
                                    <p className="text-xs text-gray-300">
                                      {(event.profiles as any)?.full_name || 'System'} · {new Date(event.created_at).toLocaleDateString('en-GB', {
                                        day: 'numeric', month: 'short',
                                        hour: '2-digit', minute: '2-digit'
                                      })}
                                    </p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── INVESTORS TAB ── */}
        {activeTab === 'investors' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-700 font-semibold">
                Investors
                <span className="ml-2 text-gray-300 font-normal text-sm">
                  ({filteredInvestors.length})
                </span>
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {filteredInvestors.length === 0 ? (
                <p className="text-gray-400 text-sm">No investors found.</p>
              ) : (
                filteredInvestors.map(profile => (
                  <div key={profile.id}
                    className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-gray-800 font-medium">{profile.full_name}</p>
                      <p className="text-gray-400 text-sm">{profile.email}</p>
                      <p className="text-gray-300 text-xs mt-0.5">
                        KYC: {profile.kyc_profile_status || 'pending'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium px-2 py-1 rounded-full"
                        style={{
                          backgroundColor: profile.status === 'approved' ? '#D1FAE5' : '#FEF3C7',
                          color: profile.status === 'approved' ? '#065F46' : '#92400E',
                        }}>
                        {profile.status}
                      </span>
                      {profile.status === 'pending' && (
                        <button
                          onClick={() => approveUser(profile.id, profile.email, profile.full_name)}
                          disabled={approving === profile.id}
                          style={{ backgroundColor: '#0335ff' }}
                          className="text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-50">
                          {approving === profile.id ? '...' : 'Approve'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── LAWYERS TAB ── */}
        {activeTab === 'lawyers' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-700 font-semibold">
                Legal Team
                <span className="ml-2 text-gray-300 font-normal text-sm">
                  ({filteredLawyers.length})
                </span>
              </h2>
              <button onClick={() => setShowNewLawyer(!showNewLawyer)}
                style={{ backgroundColor: '#0335ff' }}
                className="text-white text-sm font-medium px-4 py-2 rounded-lg">
                + Add Member
              </button>
            </div>
            {showNewLawyer && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
                <h3 className="text-gray-700 font-medium mb-3">New Team Member</h3>
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                      <input value={lawyerName} onChange={e => setLawyerName(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        placeholder="Full name" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Email</label>
                      <input value={lawyerEmail} onChange={e => setLawyerEmail(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        placeholder="email@utrust.es" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Temporary Password</label>
                    <input value={lawyerTempPassword} onChange={e => setLawyerTempPassword(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                      placeholder="Min 8 characters" />
                  </div>
                  {lawyerError && <p className="text-red-500 text-xs">{lawyerError}</p>}
                  <button onClick={createLawyer} disabled={savingLawyer}
                    style={{ backgroundColor: '#0335ff' }}
                    className="text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
                    {savingLawyer ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-3">
              {filteredLawyers.length === 0 ? (
                <p className="text-gray-400 text-sm">No team members yet.</p>
              ) : (
                filteredLawyers.map(lawyer => (
                  <div key={lawyer.id}
                    className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-gray-800 font-medium">{lawyer.full_name}</p>
                      <p className="text-gray-400 text-sm">{lawyer.email}</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-purple-50 text-purple-500">
                      {lawyer.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── KYC TAB ── */}
        {activeTab === 'kyc' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-700 font-semibold">
                KYC Reviews
                <span className="ml-2 text-gray-300 font-normal text-sm">
                  ({pendingKyc.length} pending)
                </span>
              </h2>
            </div>
            {pendingKyc.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <p className="text-gray-400">No pending KYC reviews.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {pendingKyc.map(kyc => {
                  const assignedReviewer = lawyers.find(l => l.id === kyc.reviewer_id)
                  return (
                    <div key={kyc.investor_id}
                      className="bg-white rounded-xl border border-gray-200 px-5 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-800 font-medium">{kyc.full_name}</p>
                          <p className="text-gray-400 text-sm">{kyc.email}</p>
                          <p className="text-gray-300 text-xs mt-0.5">
                            Submitted {new Date(kyc.submitted_at).toLocaleDateString('en-GB')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {assignedReviewer ? (
                            <span className="text-xs font-medium px-3 py-1 rounded-full bg-blue-50 text-blue-500">
                              {assignedReviewer.full_name}
                            </span>
                          ) : (
                            <span className="text-xs font-medium px-3 py-1 rounded-full bg-amber-50 text-amber-500">
                              Unassigned
                            </span>
                          )}
                          <button
                            onClick={() => setAssigningKycFor(
                              assigningKycFor === kyc.investor_id ? null : kyc.investor_id
                            )}
                            className="text-xs text-gray-400 border border-gray-200 px-2 py-1 rounded-lg hover:border-blue-300 hover:text-blue-500">
                            {assignedReviewer ? 'Reassign' : 'Assign Reviewer'}
                          </button>
                        </div>
                      </div>
                      {assigningKycFor === kyc.investor_id && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-end gap-3">
                          <div className="flex-1">
                            <label className="text-xs text-gray-400 mb-1 block">Assign KYC Reviewer</label>
                            <select value={kycReviewerId} onChange={e => setKycReviewerId(e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                              <option value="">Select lawyer...</option>
                              {lawyers.map(l => (
                                <option key={l.id} value={l.id}>{l.full_name}</option>
                              ))}
                            </select>
                          </div>
                          <button onClick={() => assignKycReviewer(kyc.investor_id)} disabled={!kycReviewerId}
                            style={{ backgroundColor: '#0335ff' }}
                            className="text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
                            Assign
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
        {confirmRemove && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Remove team member?</h3>
            <p className="text-gray-400 text-sm mb-5">
              Remove <strong>{confirmRemove.name}</strong> from this property? They will lose access immediately.
            </p>
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  await removeLawyer(confirmRemove.propertyId, confirmRemove.lawyerId)
                  setConfirmRemove(null)
                }}
                style={{ backgroundColor: '#EF4444' }}
                className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg">
                Remove
              </button>
              <button onClick={() => setConfirmRemove(null)}
                className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </main>
  )
}





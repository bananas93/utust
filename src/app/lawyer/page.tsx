'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { logActivity } from '@/lib/activity'
import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

type Property = {
  id: string
  address: string
  operation_type: string
  status: string
  purchase_price: number | null
  sale_price: number | null
  investor_id: string
  updated_at: string
  title_deed_signed_at: string | null
}

type Profile = {
  id: string
  full_name: string
  email: string
}

const STAGES_BY_TYPE: Record<string, string[]> = {
  purchase: ['KYC', 'Due Diligence', 'PPC', 'Title Deeds', 'Post-Purchase'],
  operation: ['Operation Setup', 'Active Operation'],
  sale: ['Sale PPC', 'Sale Title Deeds', 'Sale Post-Purchase'],
}

function getStageIndex(stages: string[], status: string): number {
  return stages.findIndex(s => s.trim().toLowerCase() === status.trim().toLowerCase())
}

const STATUS_COLOR: Record<string, string> = {
  'KYC': '#F59E0B',
  'Due Diligence': '#3B82F6',
  'PPC': '#8B5CF6',
  'Title Deeds': '#10B981',
  'Post-Purchase': '#10B981',
  'Operation Setup': '#6366F1',
  'Active Operation': '#0335ff',
  'Sale PPC': '#F97316',
  'Sale Title Deeds': '#EF4444',
  'Sale Post-Purchase': '#10B981',
}

const TYPE_LABEL: Record<string, string> = {
  purchase: 'Purchase',
  operation: 'Management',
  sale: 'Sale',
}

const ROLE_LABEL: Record<string, string> = {
  senior_lawyer: 'Senior Lawyer',
  junior_lawyer: 'Junior Lawyer',
  secretary: 'Secretary',
  post_sale_admin: 'Post-Sale Admin',
  accountant: 'Accountant',
}

// Stages para el board (todos los posibles)
const ALL_STAGES = [
  'KYC',
  'Due Diligence',
  'PPC',
  'Title Deeds',
  'Post-Purchase',
  'Operation Setup',
  'Active Operation',
  'Sale PPC',
  'Sale Title Deeds',
  'Sale Post-Purchase'
]

// How many days a property has been in current status
function daysInStatus(updatedAt: string) {
  const diff = Date.now() - new Date(updatedAt).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

function DaysTag({ days }: { days: number }) {
  const color = days > 14 ? '#EF4444' : days > 7 ? '#F59E0B' : '#10B981'
  return (
    <span className="text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: `${color}20`, color }}>
      {days}d
    </span>
  )
}

export default function LawyerDashboard() {
  const [properties, setProperties] = useState<Property[]>([])
  const [investors, setInvestors] = useState<Profile[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'board' | 'list'>('board')
  const [filterType, setFilterType] = useState<string>('all')
  const [stageError, setStageError] = useState<string | null>(null)
  const [advancingId, setAdvancingId] = useState<string | null>(null)
  const [confirmAdvance, setConfirmAdvance] = useState<{property: Property; type: 'stage' | 'track'} | null>(null)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'operations' | 'kyc'>('operations')
  const [stageBlockReason, setStageBlockReason] = useState<string | null>(null)
  const [showNotifications, setShowNotifications] = useState(false)
const [notifications, setNotifications] = useState<{
  id: string
  property_id: string
  message: string
  created_at: string
  read_at: string | null
  property_address: string
}[]>([])
const [unreadCount, setUnreadCount] = useState(0)
  const [unreadProperties, setUnreadProperties] = useState<Set<string>>(new Set())
const [kycReviews, setKycReviews] = useState<{
  investor_id: string
  full_name: string
  email: string
  status: string
  submitted_at: string
  is_pep: boolean
}[]>([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, status, force_password_change')
      .eq('id', user.id)
      .single()

    if (!profileData) { router.push('/'); return }
    if (profileData.force_password_change) { router.push('/change-password'); return }
    if (!['lawyer', 'firm_admin', 'platform_admin'].includes(profileData.role)) {
      router.push('/dashboard'); return
    }

    setProfile(profileData)

    // KYC reviews assigned to this lawyer
  const { data: kycData } = await supabase
    .from('kyc_profile')
    .select('investor_id, status, submitted_at, is_pep, profiles:investor_id(full_name, email)')
    .eq('reviewer_id', user.id)
    .order('submitted_at', { ascending: true })

  setKycReviews((kycData || []).map((k: any) => ({
    investor_id: k.investor_id,
    full_name: k.profiles?.full_name || 'Unknown',
    email: k.profiles?.email || '',
    status: k.status,
    submitted_at: k.submitted_at,
    is_pep: k.is_pep,
  })))

    // Get assigned properties via junction table
    const { data: assignments } = await supabase
      .from('property_lawyers')
      .select('property_id')
      .eq('lawyer_id', user.id)

    const propertyIds = (assignments || []).map(a => a.property_id)

    let propertyQuery = supabase.from('properties').select('*')

    // Load transaction KYCs pending review
const { data: notifData } = await supabase
  .from('property_notifications')
  .select('id, property_id, message, created_at, read_at, properties(address)')
  .eq('for_role', 'lawyer')
  .is('read_at', null)
  .order('created_at', { ascending: false })
  .limit(10)

const mapped = (notifData || []).map((n: any) => ({
  id: n.id,
  property_id: n.property_id,
  message: n.message,
  created_at: n.created_at,
  read_at: n.read_at,
  property_address: n.properties?.address || '',
}))
setNotifications(mapped)
setUnreadCount(mapped.filter(n => !n.read_at).length)
setUnreadProperties(new Set((notifData || []).map(n => n.property_id)))

    // firm_admin sees all, lawyer sees assigned only
    if (profileData.role === 'lawyer' && propertyIds.length > 0) {
      propertyQuery = propertyQuery.in('id', propertyIds)
    } else if (profileData.role === 'lawyer' && propertyIds.length === 0) {
      setProperties([])
      setLoading(false)
      return
    }

    const { data: propData } = await propertyQuery.order('updated_at', { ascending: true })
    setProperties(propData || [])

    // Get investor profiles for names
    const investorIds = [...new Set((propData || []).map(p => p.investor_id))]
    if (investorIds.length > 0) {
      const names = await Promise.all(
        investorIds.map(async (id) => {
          const { data } = await supabase.rpc('get_profile_name', { p_id: id })
          return { id, full_name: data || 'Unknown', email: '' }
        })
      )
      setInvestors(names)
    }

    setLoading(false)
  }

  async function advanceStage(property: Property) {
    setAdvancingId(property.id)
    const stages = STAGES_BY_TYPE[property.operation_type] || STAGES_BY_TYPE.purchase
    const currentIdx = getStageIndex(stages, property.status)
    if (currentIdx === -1 || currentIdx >= stages.length - 1) {
      setAdvancingId(null)
      return
    }

    // Gate: if currently in KYC stage on a purchase, check both KYCs approved
    if (property.operation_type === 'purchase' && property.status === 'KYC') {
      const { data: txKyc } = await supabase
        .from('kyc_transaction')
        .select('status')
        .eq('property_id', property.id)
        .maybeSingle()

      const { data: profileKyc } = await supabase
        .from('kyc_profile')
        .select('status')
        .eq('investor_id', property.investor_id)
        .maybeSingle()

      if (txKyc?.status !== 'approved' || profileKyc?.status !== 'approved') {
        setAdvancingId(null)
        setConfirmAdvance(null)
        // Show error on the card
        const profileApproved = profileKyc?.status === 'approved'
        const txApproved = txKyc?.status === 'approved'
        const reason = !profileApproved && !txApproved
          ? 'Both Profile KYC and Transaction KYC must be approved before advancing.'
          : !profileApproved
          ? 'Profile KYC must be approved before advancing.'
          : 'Transaction KYC must be approved before advancing.'
        setStageError(property.id)
        setStageBlockReason(reason)
        setTimeout(() => { setStageError(null); setStageBlockReason(null) }, 5000)
        return false
      }
    }

// Gate: Title Deed signature required before Post-Purchase / Sale Post-Purchase
    const nextStatus = stages[currentIdx + 1]
    const isTitleDeedTransition =
      (property.status === 'Title Deeds' && nextStatus === 'Post-Purchase') ||
      (property.status === 'Sale Title Deeds' && nextStatus === 'Sale Post-Purchase')

    if (isTitleDeedTransition && !property.title_deed_signed_at) {
      setAdvancingId(null)
      setConfirmAdvance(null)
      setStageError(property.id)
      setStageBlockReason('Title Deed signature date must be set before advancing. Open the property and set it in the banner above the progress bar.')
      setTimeout(() => { setStageError(null); setStageBlockReason(null) }, 6000)
      return false
    }

    await supabase.from('properties')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', property.id)

    const description = isTitleDeedTransition
      ? `Title Deed signed on ${new Date(property.title_deed_signed_at!).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} — operation advanced to ${nextStatus}`
      : `Stage advanced from ${property.status} to ${nextStatus}`

    await logActivity({
      property_id: property.id,
      event_type: 'stage_change',
      description,
      metadata: { from: property.status, to: nextStatus },
    })
    await loadData()
    setAdvancingId(null)
    return true
  }
  
  async function advanceTrack(property: Property) {
  setAdvancingId(property.id)
  const nextTrack: Record<string, { operation_type: string; status: string }> = {
    purchase: { operation_type: 'operation', status: 'Operation Setup' },
    operation: { operation_type: 'sale', status: 'Sale PPC' },
  }
  const next = nextTrack[property.operation_type]
  if (!next) { setAdvancingId(null); return }
  await supabase.from('properties')
    .update({ ...next, updated_at: new Date().toISOString() })
    .eq('id', property.id)
        await logActivity({
      property_id: property.id,
      event_type: 'track_change',
      description: `Operation type changed from ${property.operation_type} to ${next.operation_type}`,
      metadata: { from: property.operation_type, to: next.operation_type },
    })
  await loadData()
  setAdvancingId(null)
}

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const filtered = properties.filter(p =>
    filterType === 'all' || p.operation_type === filterType
  )

  const getInvestor = (id: string) => investors.find(i => i.id === id)

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }}
      className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-8">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
  <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-6">
      <img src={LOGO} alt="Utrust" className="h-7" />
      <span className="text-gray-300">|</span>
      <span className="text-gray-600 text-sm font-medium">{profile?.full_name}</span>
    </div>
    <div className="flex items-center gap-3 relative">
      <button
        onClick={() => setShowNotifications(v => !v)}
        className="text-sm text-gray-400 hover:text-gray-600 relative flex items-center gap-1.5">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        Alerts
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-white text-xs font-bold flex items-center justify-center px-1"
            style={{ backgroundColor: '#EF4444', fontSize: '10px' }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      <Link href="/advisory" className="text-sm text-gray-400 hover:text-gray-600">
        Advisory
      </Link>
      <button onClick={handleSignOut} className="text-sm text-gray-400 hover:text-gray-600">
        Sign out
      </button>

      {/* Notifications dropdown */}
      {showNotifications && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">Notifications</p>
            {unreadCount > 0 && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}>
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {notifications.length === 0 ? (
              <p className="text-xs text-gray-300 text-center py-6">No notifications</p>
            ) : notifications.map(n => (
              <div key={n.id}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                style={{ backgroundColor: n.read_at ? 'white' : '#F8FAFF' }}
                onClick={() => {
                  router.push(`/property/${n.property_id}`)
                  setShowNotifications(false)
                }}>
                <p className="text-xs font-medium text-gray-600 mb-0.5">{n.property_address}</p>
                <p className="text-xs text-gray-500 leading-snug">{n.message}</p>
                <p className="text-xs text-gray-300 mt-1">
                  {(() => {
                    const diff = Date.now() - new Date(n.created_at).getTime()
                    const mins = Math.floor(diff / 60000)
                    const hours = Math.floor(diff / 3600000)
                    const days = Math.floor(diff / 86400000)
                    if (mins < 60) return `${mins}m ago`
                    if (hours < 24) return `${hours}h ago`
                    return `${days}d ago`
                  })()}
                </p>
              </div>
            ))}
          </div>
          <div className="px-4 py-2 border-t border-gray-50">
            <Link href="/lawyer/notifications"
              onClick={() => setShowNotifications(false)}
              className="text-xs font-medium"
              style={{ color: '#0335ff' }}>
              Go to Notification Center →
            </Link>
          </div>
        </div>
      )}
    </div>
  </div>
</div>

      <div className="max-w-7xl mx-auto px-6 pt-8">

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {(['all', 'purchase', 'operation', 'sale'] as const).map(type => {
            const count = type === 'all'
              ? properties.length
              : properties.filter(p => p.operation_type === type).length
            const labels: Record<string, string> = {
              all: 'Total Operations',
              purchase: 'Purchase',
              operation: 'Mgmt',
              sale: 'Sale',
            }
            return (
              <button key={type}
                onClick={() => setFilterType(type)}
                className="bg-white rounded-xl border p-4 text-left transition-all"
                style={{ borderColor: filterType === type ? '#0335ff' : '#E5E7EB' }}>
                <p className="text-gray-400 text-xs mb-1">{labels[type]}</p>
                <p className="text-2xl font-bold"
                  style={{ color: filterType === type ? '#0335ff' : '#1F2937' }}>
                  {count}
                </p>
              </button>
            )
          })}
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setActiveTab('operations')}
            className="text-sm font-semibold pb-2 border-b-2 transition-colors"
            style={{
              borderColor: activeTab === 'operations' ? '#0335ff' : 'transparent',
              color: activeTab === 'operations' ? '#0335ff' : '#9CA3AF'
            }}>
            Operations ({filtered.length})
          </button>
          <button onClick={() => setActiveTab('kyc')}
            className="text-sm font-semibold pb-2 border-b-2 transition-colors"
            style={{
              borderColor: activeTab === 'kyc' ? '#0335ff' : 'transparent',
              color: activeTab === 'kyc' ? '#0335ff' : '#9CA3AF'
            }}>
            KYC Reviews
            {kycReviews.filter(k => k.status === 'submitted').length > 0 && (
              <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600">
                {kycReviews.filter(k => k.status === 'submitted').length}
              </span>
            )}
          </button>
        </div>

        {/* Toolbar - operations only */}
        {activeTab === 'operations' && (
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-gray-700 font-semibold">
            Operations
            <span className="ml-2 text-gray-300 font-normal text-sm">({filtered.length})</span>
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
              <button onClick={() => setView('board')}
                className="px-3 py-1.5 rounded text-xs font-medium transition-colors"
                style={view === 'board'
                  ? { backgroundColor: '#0335ff', color: 'white' }
                  : { color: '#9CA3AF' }}>
                Board
              </button>
              <button onClick={() => setView('list')}
                className="px-3 py-1.5 rounded text-xs font-medium transition-colors"
                style={view === 'list'
                  ? { backgroundColor: '#0335ff', color: 'white' }
                  : { color: '#9CA3AF' }}>
                List
              </button>
              
            </div>
          </div>
        </div>
        )}

        {activeTab === 'kyc' ? (

          /* ── KYC REVIEWS TAB ── */
          <div className="flex flex-col gap-3">
            {kycReviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <p className="text-gray-400">No KYC reviews assigned to you.</p>
              </div>
            ) : (
              kycReviews.map(kyc => {
                const statusColor: Record<string, string> = {
                  pending: '#9CA3AF',
                  in_progress: '#F59E0B',
                  submitted: '#3B82F6',
                  approved: '#10B981',
                  rejected: '#EF4444',
                }
                return (
                  <div key={kyc.investor_id}
                    className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-gray-800 font-medium">{kyc.full_name}</p>
                        {kyc.is_pep && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
                            PEP
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{kyc.email}</p>
                      {kyc.submitted_at && (
                        <p className="text-gray-300 text-xs mt-0.5">
                          Submitted {new Date(kyc.submitted_at).toLocaleDateString('en-GB')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium px-3 py-1 rounded-full"
                        style={{
                          backgroundColor: `${statusColor[kyc.status]}20`,
                          color: statusColor[kyc.status]
                        }}>
                        {kyc.status.replace('_', ' ')}
                      </span>
                      {kyc.status === 'submitted' && (
                        <Link href={`/lawyer/kyc/${kyc.investor_id}`}
                          style={{ backgroundColor: '#0335ff' }}
                          className="text-white text-xs font-medium px-3 py-1.5 rounded-lg">
                          Review →
                        </Link>
                      )}
                      {kyc.status === 'approved' && (
                        <Link href={`/lawyer/kyc/${kyc.investor_id}`}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-400">
                          View
                        </Link>
                      )}
                      {kyc.status === 'rejected' && (
                        <Link href={`/lawyer/kyc/${kyc.investor_id}`}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-200 text-red-400">
                          Re-review →
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400">No operations assigned yet.</p>
            <p className="text-gray-300 text-sm mt-1">
              Ask your firm admin to assign properties to you.
            </p>
          </div>
        ) : view === 'board' ? (

          /* â”€â”€ BOARD VIEW â”€â”€ */
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4" style={{ minWidth: `${ALL_STAGES.length * 220}px` }}>
              {ALL_STAGES.map(stage => {
                const cards = filtered.filter(p => p.status === stage)
                if (cards.length === 0) return null
                return (
                  <div key={stage} className="flex-shrink-0 w-52">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {stage}
                      </span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                        {cards.length}
                      </span>
                    </div>
                    <div className="flex flex-col gap-3">
                      {cards.map(prop => {
                        const investor = getInvestor(prop.investor_id)
                        const stages = STAGES_BY_TYPE[prop.operation_type] || []
                        const currentIdx = getStageIndex(stages, prop.status)
                        const isLastStage = currentIdx === stages.length - 1
                        const isLastTrack = prop.operation_type === 'sale'
                        const days = 0 // placeholder until updated_at is in type
                        return (
                          <div key={prop.id}
                            className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow">
                            <div className="flex items-start justify-between mb-2">
                              <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: `${STATUS_COLOR[prop.status] || '#6B7280'}15`,
                                  color: STATUS_COLOR[prop.status] || '#6B7280'
                                }}>
                                {TYPE_LABEL[prop.operation_type]}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-semibold text-gray-800 leading-tight">
                                {prop.address}
                              </p>
                              {unreadProperties.has(prop.id) && (
                                <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-gray-400 mb-1">
                              {investor?.full_name || 'Unknown'}
                            </p>
                            {(prop.sale_price || prop.purchase_price) && (
                <p className="text-xs font-medium text-gray-600 mb-3">
                  €{(prop.operation_type === 'sale' && prop.sale_price
                    ? prop.sale_price
                    : prop.purchase_price || 0).toLocaleString('de-DE')}
                </p>
              )}
                            <div className="flex flex-col gap-1.5">
                              {!isLastStage && (
                                <button
                                  onClick={() => setConfirmAdvance({ property: prop, type: 'stage' })}
                                  disabled={advancingId === prop.id}
                                  style={{ backgroundColor: '#0335ff' }}
                                  className="w-full text-white text-xs font-medium py-1.5 rounded-lg disabled:opacity-50">
                                  {advancingId === prop.id ? '...' : `→ ${stages[currentIdx + 1]}`}
                                </button>
                              )}
                              {isLastStage && !isLastTrack && (
                                <button
                                  onClick={() => setConfirmAdvance({ property: prop, type: 'track' })}
                                  disabled={advancingId === prop.id}
                                  className="w-full text-xs font-medium py-1.5 rounded-lg border disabled:opacity-50"
                                  style={{ borderColor: '#0335ff', color: '#0335ff' }}>
                                  {advancingId === prop.id ? '...' : prop.operation_type === 'purchase'
                                    ? '↳ Move to Mgmt'
                                    : '↳ Move to Sale'}
                                </button>
                              )}
                              <Link href={`/property/${prop.id}`}
                                className="w-full text-xs font-medium py-1.5 rounded-lg border border-gray-200 text-gray-400 text-center hover:border-gray-300">
                                View Details
                              </Link>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        ) : (

          /* â”€â”€ LIST VIEW â”€â”€ */
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Property</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Investor</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Type</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Stage</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(prop => {
                  const investor = getInvestor(prop.investor_id)
                  const stages = STAGES_BY_TYPE[prop.operation_type] || []
                  const currentIdx = getStageIndex(stages, prop.status)
                  const isLastStage = currentIdx === stages.length - 1
                  const isLastTrack = prop.operation_type === 'sale'
                  return (
                    <tr key={prop.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/property/${prop.id}`}
                            className="text-sm font-medium text-gray-800 hover:text-blue-600">
                            {prop.address}
                          </Link>
                          {unreadProperties.has(prop.id) && (
                            <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {investor?.full_name || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}
                          className="text-xs font-medium px-2 py-1 rounded-full">
                          {TYPE_LABEL[prop.operation_type]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: `${STATUS_COLOR[prop.status] || '#6B7280'}20`,
                            color: STATUS_COLOR[prop.status] || '#6B7280'
                          }}>
                          {prop.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {stageError === prop.id && (
                                <p className="text-xs text-red-500 mb-1">
                                  Both Profile KYC and Transaction KYC must be approved first
                                </p>
                              )}
                              {!isLastStage && (
                                <button
                                  onClick={() => setConfirmAdvance({ property: prop, type: 'stage' })}
                                  disabled={advancingId === prop.id}
                                  style={{ backgroundColor: '#0335ff' }}
                                  className="w-full text-white text-xs font-medium py-1.5 rounded-lg disabled:opacity-50">
                                  {advancingId === prop.id ? '...' : `→ ${stages[currentIdx + 1]}`}
                                </button>
                              )}
                              {isLastStage && !isLastTrack && (
                                <button
                                  onClick={() => setConfirmAdvance({ property: prop, type: 'track' })}
                                  disabled={advancingId === prop.id}
                                  className="w-full text-xs font-medium py-1.5 rounded-lg border disabled:opacity-50"
                                  style={{ borderColor: '#0335ff', color: '#0335ff' }}>
                                  {advancingId === prop.id ? '...' : prop.operation_type === 'purchase'
                                    ? '↳ Move to Rental Mgmt'
                                    : '↳ Move to Sale'}
                                </button>
                              )}
                          {isLastStage && isLastTrack && (
                            <span className="text-xs text-gray-300">Complete</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation modal */}
      {confirmAdvance && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">
              {confirmAdvance.type === 'track' ? 'Change operation type?' : 'Advance stage?'}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              {confirmAdvance.type === 'track'
                ? `This will move "${confirmAdvance.property.address}" to ${
                    confirmAdvance.property.operation_type === 'purchase'
                      ? 'Management'
                      : 'Sale'
                  } track. This cannot be undone.`
                : `This will advance "${confirmAdvance.property.address}" to the next stage. Please confirm.`
              }
            </p>
            {confirmAdvance.type === 'stage' &&
             confirmAdvance.property.status === 'KYC' &&
             confirmAdvance.property.operation_type === 'purchase' && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4">
                <p className="text-amber-700 text-xs">
                  To advance to Due Diligence, both Profile KYC and Transaction KYC must be approved.
                  Check the Transaction KYC tab on the property.
                </p>
              </div>
            )}
            {confirmAdvance.type === 'stage' &&
            (confirmAdvance.property.status === 'Title Deeds' || confirmAdvance.property.status === 'Sale Title Deeds') &&
            !confirmAdvance.property.title_deed_signed_at && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4">
                <p className="text-amber-700 text-xs">
                  To advance to Post-Purchase, the Title Deed signature date must be set. Open the property and set it in the banner above the progress bar.
                </p>
              </div>
            )}
            {stageBlockReason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-600 text-xs">{stageBlockReason}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  if (confirmAdvance.type === 'stage') {
                    const success = await advanceStage(confirmAdvance.property)
                    if (success) setConfirmAdvance(null)
                  } else {
                    await advanceTrack(confirmAdvance.property)
                    setConfirmAdvance(null)
                  }
                }}
                style={{ backgroundColor: '#0335ff' }}
                className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg">
                Confirm
              </button>
              <button
                onClick={() => setConfirmAdvance(null)}
                className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}





'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

type KycProfile = {
  investor_id: string
  status: string
  submitted_at: string
  approved_at: string | null
  approved_by: string | null
  rejection_reason: string | null
  risk_level: string | null
  risk_notes: string | null
  risk_set_at: string | null
  reviewer_id: string | null
  // Personal
  date_of_birth: string
  nationality: string
  id_document_type: string
  id_document_number: string
  fiscal_residency: string
  address: string
  phone: string
  criminal_record: boolean
  father_name: string
  mother_name: string
  marital_status: string
  spouse_name: string | null
  spouse_nationality: string | null
  spouse_profession: string | null
  // Employment
  profession: string
  employment_type: string
  employment_type_other: string | null
  annual_income_range: string
  employer_name: string | null
  employer_position: string | null
  employer_since: string | null
  employer_is_public: boolean
  employer_public_orgs: string | null
  // PEP
  is_pep: boolean
  pep_entries: { name: string; relationship: string; position: string; cessation_date: string }[]
}

type Investor = {
  full_name: string
  email: string
}

type HistoryEntry = {
  id: string
  old_status: string | null
  new_status: string
  notes: string | null
  changed_by: string
  created_at: string
  profiles: { full_name: string } | null
}

const INCOME_LABELS: Record<string, string> = {
  under_30k: 'Under €30,000',
  '30k_60k': '€30,000 – €60,000',
  '60k_100k': '€60,000 – €100,000',
  '100k_250k': '€100,000 – €250,000',
  over_250k: 'Over €250,000',
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  employee: 'Employee',
  self_employed: 'Self-employed',
  entrepreneur: 'Entrepreneur',
  public_official: 'Public official',
  pensioner: 'Pensioner',
  unemployed: 'Unemployed',
  other: 'Other',
}

export default function LawyerKYCReview() {
  const [kyc, setKyc] = useState<KycProfile | null>(null)
  const [investor, setInvestor] = useState<Investor | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [myId, setMyId] = useState('')
  const [isReviewer, setIsReviewer] = useState(false)
  const [loading, setLoading] = useState(true)

  // Risk assessment inputs
  const [riskLevel, setRiskLevel] = useState('')
  const [riskNotes, setRiskNotes] = useState('')

  // Confirm modals
  const [confirmAction, setConfirmAction] = useState<'approve' | 'reject' | 'risk' | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')

  const router = useRouter()
  const params = useParams()
  const investorId = params.investorId as string

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profileData } = await supabase
      .from('profiles')
      .select('role, force_password_change')
      .eq('id', user.id)
      .single()

    if (!profileData || !['lawyer', 'firm_admin', 'platform_admin'].includes(profileData.role)) {
      router.push('/'); return
    }
    if (profileData.force_password_change) { router.push('/change-password'); return }

    setMyId(user.id)

    const { data: kycData } = await supabase
      .from('kyc_profile')
      .select('*')
      .eq('investor_id', investorId)
      .single()

    if (!kycData) { router.push('/lawyer'); return }

    setKyc(kycData)
    setIsReviewer(kycData.reviewer_id === user.id ||
      ['firm_admin', 'platform_admin'].includes(profileData.role))

    const { data: investorData } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', investorId)
      .single()

    setInvestor(investorData)

    const { data: historyData } = await supabase
      .from('kyc_profile_history')
      .select('*, profiles:changed_by(full_name)')
      .eq('investor_id', investorId)
      .order('created_at', { ascending: false })

    setHistory(historyData || [])
    setLoading(false)
  }

  async function logHistory(oldStatus: string, newStatus: string, notes?: string) {
    await supabase.from('kyc_profile_history').insert({
      kyc_profile_id: kyc?.investor_id,
      investor_id: investorId,
      changed_by: myId,
      old_status: oldStatus,
      new_status: newStatus,
      notes: notes || null,
    })
  }

  async function handleApprove() {
    if (!riskLevel) { setActionError('Please set a risk level before approving'); return }
    setActionLoading(true)
    setActionError('')

    const now = new Date().toISOString()

    await supabase.from('kyc_profile').update({
      status: 'approved',
      approved_at: now,
      approved_by: myId,
      risk_level: riskLevel,
      risk_notes: riskNotes || null,
      risk_set_at: now,
      risk_set_by: myId,
    }).eq('investor_id', investorId)

    const { data: investorProperties } = await supabase
  .from('properties')
  .select('id')
  .eq('investor_id', investorId)

if (investorProperties) {
  await Promise.all(investorProperties.map(p =>
    supabase.from('property_notifications').insert({
      property_id: p.id,
      for_role: 'investor',
      event_type: 'kyc_status_change',
      message: 'Your Profile KYC has been approved.',
    })
  ))
}

const { data: kycRecipient } = await supabase
  .from('profiles')
  .select('email')
  .eq('id', investorId)
  .single()

if (kycRecipient?.email) {
  await fetch('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: kycRecipient.email,
      subject: `[Utrust] Profile KYC update`,
      propertyAddress: 'Profile KYC',
      message: 'Your Profile KYC has been approved.',
      propertyId: 'dashboard',
    }),
  })
}

    await supabase.from('profiles').update({
      kyc_profile_status: 'approved',
      kyc_approved_at: now,
    }).eq('id', investorId)

    await logHistory(kyc!.status, 'approved', `Risk: ${riskLevel}. ${riskNotes || ''}`.trim())

    setActionLoading(false)
    setConfirmAction(null)
    await loadData()
  }

  async function handleReject() {
    if (!rejectionReason.trim()) {
      setActionError('Rejection reason is required')
      return
    }
    setActionLoading(true)
    setActionError('')

    await supabase.from('kyc_profile').update({
      status: 'rejected',
      rejection_reason: rejectionReason,
    }).eq('investor_id', investorId)

    const { data: investorProperties } = await supabase
  .from('properties')
  .select('id')
  .eq('investor_id', investorId)

  const { data: kycRecipient } = await supabase
  .from('profiles')
  .select('email')
  .eq('id', investorId)
  .single()

if (kycRecipient?.email) {
  await fetch('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: kycRecipient.email,
      subject: `[Utrust] Profile KYC update`,
      propertyAddress: 'Profile KYC',
      message: 'Your Profile KYC has been rejected. Please review and resubmit.',
      propertyId: 'dashboard',
    }),
  })
}

if (investorProperties) {
  await Promise.all(investorProperties.map(p =>
    supabase.from('property_notifications').insert({
      property_id: p.id,
      for_role: 'investor',
      event_type: 'kyc_status_change',
      message: 'Your Profile KYC has been rejected. Please review and resubmit.',
    })
  ))
}

    await supabase.from('profiles').update({
      kyc_profile_status: 'rejected',
    }).eq('id', investorId)

    await logHistory(kyc!.status, 'rejected', rejectionReason)

    setActionLoading(false)
    setConfirmAction(null)
    setRejectionReason('')
    await loadData()
  }

  async function handleExportPDF() {
    if (!kyc || !investor) return

    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    const left = 20
    let y = 20

    function line(text: string, indent = 0) {
      doc.text(text, left + indent, y)
      y += 7
    }

    function section(title: string) {
      y += 3
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text(title, left, y)
      y += 2
      doc.setDrawColor(200)
      doc.line(left, y, 190, y)
      y += 6
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
    }

    function row(label: string, value: string) {
      doc.setFont('helvetica', 'bold')
      doc.text(`${label}:`, left, y)
      doc.setFont('helvetica', 'normal')
      const lines = doc.splitTextToSize(value || '—', 120)
      doc.text(lines, left + 60, y)
      y += Math.max(7, lines.length * 7)
    }

    // Header
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('UTRUST S.L. — KYC Profile Assessment', left, y)
    y += 8
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(120)
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')} | Law 10/2010 Compliance`, left, y)
    doc.setTextColor(0)
    y += 10

    section('1. INVESTOR')
    row('Full Name', investor.full_name)
    row('Email', investor.email)
    row('Submitted', kyc.submitted_at ? new Date(kyc.submitted_at).toLocaleDateString('en-GB') : '—')
    row('Status', kyc.status.toUpperCase())

    section('2. PERSONAL INFORMATION')
    row('Date of Birth', kyc.date_of_birth)
    row('Nationality', kyc.nationality)
    row('Document', `${kyc.id_document_type?.toUpperCase()} — ${kyc.id_document_number}`)
    row('Fiscal Residency', kyc.fiscal_residency)
    row('Address', kyc.address)
    row('Phone', kyc.phone)
    row('Marital Status', kyc.marital_status)
    if (kyc.marital_status === 'married') {
      row('Spouse', `${kyc.spouse_name} (${kyc.spouse_nationality})`)
      row('Spouse Profession', kyc.spouse_profession || '—')
    }
    row('Father', kyc.father_name)
    row('Mother', kyc.mother_name)

    section('3. EMPLOYMENT & INCOME')
    row('Profession', kyc.profession)
    row('Employment Type', EMPLOYMENT_LABELS[kyc.employment_type] || kyc.employment_type)
    row('Annual Income', INCOME_LABELS[kyc.annual_income_range] || kyc.annual_income_range)
    if (kyc.employer_name) {
      row('Employer', kyc.employer_name)
      row('Position', kyc.employer_position || '—')
      row('Since', kyc.employer_since || '—')
      row('Public Entity', kyc.employer_is_public ? 'Yes' : 'No')
      if (kyc.employer_is_public && kyc.employer_public_orgs) {
        row('Related Orgs', kyc.employer_public_orgs)
      }
    }

    section('4. PEP STATUS')
    if (!kyc.is_pep) {
      line('No PEP status declared. Standard due diligence applies.')
    } else {
      line('PEP DECLARED — Enhanced due diligence applies.')
      y += 3
      ;(kyc.pep_entries || []).forEach((entry, i) => {
        line(`Entry ${i + 1}:`, 4)
        row('  Name', entry.name)
        row('  Relationship', entry.relationship)
        row('  Position', entry.position)
        if (entry.cessation_date) row('  Cessation', entry.cessation_date)
        y += 2
      })
    }

    if (kyc.status === 'approved') {
      section('5. RISK ASSESSMENT')
      row('Risk Level', (kyc.risk_level || '—').toUpperCase())
      row('Notes', kyc.risk_notes || '—')
      row('Assessed', kyc.risk_set_at ? new Date(kyc.risk_set_at).toLocaleDateString('en-GB') : '—')

      section('6. DECISION')
      row('Status', 'APPROVED')
      row('Approved At', kyc.approved_at ? new Date(kyc.approved_at).toLocaleDateString('en-GB') : '—')
    }

    if (history.length > 0) {
      section('7. AUDIT TRAIL')
      history.forEach(h => {
        const date = new Date(h.created_at).toLocaleDateString('en-GB')
        const actor = (h.profiles as any)?.full_name || 'System'
        line(`${date} — ${h.old_status || 'new'} → ${h.new_status} by ${actor}`, 4)
        if (h.notes) line(`"${h.notes}"`, 8)
        y += 2
      })
    }

    y += 10
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text('This document was produced from digitally submitted data under Spanish Law 10/2010.', left, y)
    doc.text('UTRUST S.L. · CIF B13814702 · Oasis Business Center, Marbella', left, y + 5)

    doc.save(`KYC_${investor.full_name.replace(/\s/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }}
      className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  if (!kyc || !investor) return null

  const isApproved = kyc.status === 'approved'
  const canDecide = isReviewer && !isApproved

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-16">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={LOGO} alt="Utrust" className="h-7" />
            <span className="text-gray-300">|</span>
            <Link href="/lawyer" className="text-sm text-gray-400 hover:text-gray-600">
              ← Back
            </Link>
          </div>
          <button onClick={handleExportPDF}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">
            Export PDF
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pt-8 flex flex-col gap-6">

        {/* Title */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">{investor.full_name}</h1>
            <p className="text-gray-400 text-sm">{investor.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {kyc.is_pep && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-amber-50 text-amber-600">
                PEP
              </span>
            )}
            <span className="text-xs font-medium px-3 py-1 rounded-full"
              style={{
                backgroundColor: isApproved ? '#D1FAE5' : kyc.status === 'rejected' ? '#FEE2E2' : '#EEF2FF',
                color: isApproved ? '#065F46' : kyc.status === 'rejected' ? '#991B1B' : '#0335ff',
              }}>
              {kyc.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        {/* Personal Information */}
        <Section title="Personal Information">
          <Row label="Date of Birth" value={kyc.date_of_birth} />
          <Row label="Nationality" value={kyc.nationality} />
          <Row label="Document" value={`${kyc.id_document_type?.toUpperCase()} — ${kyc.id_document_number}`} />
          <Row label="Fiscal Residency" value={kyc.fiscal_residency} />
          <Row label="Address" value={kyc.address} />
          <Row label="Phone" value={kyc.phone} />
          <Row label="Marital Status" value={kyc.marital_status} />
          {kyc.marital_status === 'married' && (
            <>
              <Row label="Spouse" value={`${kyc.spouse_name} (${kyc.spouse_nationality})`} />
              <Row label="Spouse Profession" value={kyc.spouse_profession || '—'} />
            </>
          )}
          <Row label="Father" value={kyc.father_name} />
          <Row label="Mother" value={kyc.mother_name} />
        </Section>

        {/* Employment */}
        <Section title="Employment & Income">
          <Row label="Profession" value={kyc.profession} />
          <Row label="Employment Type" value={EMPLOYMENT_LABELS[kyc.employment_type] || kyc.employment_type} />
          <Row label="Annual Income" value={INCOME_LABELS[kyc.annual_income_range] || kyc.annual_income_range} />
          {kyc.employer_name && (
            <>
              <Row label="Employer" value={kyc.employer_name} />
              <Row label="Position" value={kyc.employer_position || '—'} />
              <Row label="Since" value={kyc.employer_since || '—'} />
              <Row label="Public Entity" value={kyc.employer_is_public ? 'Yes' : 'No'} />
              {kyc.employer_is_public && kyc.employer_public_orgs && (
                <Row label="Related Orgs" value={kyc.employer_public_orgs} />
              )}
            </>
          )}
        </Section>

        {/* PEP */}
        <Section title="PEP Status">
          {!kyc.is_pep ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-green-700 text-sm">
                No PEP status declared. Standard due diligence applies.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-amber-700 text-sm font-medium">
                  PEP declared — enhanced due diligence required.
                </p>
              </div>
              {(kyc.pep_entries || []).map((entry, i) => (
                <div key={i} className="border border-amber-200 rounded-xl p-4 flex flex-col gap-2">
                  <p className="text-xs font-semibold text-gray-600">Entry {i + 1}</p>
                  <Row label="Name" value={entry.name} />
                  <Row label="Relationship" value={entry.relationship} />
                  <Row label="Position" value={entry.position} />
                  {entry.cessation_date && <Row label="Cessation" value={entry.cessation_date} />}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Risk Assessment */}
        <Section title="Risk Assessment">
          {isApproved ? (
            <div className="flex flex-col gap-3">
              <div className="bg-gray-50 rounded-xl p-4 flex flex-col gap-2">
                <Row label="Risk Level" value={(kyc.risk_level || '—').toUpperCase()} />
                <Row label="Notes" value={kyc.risk_notes || '—'} />
                <Row label="Assessed" value={kyc.risk_set_at
                  ? new Date(kyc.risk_set_at).toLocaleDateString('en-GB') : '—'} />
              </div>
              <p className="text-xs text-gray-300">
                Risk assessment is locked after approval.
              </p>
            </div>
          ) : canDecide ? (
            <div className="flex flex-col gap-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-blue-600 text-xs">
                  Risk level and notes are write-once. They will be locked permanently upon approval.
                </p>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Risk Level</label>
                <div className="flex gap-3">
                  {(['low', 'medium', 'high'] as const).map(level => {
                    const colors = {
                      low: { bg: '#D1FAE5', text: '#065F46', border: '#10B981' },
                      medium: { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' },
                      high: { bg: '#FEE2E2', text: '#991B1B', border: '#EF4444' },
                    }
                    const c = colors[level]
                    return (
                      <button key={level} type="button"
                        onClick={() => setRiskLevel(level)}
                        className="px-6 py-2 rounded-lg border text-sm font-medium transition-colors capitalize"
                        style={{
                          borderColor: riskLevel === level ? c.border : '#E5E7EB',
                          backgroundColor: riskLevel === level ? c.bg : 'white',
                          color: riskLevel === level ? c.text : '#6B7280',
                        }}>
                        {level}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">
                  Risk Notes (optional)
                </label>
                <textarea
                  value={riskNotes}
                  onChange={e => setRiskNotes(e.target.value)}
                  placeholder="Add any compliance notes, observations or flags..."
                  rows={4}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 bg-white resize-none" />
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              Risk assessment will be completed by the designated reviewer.
            </p>
          )}
        </Section>

        {/* Decision */}
        {canDecide && (kyc.status === 'submitted' || kyc.status === 'rejected') && (
          <Section title="Decision">
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-4">
              <p className="text-amber-700 text-xs">
                Approval is irreversible. Rejection can be reversed if the investor resubmits.
                Both actions require confirmation.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (!riskLevel) { setActionError('Set a risk level before approving'); return }
                  setActionError('')
                  setConfirmAction('approve')
                }}
                style={{ backgroundColor: '#10B981' }}
                className="flex-1 text-white text-sm font-medium py-3 rounded-lg">
                Approve KYC
              </button>
              <button
                onClick={() => { setActionError(''); setConfirmAction('reject') }}
                style={{ backgroundColor: '#EF4444' }}
                className="flex-1 text-white text-sm font-medium py-3 rounded-lg">
                Reject KYC
              </button>
            </div>
            {actionError && <p className="text-red-500 text-xs mt-2">{actionError}</p>}
          </Section>
        )}

        {/* Rejection reason banner */}
        {kyc.status === 'rejected' && kyc.rejection_reason && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
            <p className="text-red-700 font-semibold text-sm mb-1">Rejected</p>
            <p className="text-red-500 text-sm">{kyc.rejection_reason}</p>
          </div>
        )}

        {/* Audit trail */}
        {history.length > 0 && (
          <Section title="Audit Trail">
            <div className="flex flex-col gap-2">
              {history.map(h => (
                <div key={h.id}
                  className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">
                        {(h.profiles as any)?.full_name || 'System'}
                      </span>
                      {' '}changed status{' '}
                      <span className="text-gray-400">{h.old_status || 'new'}</span>
                      {' → '}
                      <span className="font-medium">{h.new_status}</span>
                    </p>
                    {h.notes && (
                      <p className="text-xs text-gray-400 mt-0.5">"{h.notes}"</p>
                    )}
                    <p className="text-xs text-gray-300 mt-0.5">
                      {new Date(h.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

      </div>

      {/* Confirm Approve Modal */}
      {confirmAction === 'approve' && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Approve KYC?</h3>
            <p className="text-gray-400 text-sm mb-2">
              You are about to approve the KYC profile for{' '}
              <strong>{investor.full_name}</strong>.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <p className="text-amber-700 text-xs">
                This action is <strong>irreversible</strong>. The risk assessment will be
                permanently locked. Risk level: <strong>{riskLevel?.toUpperCase()}</strong>.
              </p>
            </div>
            {actionError && <p className="text-red-500 text-xs mb-3">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={handleApprove} disabled={actionLoading}
                style={{ backgroundColor: '#10B981' }}
                className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
                {actionLoading ? 'Approving...' : 'Confirm Approval'}
              </button>
              <button onClick={() => setConfirmAction(null)}
                className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reject Modal */}
      {confirmAction === 'reject' && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Reject KYC?</h3>
            <p className="text-gray-400 text-sm mb-4">
              Please provide a reason. The investor will see this message and can resubmit.
            </p>
            <textarea
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="e.g. Income documentation insufficient, please provide last 3 months payslips..."
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-red-300 bg-white resize-none mb-3" />
            {actionError && <p className="text-red-500 text-xs mb-3">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={handleReject} disabled={actionLoading || !rejectionReason.trim()}
                style={{ backgroundColor: '#EF4444' }}
                className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
                {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
              <button onClick={() => { setConfirmAction(null); setRejectionReason('') }}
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h2 className="text-gray-700 font-semibold mb-4 pb-2 border-b border-gray-100">
        {title}
      </h2>
      <div className="flex flex-col gap-2">
        {children}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-400 w-40 flex-shrink-0">{label}</span>
      <span className="text-sm text-gray-700 text-right flex-1">{value || '—'}</span>
    </div>
  )
}
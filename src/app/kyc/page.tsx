'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

const STEPS = [
  'Personal Information',
  'Employment & Income',
  'PEP Declaration',
  'Review & Submit',
]

const EMPLOYMENT_TYPES = [
  { value: 'employee', label: 'Employee' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'entrepreneur', label: 'Entrepreneur' },
  { value: 'public_official', label: 'Public official' },
  { value: 'pensioner', label: 'Pensioner' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'other', label: 'Other' },
]

const INCOME_RANGES = [
  { value: 'under_30k', label: 'Under €30,000' },
  { value: '30k_60k', label: '€30,000 – €60,000' },
  { value: '60k_100k', label: '€60,000 – €100,000' },
  { value: '100k_250k', label: '€100,000 – €250,000' },
  { value: 'over_250k', label: 'Over €250,000' },
]

const MARITAL_STATUSES = [
  { value: 'single', label: 'Single' },
  { value: 'married', label: 'Married' },
  { value: 'divorced', label: 'Divorced' },
  { value: 'widowed', label: 'Widowed' },
]

const ID_TYPES = [
  { value: 'passport', label: 'Passport' },
  { value: 'dni', label: 'DNI' },
  { value: 'nie', label: 'NIE' },
]

type PepEntry = {
  name: string
  relationship: string
  position: string
  cessation_date: string
}

const EMPTY_PEP: PepEntry = { name: '', relationship: '', position: '', cessation_date: '' }

type FormData = {
  // Personal
  full_name: string
  email: string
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
  spouse_name: string
  spouse_nationality: string
  spouse_profession: string
  // Employment
  profession: string
  employment_type: string
  employment_type_other: string
  annual_income_range: string
  employer_name: string
  employer_position: string
  employer_since: string
  employer_is_public: boolean
  employer_public_orgs: string
  // PEP
  is_pep: boolean
  pep_entries: { name: string; relationship: string; position: string; cessation_date: string }[]
}

const EMPTY_FORM: FormData = {
  full_name: '', email: '', date_of_birth: '', nationality: '',
  id_document_type: 'passport', id_document_number: '', fiscal_residency: '',
  address: '', phone: '', criminal_record: false, father_name: '', mother_name: '',
  marital_status: 'single', spouse_name: '', spouse_nationality: '', spouse_profession: '',
  profession: '', employment_type: 'employee', employment_type_other: '',
  annual_income_range: '', employer_name: '', employer_position: '',
  employer_since: '', employer_is_public: false, employer_public_orgs: '',
  is_pep: false, pep_entries: [],
}

function inputClass() {
  return 'w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 bg-white'
}

function labelClass() {
  return 'text-xs text-gray-400 mb-1 block'
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelClass()}>{label}</label>
      {children}
    </div>
  )
}

export default function KYCPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [investorId, setInvestorId] = useState('')
  const router = useRouter()

  useEffect(() => { loadExisting() }, [])

  async function loadExisting() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name, kyc_profile_status')
      .eq('id', user.id)
      .single()

    if (!profile || profile.role !== 'investor') {
      router.push('/dashboard'); return
    }

    // If already approved, redirect
    if (profile.kyc_profile_status === 'approved') {
      router.push('/dashboard'); return
    }
    if (profile.kyc_profile_status === 'submitted') {
      router.push('/kyc/submitted'); return
    }
    // rejected and pending both land on the form — rejected re-enables editing

    setInvestorId(user.id)

    // Pre-fill name and email from auth
    const baseForm = {
      ...EMPTY_FORM,
      full_name: profile.full_name || '',
      email: user.email || '',
    }

    // Load existing kyc_profile if any
    const { data: kyc } = await supabase
      .from('kyc_profile')
      .select('*')
      .eq('investor_id', user.id)
      .maybeSingle()

    if (kyc) {
      setForm({
        full_name: kyc.full_name || baseForm.full_name,
        email: kyc.email || baseForm.email,
        date_of_birth: kyc.date_of_birth || '',
        nationality: kyc.nationality || '',
        id_document_type: kyc.id_document_type || 'passport',
        id_document_number: kyc.id_document_number || '',
        fiscal_residency: kyc.fiscal_residency || '',
        address: kyc.address || '',
        phone: kyc.phone || '',
        criminal_record: kyc.criminal_record || false,
        father_name: kyc.father_name || '',
        mother_name: kyc.mother_name || '',
        marital_status: kyc.marital_status || 'single',
        spouse_name: kyc.spouse_name || '',
        spouse_nationality: kyc.spouse_nationality || '',
        spouse_profession: kyc.spouse_profession || '',
        profession: kyc.profession || '',
        employment_type: kyc.employment_type || 'employee',
        employment_type_other: kyc.employment_type_other || '',
        annual_income_range: kyc.annual_income_range || '',
        employer_name: kyc.employer_name || '',
        employer_position: kyc.employer_position || '',
        employer_since: kyc.employer_since || '',
        employer_is_public: kyc.employer_is_public || false,
        employer_public_orgs: kyc.employer_public_orgs || '',
        is_pep: kyc.is_pep || false,
        pep_entries: kyc.pep_entries || [],
      })
    } else {
      setForm(baseForm)
    }

    setLoading(false)
  }

function set(field: keyof FormData, value: string | boolean | PepEntry[]) {
    setError('')
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function validateStep(s: number): string {
  if (s === 0) {
    if (!form.full_name.trim()) return 'Full name is required'
    if (!form.date_of_birth) return 'Date of birth is required'
    if (!form.nationality.trim()) return 'Nationality is required'
    if (!form.id_document_number.trim()) return 'Document number is required'
    if (!form.fiscal_residency.trim()) return 'Fiscal residency is required'
    if (!form.address.trim()) return 'Address is required'
    if (!form.phone.trim()) return 'Phone number is required'
    if (!form.father_name.trim()) return "Father's name is required"
    if (!form.mother_name.trim()) return "Mother's name is required"
    if (form.marital_status === 'married') {
      if (!form.spouse_name.trim()) return 'Spouse name is required'
      if (!form.spouse_nationality.trim()) return 'Spouse nationality is required'
    }
  }
  if (s === 1) {
    if (!form.profession.trim()) return 'Profession is required'
    if (!form.annual_income_range) return 'Annual income range is required'
    if (['employee', 'entrepreneur', 'public_official'].includes(form.employment_type)) {
      if (!form.employer_name.trim()) return 'Employer name is required'
      if (!form.employer_position.trim()) return 'Position is required'
      if (form.employer_is_public && !form.employer_public_orgs.trim()) {
        return 'Please specify the related public organisations'
      }
    }
  }
  if (s === 2) {
    if (form.is_pep) {
      if (form.pep_entries.length === 0) return 'Please add at least one PEP entry'
      for (const entry of form.pep_entries) {
        if (!entry.name.trim()) return 'PEP name is required'
        if (!entry.relationship.trim()) return 'PEP relationship is required'
        if (!entry.position.trim()) return 'PEP position is required'
      }
    }
  }
  return ''
}

  async function saveProgress() {
    const { email, full_name, ...formWithoutSensitive } = form
    const payload = {
      investor_id: investorId,
      ...formWithoutSensitive,
      // If not PEP, clear PEP fields
            pep_entries: form.is_pep ? form.pep_entries : [],
      // If not married, clear spouse fields
      spouse_name: form.marital_status === 'married' ? form.spouse_name : null,
      spouse_nationality: form.marital_status === 'married' ? form.spouse_nationality : null,
      spouse_profession: form.marital_status === 'married' ? form.spouse_profession : null,
      // If not public employer, clear org field
      employer_public_orgs: form.employer_is_public ? form.employer_public_orgs : null,
      status: 'in_progress',
      updated_at: new Date().toISOString(),
    }

    await supabase.from('kyc_profile').upsert(payload, { onConflict: 'investor_id' })
  }

  async function handleNext() {
    const validationError = validateStep(step)
    if (validationError) { setError(validationError); return }
    setSaving(true)
    setError('')
    await saveProgress()
    setSaving(false)
    setStep(s => s + 1)
    window.scrollTo(0, 0)
  }

  async function handleSubmit() {
    const validationError = validateStep(step)
    if (validationError) { setError(validationError); return }
    setSaving(true)
    setError('')

    const { email, full_name, ...formWithoutSensitive } = form
    const payload = {
      investor_id: investorId,
      ...formWithoutSensitive,
      pep_entries: form.is_pep ? form.pep_entries : [],
      spouse_name: form.marital_status === 'married' ? form.spouse_name : null,
      spouse_nationality: form.marital_status === 'married' ? form.spouse_nationality : null,
      spouse_profession: form.marital_status === 'married' ? form.spouse_profession : null,
      employer_public_orgs: form.employer_is_public ? form.employer_public_orgs : null,
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { error: upsertError } = await supabase
      .from('kyc_profile')
      .upsert(payload, { onConflict: 'investor_id' })

    if (upsertError) {
      setError(upsertError.message)
      setSaving(false)
      return
    }

    // Update profiles table status
    await supabase.from('profiles')
      .update({ kyc_profile_status: 'submitted', kyc_submitted_at: new Date().toISOString() })
      .eq('id', investorId)

    setSaving(false)
    router.push('/dashboard')
  }

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }}
      className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-16">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <img src={LOGO} alt="Utrust" className="h-7" />
          <span className="text-xs text-gray-400">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-6 pb-4 pt-2">
          <div className="flex gap-2 mb-2">
            {STEPS.map((s, i) => (
              <div key={i} className="flex-1 h-1 rounded-full"
                style={{ backgroundColor: i <= step ? '#0335ff' : '#E5E7EB' }} />
            ))}
          </div>
          <p className="text-sm font-medium text-gray-700">{STEPS[step]}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {step === 0 && 'Basic personal and identity information'}
            {step === 1 && 'Your professional and financial background'}
            {step === 2 && 'Politically Exposed Person screening'}
            {step === 3 && 'Review your answers before submitting'}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 pt-8">

        {/* ── STEP 0: Personal Information ── */}
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-gray-700 font-semibold mb-4">Personal Information</h2>
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name">
                    <input className={inputClass()} value={form.full_name}
                      onChange={e => set('full_name', e.target.value)} />
                  </Field>
                  <Field label="Email">
                    <input className={inputClass()} value={form.email} disabled
                      style={{ backgroundColor: '#F9FAFB', color: '#9CA3AF' }} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Date of Birth">
                    <input type="date" className={inputClass()} value={form.date_of_birth}
                      onChange={e => set('date_of_birth', e.target.value)} />
                  </Field>
                  <Field label="Nationality">
                    <input className={inputClass()} placeholder="e.g. British"
                      value={form.nationality}
                      onChange={e => set('nationality', e.target.value)} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="ID Document Type">
                    <select className={inputClass()} value={form.id_document_type}
                      onChange={e => set('id_document_type', e.target.value)}>
                      {ID_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Document Number">
                    <input className={inputClass()} value={form.id_document_number}
                      onChange={e => set('id_document_number', e.target.value)} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Fiscal Residency (Country)">
                    <input className={inputClass()} placeholder="e.g. United Kingdom"
                      value={form.fiscal_residency}
                      onChange={e => set('fiscal_residency', e.target.value)} />
                  </Field>
                  <Field label="Phone Number">
                    <input className={inputClass()} placeholder="+44..."
                      value={form.phone}
                      onChange={e => set('phone', e.target.value)} />
                  </Field>
                </div>
                <Field label="Full Address">
                  <input className={inputClass()} placeholder="Street, City, Country"
                    value={form.address}
                    onChange={e => set('address', e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Father's Full Name">
                    <input className={inputClass()} value={form.father_name}
                      onChange={e => set('father_name', e.target.value)} />
                  </Field>
                  <Field label="Mother's Full Name">
                    <input className={inputClass()} value={form.mother_name}
                      onChange={e => set('mother_name', e.target.value)} />
                  </Field>
                </div>
                <Field label="Marital Status">
                  <div className="flex gap-3 flex-wrap">
                    {MARITAL_STATUSES.map(s => (
                      <button key={s.value} type="button"
                        onClick={() => set('marital_status', s.value)}
                        className="px-4 py-2 rounded-lg border text-sm font-medium transition-colors"
                        style={{
                          borderColor: form.marital_status === s.value ? '#0335ff' : '#E5E7EB',
                          color: form.marital_status === s.value ? '#0335ff' : '#6B7280',
                          backgroundColor: form.marital_status === s.value ? '#EEF2FF' : 'white',
                        }}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </Field>
                {form.marital_status === 'married' && (
                  <div className="flex flex-col gap-4 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400">Spouse information</p>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Spouse Full Name">
                        <input className={inputClass()} value={form.spouse_name}
                          onChange={e => set('spouse_name', e.target.value)} />
                      </Field>
                      <Field label="Spouse Nationality">
                        <input className={inputClass()} value={form.spouse_nationality}
                          onChange={e => set('spouse_nationality', e.target.value)} />
                      </Field>
                    </div>
                    <Field label="Spouse Profession">
                      <input className={inputClass()} value={form.spouse_profession}
                        onChange={e => set('spouse_profession', e.target.value)} />
                    </Field>
                  </div>
                )}
                <Field label="Criminal Record">
                  <div className="flex gap-3">
                    {[{ v: false, l: 'No' }, { v: true, l: 'Yes' }].map(o => (
                      <button key={String(o.v)} type="button"
                        onClick={() => set('criminal_record', o.v)}
                        className="px-6 py-2 rounded-lg border text-sm font-medium transition-colors"
                        style={{
                          borderColor: form.criminal_record === o.v ? '#0335ff' : '#E5E7EB',
                          color: form.criminal_record === o.v ? '#0335ff' : '#6B7280',
                          backgroundColor: form.criminal_record === o.v ? '#EEF2FF' : 'white',
                        }}>
                        {o.l}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 1: Employment & Income ── */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-gray-700 font-semibold mb-4">Employment & Income</h2>
              <div className="flex flex-col gap-4">
                <Field label="Profession / Job Title">
                  <input className={inputClass()} placeholder="e.g. Software Engineer"
                    value={form.profession}
                    onChange={e => set('profession', e.target.value)} />
                </Field>
                <Field label="Employment Type">
                  <div className="flex gap-2 flex-wrap">
                    {EMPLOYMENT_TYPES.map(t => (
                      <button key={t.value} type="button"
                        onClick={() => set('employment_type', t.value)}
                        className="px-3 py-2 rounded-lg border text-sm font-medium transition-colors"
                        style={{
                          borderColor: form.employment_type === t.value ? '#0335ff' : '#E5E7EB',
                          color: form.employment_type === t.value ? '#0335ff' : '#6B7280',
                          backgroundColor: form.employment_type === t.value ? '#EEF2FF' : 'white',
                        }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </Field>
                {form.employment_type === 'other' && (
                  <Field label="Please specify">
                    <input className={inputClass()} value={form.employment_type_other}
                      onChange={e => set('employment_type_other', e.target.value)} />
                  </Field>
                )}
                <Field label="Approximate Annual Income">
                  <div className="flex gap-2 flex-wrap">
                    {INCOME_RANGES.map(r => (
                      <button key={r.value} type="button"
                        onClick={() => set('annual_income_range', r.value)}
                        className="px-3 py-2 rounded-lg border text-sm font-medium transition-colors"
                        style={{
                          borderColor: form.annual_income_range === r.value ? '#0335ff' : '#E5E7EB',
                          color: form.annual_income_range === r.value ? '#0335ff' : '#6B7280',
                          backgroundColor: form.annual_income_range === r.value ? '#EEF2FF' : 'white',
                        }}>
                        {r.label}
                      </button>
                    ))}
                  </div>
                </Field>
                {['employee', 'public_official', 'entrepreneur'].includes(form.employment_type) && (
                  <div className="flex flex-col gap-4 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400">Employer details</p>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Company / Employer Name">
                        <input className={inputClass()} value={form.employer_name}
                          onChange={e => set('employer_name', e.target.value)} />
                      </Field>
                      <Field label="Your Position">
                        <input className={inputClass()} value={form.employer_position}
                          onChange={e => set('employer_position', e.target.value)} />
                      </Field>
                    </div>
                    <Field label="Employed Since (year)">
                      <input className={inputClass()} placeholder="e.g. 2018"
                        value={form.employer_since}
                        onChange={e => set('employer_since', e.target.value)} />
                    </Field>
                    <Field label="Is your employer a public or semi-public entity?">
                      <div className="flex gap-3">
                        {[{ v: false, l: 'No' }, { v: true, l: 'Yes' }].map(o => (
                          <button key={String(o.v)} type="button"
                            onClick={() => set('employer_is_public', o.v)}
                            className="px-6 py-2 rounded-lg border text-sm font-medium transition-colors"
                            style={{
                              borderColor: form.employer_is_public === o.v ? '#0335ff' : '#E5E7EB',
                              color: form.employer_is_public === o.v ? '#0335ff' : '#6B7280',
                              backgroundColor: form.employer_is_public === o.v ? '#EEF2FF' : 'white',
                            }}>
                            {o.l}
                          </button>
                        ))}
                      </div>
                    </Field>
                    {form.employer_is_public && (
                      <Field label="Related public organisations">
                        <input className={inputClass()}
                          placeholder="e.g. Ministry of Finance, State bank..."
                          value={form.employer_public_orgs}
                          onChange={e => set('employer_public_orgs', e.target.value)} />
                      </Field>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: PEP Declaration ── */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-gray-700 font-semibold mb-2">PEP Declaration</h2>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                A Politically Exposed Person (PEP) is someone who holds or has held within the
                last 5 years a prominent public position, or is a close relative or known
                associate of such a person.
              </p>
              <div className="flex flex-col gap-4">
                <Field label="Do you, any close relative, or close associate currently hold or have held in the last 5 years a prominent public position?">
                  <div className="flex gap-3 mt-2">
                    {[{ v: false, l: 'No' }, { v: true, l: 'Yes' }].map(o => (
                      <button key={String(o.v)} type="button"
                        onClick={() => {
                          set('is_pep', o.v)
                          if (!o.v) set('pep_entries', [])
                        }}
                        className="px-8 py-2.5 rounded-lg border text-sm font-medium transition-colors"
                        style={{
                          borderColor: form.is_pep === o.v ? '#0335ff' : '#E5E7EB',
                          color: form.is_pep === o.v ? '#0335ff' : '#6B7280',
                          backgroundColor: form.is_pep === o.v ? '#EEF2FF' : 'white',
                        }}>
                        {o.l}
                      </button>
                    ))}
                  </div>
                </Field>

                {form.is_pep && (
                  <div className="flex flex-col gap-4 pt-4 border-t border-gray-100">
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <p className="text-amber-700 text-xs leading-relaxed">
                        Enhanced due diligence will apply. Please add all relevant PEP entries below.
                      </p>
                    </div>

                    {form.pep_entries.map((entry, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-gray-600">PEP Entry {idx + 1}</p>
                          {form.pep_entries.length > 1 && (
                            <button type="button"
                              onClick={() => {
                                const updated = form.pep_entries.filter((_, i) => i !== idx)
                                set('pep_entries', updated)
                              }}
                              className="text-xs text-red-400 hover:text-red-600">
                              Remove
                            </button>
                          )}
                        </div>
                        <Field label="Full name of the PEP">
                          <input className={inputClass()} value={entry.name}
                            onChange={e => {
                              const updated = [...form.pep_entries]
                              updated[idx] = { ...updated[idx], name: e.target.value }
                              set('pep_entries', updated)
                            }} />
                        </Field>
                        <Field label="Relationship to you">
                          <input className={inputClass()}
                            placeholder="e.g. Self, Father, Close associate"
                            value={entry.relationship}
                            onChange={e => {
                              const updated = [...form.pep_entries]
                              updated[idx] = { ...updated[idx], relationship: e.target.value }
                              set('pep_entries', updated)
                            }} />
                        </Field>
                        <Field label="Position held">
                          <input className={inputClass()}
                            placeholder="e.g. Minister of Finance, Spain"
                            value={entry.position}
                            onChange={e => {
                              const updated = [...form.pep_entries]
                              updated[idx] = { ...updated[idx], position: e.target.value }
                              set('pep_entries', updated)
                            }} />
                        </Field>
                        <Field label="Date of cessation (if applicable)">
                          <input type="date" className={inputClass()}
                            value={entry.cessation_date}
                            onChange={e => {
                              const updated = [...form.pep_entries]
                              updated[idx] = { ...updated[idx], cessation_date: e.target.value }
                              set('pep_entries', updated)
                            }} />
                        </Field>
                      </div>
                    ))}

                    <button type="button"
                      onClick={() => set('pep_entries', [...form.pep_entries, { ...EMPTY_PEP }])}
                      className="text-sm font-medium px-4 py-2.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors">
                      + Add PEP Entry
                    </button>

                    {form.pep_entries.length === 0 && (
                      <p className="text-xs text-red-400">Please add at least one PEP entry.</p>
                    )}
                  </div>
                )}

                {!form.is_pep && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-green-700 text-xs">
                      No PEP status declared. Standard due diligence will apply.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: Review & Submit ── */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-gray-700 font-semibold mb-4">Review your information</h2>
              <div className="flex flex-col gap-3">
                {([
                  ['Full Name', form.full_name],
                  ['Email', form.email],
                  ['Date of Birth', form.date_of_birth],
                  ['Nationality', form.nationality],
                  ['Document', `${form.id_document_type.toUpperCase()} — ${form.id_document_number}`],
                  ['Fiscal Residency', form.fiscal_residency],
                  ['Address', form.address],
                  ['Phone', form.phone],
                  ['Criminal Record', form.criminal_record ? 'Yes' : 'No'],
                  ['Marital Status', form.marital_status],
                  ...(form.marital_status === 'married' ? [['Spouse', `${form.spouse_name} (${form.spouse_nationality})`]] : []),
                  ['Profession', form.profession],
                  ['Employment', EMPLOYMENT_TYPES.find(t => t.value === form.employment_type)?.label || ''],
                  ['Annual Income', INCOME_RANGES.find(r => r.value === form.annual_income_range)?.label || ''],
                  ...(form.employer_name ? [['Employer', form.employer_name]] : []),
                  ['PEP Status', form.is_pep
                    ? `Yes — ${form.pep_entries.length} entr${form.pep_entries.length === 1 ? 'y' : 'ies'}`
                    : 'No'],
                ] as [string, string][]).map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-xs text-gray-400 w-40 flex-shrink-0">{label}</span>
                    <span className="text-sm text-gray-700 text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Declaration */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-700 font-semibold mb-3">Declaration</h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-4">
                I hereby declare that the information provided in this form is true and complete
                to the best of my knowledge. I confirm that I am the ultimate beneficiary of the
                funds used in any transaction and that such funds originate from lawful sources.
                I accept that UTRUST, S.L. may verify this information and report any suspicious
                activity to the competent authorities, in accordance with Law 10/2010.
              </p>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-xs text-blue-600 leading-relaxed">
                  By submitting this form you provide your digital consent to the above declaration.
                  Your submission will be timestamped and attributed to your account.
                </p>
              </div>
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}
          </div>
        )}

        {/* Validation error */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          {step > 0 ? (
            <button onClick={() => { setStep(s => s - 1); window.scrollTo(0, 0) }}
              className="text-sm text-gray-400 font-medium px-6 py-3 rounded-lg border border-gray-200">
              ← Back
            </button>
          ) : (
            <div />
          )}
          {step < STEPS.length - 1 ? (
            <button onClick={handleNext} disabled={saving}
              style={{ backgroundColor: '#0335ff' }}
              className="text-white text-sm font-medium px-8 py-3 rounded-lg disabled:opacity-50">
              {saving ? 'Saving...' : 'Continue →'}
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={saving}
              style={{ backgroundColor: '#0335ff' }}
              className="text-white text-sm font-medium px-8 py-3 rounded-lg disabled:opacity-50">
              {saving ? 'Submitting...' : 'Submit KYC'}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
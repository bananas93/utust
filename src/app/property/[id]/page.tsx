'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import { logActivity } from '@/lib/activity'
import Link from 'next/link'

type Property = {
  id: string
  address: string
  operation_type: string
  status: string
  purchase_price: number | null
  sale_price: number | null
  cover_image_url: string | null
  investor_id: string
  title_deed_signed_at: string | null  
}

type AssignedLawyer = {
  lawyer_id: string
  full_name: string
  role: string
}

type Doc = {
  id: string
  name: string
  description: string | null
  stage: string
  upload_type: string
  file_path: string
  file_size: number
  mime_type: string
  created_at: string
  uploaded_by: string
  profiles: { full_name: string } | null
}

const STAGES: Record<string, string[]> = {
  purchase: ['KYC', 'Due Diligence', 'PPC', 'Title Deeds', 'Post-Purchase'],
  operation: ['Operation Setup', 'Active Operation'],
  sale: ['Sale PPC', 'Sale Title Deeds', 'Sale Post-Purchase'],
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

const TAX_CONFIG: Record<string, {
  label: string
  resale_itp: number
  new_build_vat: number
  new_build_vat_vpo: number
  new_build_ajd: number
  notary_registry_default: number
}> = {
  ES_andalusia: {
    label: 'Andalusia',
    resale_itp: 7,
    new_build_vat: 10,
    new_build_vat_vpo: 4,
    new_build_ajd: 1.2,
    notary_registry_default: 1.00,
  },
}

const ROLE_LABEL: Record<string, string> = {
  senior_lawyer: 'Senior Lawyer',
  junior_lawyer: 'Junior Lawyer',
  secretary: 'Secretary',
  post_sale_admin: 'Post-Sale Admin',
  accountant: 'Accountant',
}

function DetailRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <span className="text-sm font-medium" style={{ color: highlight ? '#0335ff' : '#1F2937' }}>
        {value}
      </span>
    </div>
  )
}

function ProgressBar({ stages, current }: { stages: string[]; current: string }) {
  const currentIdx = stages.indexOf(current)
  return (
    <div className="w-full px-2">
      <div className="relative">
        {/* Track */}
        <div className="absolute top-3.5 inset-x-0 h-0.5 bg-gray-200" />
        <div
          className="absolute top-3.5 h-0.5 transition-all duration-500"
          style={{
            backgroundColor: '#0335ff',
            left: 0,
            width: currentIdx > 0 ? `${(currentIdx / (stages.length - 1)) * 100}%` : '0%',
          }}
        />
        {/* Dots + Labels together */}
        <div className="relative flex justify-between">
          {stages.map((stage, i) => {
            const done = i < currentIdx
            const active = i === currentIdx
            return (
              <div key={stage} className="flex flex-col items-center gap-1.5">
                <div
                  className="w-7 h-7 rounded-full border-2 flex items-center justify-center z-10 relative"
                  style={{
                    backgroundColor: done || active ? '#0335ff' : 'white',
                    borderColor: done || active ? '#0335ff' : '#E5E7EB',
                  }}>
                  {done && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                  {active && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span
                  className="text-xs text-center leading-tight"
                  style={{
                    color: active ? '#0335ff' : done ? '#9CA3AF' : '#D1D5DB',
                    fontWeight: active ? 600 : 400,
                    maxWidth: '72px',
                  }}>
                  {stage}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function TitleDeedBanner({ property, isAssigned, userRole, onUpdate }: {
  property: Property
  isAssigned: boolean
  userRole: string
  onUpdate: (date: string | null) => void
}) {
  const canEdit = isAssigned && userRole !== 'investor'
  const [editing, setEditing] = useState(false)
  const [dateVal, setDateVal] = useState(property.title_deed_signed_at?.slice(0, 10) || '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
  setSaving(true)
  const val = dateVal || null
  await supabase.from('properties').update({ title_deed_signed_at: val }).eq('id', property.id)
  await logActivity({
    property_id: property.id,
    event_type: 'details_updated',
    description: val
      ? `Estimated Title Deed signature date set to ${new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
      : 'Estimated Title Deed signature date cleared',
    metadata: { title_deed_signed_at: val },
  })
  onUpdate(val)
  setSaving(false)
  setEditing(false)
}

  const isPostPurchase = property.status === 'Post-Purchase' || property.status === 'Sale Post-Purchase'
const signed = !!property.title_deed_signed_at
const confirmed = signed && isPostPurchase
  const displayDate = signed
    ? new Date(property.title_deed_signed_at!).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : null

  return (
    <div className="rounded-xl border px-5 py-3.5 mb-4 flex items-center justify-between gap-4"
      style={{ backgroundColor: confirmed ? '#F0FDF4' : signed ? '#EFF6FF' : '#FFFBEB', borderColor: confirmed ? '#BBF7D0' : signed ? '#BFDBFE' : '#FDE68A' }}>
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: confirmed ? '#10B981' : signed ? '#3B82F6' : '#F59E0B' }} />
        <div>
          <p className="text-sm font-medium" style={{ color: signed ? '#065F46' : '#92400E' }}>
            {confirmed ? `Title Deed signed — ${displayDate}` : signed ? `Estimated Title Deed Signature — ${displayDate}` : 'Title Deed — date not yet set'}
          </p>
          {!signed && canEdit && !editing && (
  <p className="text-xs mt-0.5" style={{ color: '#B45309' }}>Set an estimated date — required before advancing to Post-Purchase</p>
)}
        </div>
      </div>
      {canEdit && !editing && (
        <button onClick={() => { setDateVal(property.title_deed_signed_at?.slice(0, 10) || ''); setEditing(true) }}
          className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border"
          style={{ borderColor: signed ? '#BBF7D0' : '#FDE68A', color: signed ? '#065F46' : '#92400E', backgroundColor: signed ? '#DCFCE7' : '#FEF3C7' }}>
          {signed ? 'Edit date' : 'Set date'}
        </button>
      )}
      {canEdit && editing && (
        <div className="flex items-center gap-2 flex-shrink-0">
          <input type="date" value={dateVal} onChange={e => setDateVal(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
          <button onClick={handleSave} disabled={saving || !dateVal} style={{ backgroundColor: '#0335ff' }}
            className="text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-40">
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={() => setEditing(false)} className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1.5">Cancel</button>
        </div>
      )}
    </div>
  )
}

function OverviewTab({ property, lawyers }: { property: Property; lawyers: AssignedLawyer[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-700 font-semibold mb-4">Property Details</h3>
        <div className="flex flex-col gap-3">
          <DetailRow label="Address" value={property.address} />
          <DetailRow label="Transaction Type" value={TYPE_LABEL[property.operation_type] || property.operation_type} />
          <DetailRow label="Current Stage" value={property.status} highlight />
          {(property.sale_price || property.purchase_price) && (
            <DetailRow
              label={property.operation_type === 'sale' ? 'Sale Price' : 'Transaction Value'}
              value={`EUR ${(property.operation_type === 'sale' && property.sale_price
                ? property.sale_price
                : property.purchase_price || 0).toLocaleString('de-DE')}`}
            />
          )}
        </div>
      </div>
      {lawyers.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Your Legal Team</h3>
          <div className="flex flex-col gap-3">
            {lawyers.map((l, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-400">{ROLE_LABEL[l.role] || l.role}</span>
                <span className="text-sm font-medium text-gray-800">{l.full_name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function DocumentsTab({ property, isLawyer, txKycApproved }: {
  property: Property
  isLawyer: boolean
  txKycApproved: boolean
}) {
  const [documents, setDocuments] = useState<Doc[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [description, setDescription] = useState('')
  const [stage, setStage] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const stages = STAGES[property.operation_type] || STAGES.purchase

  useEffect(() => { loadDocuments() }, [])

  async function loadDocuments() {
    const { data } = await supabase
      .from('documents')
      .select('*, profiles:uploaded_by(full_name)')
      .eq('property_id', property.id)
      .order('created_at', { ascending: false })
    setDocuments(data || [])
    setLoading(false)
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!stage) { setUploadError('Please select a stage first'); return }
    setUploading(true)
    setUploadError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: profileData } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    const uploadType = ['lawyer', 'firm_admin', 'platform_admin'].includes(profileData?.role)
      ? 'lawyer_upload' : 'investor_upload'
    const path = `${property.id}/${Date.now()}-${file.name}`
    const { error: storageErr } = await supabase.storage.from('property-documents').upload(path, file)
    if (storageErr) { setUploadError(storageErr.message); setUploading(false); return }
    const { error: insertErr } = await supabase.from('documents').insert({
      property_id: property.id, uploaded_by: user.id, upload_type: uploadType,
      stage, name: file.name, description: description || null,
      file_path: path, file_size: file.size, mime_type: file.type,
    })
    if (insertErr) { setUploadError(insertErr.message); setUploading(false); return }
    await logActivity({
      property_id: property.id, event_type: 'document_upload',
      description: `Document uploaded: ${file.name}${description ? ` — ${description}` : ''}`,
      metadata: { file_name: file.name, stage, upload_type: uploadType },
    })
    setDescription(''); setStage(''); setShowUpload(false)
    if (fileRef.current) fileRef.current.value = ''
    setUploading(false)
    await loadDocuments()
  }

  async function handleDownload(doc: Doc) {
    const { data } = await supabase.storage.from('property-documents').createSignedUrl(doc.file_path, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  function formatSize(bytes: number) {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-gray-700 font-semibold">Documents</h3>
        {(txKycApproved || property.operation_type !== 'purchase') && (
          <button onClick={() => setShowUpload(!showUpload)}
            style={{ backgroundColor: '#0335ff' }}
            className="text-white text-xs font-medium px-3 py-1.5 rounded-lg">
            + Upload
          </button>
        )}
        {!txKycApproved && property.operation_type === 'purchase' && (
          <span className="text-xs text-amber-600 font-medium px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100">
            Complete Transaction KYC first
          </span>
        )}
      </div>
      {showUpload && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h4 className="text-gray-700 font-medium mb-3 text-sm">Upload Document</h4>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Stage</label>
              <select value={stage} onChange={e => setStage(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white">
                <option value="">Select stage...</option>
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Description (optional)</label>
              <input type="text" placeholder="e.g. Signed NIE copy"
                value={description} onChange={e => setDescription(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none bg-white" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">File</label>
              <input ref={fileRef} type="file" onChange={handleUpload} disabled={uploading}
                className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:text-white cursor-pointer" />
            </div>
            {uploadError && <p className="text-red-500 text-xs">{uploadError}</p>}
            {uploading && <p className="text-gray-400 text-xs">Uploading...</p>}
          </div>
        </div>
      )}
      <DocSection
        title="Documents" subtitle="All documents related to this property"
        docs={documents} loading={loading} onDownload={handleDownload}
        formatSize={formatSize} emptyText="No documents yet"
      />
    </div>
  )
}

function DocSection({ title, subtitle, docs, loading, onDownload, formatSize, emptyText }: {
  title: string; subtitle: string; docs: Doc[]; loading: boolean
  onDownload: (doc: Doc) => void; formatSize: (bytes: number) => string; emptyText: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50">
        <p className="text-sm font-semibold text-gray-700">{title}</p>
        <p className="text-xs text-gray-400">{subtitle}</p>
      </div>
      {loading ? (
        <div className="p-5"><p className="text-sm text-gray-300">Loading...</p></div>
      ) : docs.length === 0 ? (
        <div className="p-8 text-center"><p className="text-sm text-gray-300">{emptyText}</p></div>
      ) : (
        <div className="divide-y divide-gray-50">
          {docs.map(doc => (
            <div key={doc.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EEF2FF' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0335ff" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-medium text-gray-800 truncate">{doc.description || doc.name}</p>
                    <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: doc.upload_type === 'lawyer_upload' ? '#EEF2FF' : '#F0FDF4',
                        color: doc.upload_type === 'lawyer_upload' ? '#0335ff' : '#16A34A',
                      }}>
                      {doc.profiles?.full_name || (doc.upload_type === 'lawyer_upload' ? 'Legal team' : 'Investor')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {doc.stage} · {formatSize(doc.file_size)} · {new Date(doc.created_at).toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>
              <button onClick={() => onDownload(doc)}
                className="flex-shrink-0 ml-4 text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors">
                Download
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

type PropertyDetails = {
  id: string
  property_type: string | null
  country: string
  autonomous_community: string
  tax_rate: number | null
  vat_rate: number | null
  ajd_rate: number | null
  notary_registry_rate: number | null
  notary_registry_fees: number | null
  legal_fees: number | null
  mortgage_constitution_expenses: number | null
  notes: string | null
}

function DetailsTab({ property, userRole, isAssigned, onPriceUpdate }: {
  property: Property
  userRole: string
  isAssigned: boolean
  onPriceUpdate: (newPrice: number, isSalePrice?: boolean) => void
}) {
  const [details, setDetails] = useState<PropertyDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showPriceConfirm, setShowPriceConfirm] = useState(false)

  const canEdit = isAssigned && userRole !== 'investor'
  const isSale = property.operation_type === 'sale'
  const isPurchase = property.operation_type === 'purchase'

  const [purchasePrice, setPurchasePrice] = useState(property.purchase_price || 0)
  const [pendingPrice, setPendingPrice] = useState(property.purchase_price || 0)
  const [propertyType, setPropertyType] = useState('')
  const [community, setCommunity] = useState('ES_andalusia')
  const [itpRate, setItpRate] = useState(0)
  const [vatRate, setVatRate] = useState(0)
  const [ajdRate, setAjdRate] = useState(0)
  const [notaryRate, setNotaryRate] = useState(0)
  const [legalFees, setLegalFees] = useState(0)
  const [mortgageExpenses, setMortgageExpenses] = useState(0)
  const [notes, setNotes] = useState('')
  const [netPurchasePrice, setNetPurchasePrice] = useState(0)
  const [totalInvestmentCost, setTotalInvestmentCost] = useState(0)
  const [renovationBudget, setRenovationBudget] = useState(0)
  const [yearsOwned, setYearsOwned] = useState(0)
  const [annualMaintenance, setAnnualMaintenance] = useState(0)
  const [annualIbi, setAnnualIbi] = useState(0)
  const [sellingPrice, setSellingPrice] = useState(0)
  const [salesCommission, setSalesCommission] = useState(5)
  const [legalCostsPct, setLegalCostsPct] = useState(0)
  const [plusvalia, setPlusvalia] = useState(0)
  const [sellerResidency, setSellerResidency] = useState('resident')
  const [cgtRate, setCgtRate] = useState('resident')
  const [salePrice, setSalePrice] = useState(property.sale_price || 0)
  const [pendingSalePrice, setPendingSalePrice] = useState(property.sale_price || 0)
  const [showSalePriceConfirm, setShowSalePriceConfirm] = useState(false)

  const taxConfig = TAX_CONFIG[community] || TAX_CONFIG['ES_andalusia']
  const itpAmount = propertyType === 'resale' ? (purchasePrice * itpRate) / 100 : 0
  const vatAmount = propertyType === 'new_build' ? (purchasePrice * vatRate) / 100 : 0
  const ajdAmount = propertyType === 'new_build' ? (purchasePrice * ajdRate) / 100 : 0
  const notaryAmount = (purchasePrice * notaryRate) / 100
  const totalInvestment = purchasePrice + itpAmount + vatAmount + ajdAmount + notaryAmount + legalFees + mortgageExpenses
  const totalHoldingCosts = (annualMaintenance + annualIbi) * yearsOwned
  const commissionAmount = sellingPrice * (salesCommission / 100) * 1.21
  const legalCostsAmount = sellingPrice * (legalCostsPct / 100) * 1.21
  const totalSaleCosts = commissionAmount + legalCostsAmount + plusvalia
  const adjustedPurchasePrice = (isSale ? netPurchasePrice : purchasePrice) + totalHoldingCosts + renovationBudget
  const grossProfit = sellingPrice - adjustedPurchasePrice - totalSaleCosts
  const taxableGain = Math.max(0, grossProfit)
  const retentionApplies = sellerResidency !== 'resident'
  const retentionAmount = sellingPrice * (retentionApplies ? 0.03 : 0)

  let actualCGT = 0
  if (cgtRate === 'resident') {
    if (taxableGain <= 6000) actualCGT = taxableGain * 0.19
    else if (taxableGain <= 50000) actualCGT = (6000 * 0.19) + ((taxableGain - 6000) * 0.21)
    else actualCGT = (6000 * 0.19) + (44000 * 0.21) + ((taxableGain - 50000) * 0.23)
  } else {
    actualCGT = taxableGain * parseFloat(cgtRate)
  }

  const netProfit = grossProfit - actualCGT
  const equityInvested = isSale ? (netPurchasePrice + renovationBudget) : (purchasePrice + renovationBudget)
  const roi = equityInvested > 0 ? (netProfit / equityInvested) * 100 : 0
  const fmt = (n: number) => `€${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const fmtPct = (n: number) => `${(isFinite(n) ? n : 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`

  useEffect(() => {
    if (!editing) return
    if (propertyType === 'resale') { setItpRate(taxConfig.resale_itp); setVatRate(0); setAjdRate(0) }
    else if (propertyType === 'new_build') { setVatRate(taxConfig.new_build_vat); setAjdRate(taxConfig.new_build_ajd); setItpRate(0) }
    setNotaryRate(taxConfig.notary_registry_default)
  }, [propertyType, community, editing])

  useEffect(() => { loadDetails() }, [])

  async function loadDetails() {
    const { data } = await supabase.from('property_details').select('*').eq('property_id', property.id).maybeSingle()
    if (data) {
      setDetails(data)
      setPropertyType(data.property_type || '')
      setCommunity(data.autonomous_community || 'ES_andalusia')
      setItpRate(data.tax_rate || taxConfig.resale_itp)
      setVatRate(data.vat_rate || 0)
      setAjdRate(data.ajd_rate || 0)
      setNotaryRate(data.notary_registry_rate || 0)
      setLegalFees(data.legal_fees || 0)
      setMortgageExpenses(data.mortgage_constitution_expenses || 0)
      setNotes(data.notes || '')
      setNetPurchasePrice(data.net_purchase_price || property.purchase_price || 0)
      setTotalInvestmentCost(data.total_investment_cost || 0)
      setRenovationBudget(data.renovation_budget || 0)
      setYearsOwned(data.years_owned || 0)
      setAnnualMaintenance(data.annual_maintenance || 0)
      setAnnualIbi(data.annual_ibi || 0)
      setSellingPrice(data.selling_price || 0)
      setSalesCommission(data.sales_commission_pct || 5)
      setLegalCostsPct(data.legal_costs_pct || 0)
      setPlusvalia(data.plusvalia || 0)
      setSellerResidency(data.seller_residency || 'resident')
      setCgtRate(data.cgt_rate || 'resident')
    }
    setPurchasePrice(property.purchase_price || 0)
    setPendingPrice(property.purchase_price || 0)
    setSalePrice(property.sale_price || property.purchase_price || 0)
    setPendingSalePrice(property.sale_price || property.purchase_price || 0)
    setLoading(false)
  }

  async function handleSave() {
    if (isPurchase && pendingPrice !== property.purchase_price) { setShowPriceConfirm(true); return }
    if (isSale && pendingSalePrice !== (property.sale_price || 0)) { setShowSalePriceConfirm(true); return }
    await saveDetails(purchasePrice, salePrice)
  }

  async function saveDetails(finalPrice: number, finalSalePrice?: number) {
    setSaving(true)
    const priceChanged = isPurchase && finalPrice !== property.purchase_price
    if (isSale && finalSalePrice !== undefined && finalSalePrice !== (property.sale_price || 0)) {
      await supabase.from('properties').update({ sale_price: finalSalePrice }).eq('id', property.id)
      await logActivity({ property_id: property.id, event_type: 'price_change', description: `Sale price updated to €${finalSalePrice.toLocaleString('de-DE')}`, metadata: { sale_price: finalSalePrice } })
      setSalePrice(finalSalePrice)
      onPriceUpdate(finalSalePrice, true)
    }
    if (priceChanged) {
      await supabase.from('properties').update({ purchase_price: finalPrice }).eq('id', property.id)
      await logActivity({ property_id: property.id, event_type: 'price_change', description: `Purchase price updated from €${(property.purchase_price || 0).toLocaleString('de-DE')} to €${finalPrice.toLocaleString('de-DE')}`, metadata: { from: property.purchase_price, to: finalPrice } })
      onPriceUpdate(finalPrice, false)
      setPurchasePrice(finalPrice)
    }
    await supabase.from('property_details').upsert({
      property_id: property.id, country: community.split('_')[0], autonomous_community: community,
      property_type: propertyType || null, tax_rate: itpRate, vat_rate: vatRate, ajd_rate: ajdRate,
      notary_registry_rate: notaryRate, notary_registry_fees: notaryAmount, legal_fees: legalFees,
      mortgage_constitution_expenses: mortgageExpenses, notes: notes || null,
      net_purchase_price: netPurchasePrice || null,
      total_investment_cost: isSale ? (totalInvestmentCost || totalInvestment || null) : totalInvestment,
      renovation_budget: renovationBudget || null, years_owned: yearsOwned || null,
      annual_maintenance: annualMaintenance || null, annual_ibi: annualIbi || null,
      selling_price: sellingPrice || null, sales_commission_pct: salesCommission,
      legal_costs_pct: legalCostsPct || null, plusvalia: plusvalia || null,
      seller_residency: sellerResidency, cgt_rate: cgtRate, updated_at: new Date().toISOString(),
    }, { onConflict: 'property_id' })
    await logActivity({ property_id: property.id, event_type: 'details_updated', description: 'Property details updated', metadata: { operation_type: property.operation_type } })
    setSaving(false); setEditing(false); setShowPriceConfirm(false)
    await loadDetails()
  }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-300 text-sm">Loading...</p></div>
  if (property.operation_type === 'operation') return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-400 text-sm">Details not applicable for rental management operations.</p></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">{isPurchase ? 'Purchase Cost Breakdown' : 'Sale Details'}</p>
            <p className="text-xs text-gray-400">Approximate figures — subject to notarial confirmation</p>
          </div>
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">Edit</button>
          )}
          {canEdit && editing && (
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="text-xs font-medium px-3 py-1.5 rounded-lg text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => { setEditing(false); loadDetails() }} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500">Cancel</button>
            </div>
          )}
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          {isPurchase && (
            <>
              {editing && (
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Autonomous Community</label>
                  <select value={community} onChange={e => setCommunity(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white">
                    <option value="ES_andalusia">Spain — Andalusia</option>
                  </select>
                </div>
              )}
              <div className="flex items-center justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-600">Purchase Price</span>
                {editing ? (
                  <input type="number" value={pendingPrice || ''} onChange={e => setPendingPrice(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" />
                ) : (
                  <span className="text-sm font-semibold text-gray-800">{fmt(purchasePrice)}</span>
                )}
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Property Type</label>
                {editing ? (
                  <div className="flex gap-3">
                    {[{ value: 'resale', label: 'Resale' }, { value: 'new_build', label: 'New Build' }].map(opt => (
                      <button key={opt.value} type="button" onClick={() => setPropertyType(opt.value)}
                        className="flex-1 py-2 rounded-lg border text-sm font-medium transition-colors"
                        style={{ borderColor: propertyType === opt.value ? '#0335ff' : '#E5E7EB', backgroundColor: propertyType === opt.value ? '#EEF2FF' : 'white', color: propertyType === opt.value ? '#0335ff' : '#6B7280' }}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm font-medium text-gray-800">{propertyType ? propertyType.replace('_', ' ') : <span className="text-gray-300">Not set</span>}</span>
                )}
              </div>
              {propertyType === 'resale' && (
                <>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Transfer Tax (ITP)</span>
                      {editing && <input type="number" value={itpRate || ''} step="0.1" onChange={e => setItpRate(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{itpRate}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(itpAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Notary & Land Registry</span>
                      {editing && <input type="number" value={notaryRate || ''} step="0.1" onChange={e => setNotaryRate(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{notaryRate}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(notaryAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Legal Fees (VAT incl.)</span>
                    {editing ? <input type="number" value={legalFees || ''} onChange={e => setLegalFees(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{fmt(legalFees)}</span>}
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Mortgage Constitution Expenses</span>
                    {editing ? <input type="number" value={mortgageExpenses || ''} onChange={e => setMortgageExpenses(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{fmt(mortgageExpenses)}</span>}
                  </div>
                </>
              )}
              {propertyType === 'new_build' && (
                <>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">VAT</span>
                      {editing && <input type="number" value={vatRate || ''} step="0.1" onChange={e => setVatRate(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{vatRate}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(vatAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Stamp Duty (AJD)</span>
                      {editing && <input type="number" value={ajdRate || ''} step="0.1" onChange={e => setAjdRate(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{ajdRate}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(ajdAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Notary & Registry</span>
                      {editing && <input type="number" value={notaryRate || ''} step="0.1" onChange={e => setNotaryRate(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{notaryRate}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(notaryAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Legal Fees (VAT incl.)</span>
                    {editing ? <input type="number" value={legalFees || ''} onChange={e => setLegalFees(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{fmt(legalFees)}</span>}
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Mortgage Constitution Expenses</span>
                    {editing ? <input type="number" value={mortgageExpenses || ''} onChange={e => setMortgageExpenses(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{fmt(mortgageExpenses)}</span>}
                  </div>
                </>
              )}
              {propertyType && (
                <div className="flex items-center justify-between py-3 border-t-2 border-gray-100">
                  <span className="text-sm font-bold text-gray-800">Total Investment</span>
                  <span className="text-base font-bold" style={{ color: '#0335ff' }}>{fmt(totalInvestment)}</span>
                </div>
              )}
            </>
          )}
          {isSale && (
            <>
              {!editing && !netPurchasePrice && !sellingPrice && !totalInvestmentCost && !yearsOwned && !annualMaintenance && !annualIbi && !legalCostsPct && !plusvalia && salesCommission === 5 && (
                <p className="text-sm text-gray-300 italic py-4 text-center">No details entered yet.</p>
              )}
              {(editing || netPurchasePrice > 0 || sellingPrice > 0 || totalInvestmentCost > 0 || yearsOwned > 0 || annualMaintenance > 0 || annualIbi > 0 || salesCommission !== 5 || legalCostsPct > 0 || plusvalia > 0) && (
                <div className="flex flex-col gap-0">
                  {(editing || salePrice > 0) && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-100 mb-2">
                      <span className="text-sm font-semibold text-gray-700">Sale Price</span>
                      {editing ? <input type="number" value={pendingSalePrice || ''} onChange={e => setPendingSalePrice(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-base font-bold" style={{ color: '#0335ff' }}>{fmt(salePrice)}</span>}
                    </div>
                  )}
                  {[
                    { label: 'Net Purchase Price', val: netPurchasePrice, set: setNetPurchasePrice, fallback: null },
                    { label: 'Total Investment Cost', val: totalInvestmentCost, set: setTotalInvestmentCost, fallback: null },
                    { label: 'Deductible Renovation', val: renovationBudget, set: setRenovationBudget, fallback: 0 },
                  ].map(f => (
                    <div key={f.label} className="flex items-center justify-between py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-600">{f.label}</span>
                      {editing ? <input type="number" value={f.val || ''} onChange={e => f.set(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{f.val ? fmt(f.val) : <span className="text-gray-300">{f.fallback !== null ? fmt(0) : 'Not set'}</span>}</span>}
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Years Owned</span>
                    {editing ? <input type="number" value={yearsOwned || ''} onChange={e => setYearsOwned(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{yearsOwned ? `${yearsOwned} yrs` : <span className="text-gray-300">Not set</span>}</span>}
                  </div>
                  {[
                    { label: 'Annual Maintenance', val: annualMaintenance, set: setAnnualMaintenance },
                    { label: 'Annual IBI', val: annualIbi, set: setAnnualIbi },
                    { label: 'Target Selling Price', val: sellingPrice, set: setSellingPrice },
                  ].map(f => (
                    <div key={f.label} className="flex items-center justify-between py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-600">{f.label}</span>
                      {editing ? <input type="number" value={f.val || ''} onChange={e => f.set(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{f.val ? fmt(f.val) : <span className="text-gray-300">Not set</span>}</span>}
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Sales Commission (VAT incl.)</span>
                      {editing && <input type="number" value={salesCommission || ''} step="0.1" onChange={e => setSalesCommission(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{salesCommission}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(commissionAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Legal Costs (VAT incl.)</span>
                      {editing && <input type="number" value={legalCostsPct || ''} step="0.1" onChange={e => setLegalCostsPct(parseFloat(e.target.value) || 0)} className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-blue-300 bg-white text-center" />}
                      {!editing && <span className="text-xs text-gray-400">{legalCostsPct}%</span>}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{fmt(legalCostsAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-600">Plusvalía Municipal</span>
                    {editing ? <input type="number" value={plusvalia || ''} onChange={e => setPlusvalia(parseFloat(e.target.value) || 0)} className="w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white text-right" /> : <span className="text-sm font-medium text-gray-800">{fmt(plusvalia)}</span>}
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Seller Fiscal Residency</label>
                    {editing ? (
                      <select value={sellerResidency} onChange={e => setSellerResidency(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white">
                        <option value="resident">Spanish Resident</option>
                        <option value="nonresident_eu">Non-resident EU</option>
                        <option value="nonresident_non_eu">Non-resident non-EU</option>
                      </select>
                    ) : (
                      <span className="text-sm text-gray-700">{sellerResidency === 'resident' ? 'Spanish Resident' : sellerResidency === 'nonresident_eu' ? 'Non-resident EU' : 'Non-resident non-EU'}</span>
                    )}
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Capital Gains Tax Rate</label>
                    {editing ? (
                      <select value={cgtRate} onChange={e => setCgtRate(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white">
                        <option value="resident">Spanish Resident — Progressive</option>
                        <option value="0.19">Non-resident EU — 19%</option>
                        <option value="0.24">Non-resident non-EU — 24%</option>
                        <option value="0.25">Spanish LLC — 25%</option>
                      </select>
                    ) : (
                      <span className="text-sm text-gray-700">{cgtRate === 'resident' ? 'Spanish Resident — Progressive' : cgtRate === '0.19' ? 'Non-resident EU — 19%' : cgtRate === '0.24' ? 'Non-resident non-EU — 24%' : 'Spanish LLC — 25%'}</span>
                    )}
                    {!editing && <p className="text-xs text-gray-400 mt-1">*Spanish residents: 19% on first €6,000 · 21% on €6,000–€50,000 · 23% on €50,000+</p>}
                  </div>
                  {sellingPrice > 0 && netPurchasePrice > 0 && (
                    <div className="border-t-2 border-gray-100 pt-4 flex flex-col gap-2">
                      <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-sm text-gray-500">Taxable Gain</span><span className="text-sm font-semibold" style={{ color: '#0335ff' }}>{fmt(taxableGain)}</span></div>
                      <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-sm text-gray-500">Capital Gains Tax</span><span className="text-sm font-semibold text-red-500">{fmt(actualCGT)}</span></div>
                      {retentionApplies && <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-sm text-gray-500">3% Retention</span><span className="text-sm font-semibold text-amber-600">{fmt(retentionAmount)}</span></div>}
                      <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-sm text-gray-500">Net Profit After Tax</span><span className="text-sm font-semibold" style={{ color: netProfit >= 0 ? '#059669' : '#dc2626' }}>{fmt(netProfit)}</span></div>
                      <div className="flex justify-between py-2"><span className="text-sm font-bold text-gray-800">ROI</span><span className="text-base font-bold" style={{ color: roi >= 0 ? '#0335ff' : '#dc2626' }}>{fmtPct(roi)}</span></div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          {isPurchase && editing && (
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Additional notes..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white resize-none" />
            </div>
          )}
          {isPurchase && !editing && notes && <p className="text-xs text-gray-400 italic">{notes}</p>}
          <div className="bg-gray-50 rounded-xl p-4 mt-2">
            <p className="text-xs text-gray-400">These figures are approximate and for reference only. Final costs are subject to notarial confirmation and applicable tax rates at the time of signing.</p>
          </div>
        </div>
      </div>
      {showPriceConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Update purchase price?</h3>
            <p className="text-gray-400 text-sm mb-4">You are updating the purchase price from <strong>{fmt(property.purchase_price || 0)}</strong> to <strong>{fmt(pendingPrice)}</strong>. This will be logged in the activity registry.</p>
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4"><p className="text-amber-700 text-xs">All cost calculations will update to reflect the new price.</p></div>
            <div className="flex gap-3">
              <button onClick={() => saveDetails(pendingPrice)} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Confirm'}</button>
              <button onClick={() => setShowPriceConfirm(false)} className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}
      {showSalePriceConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Update sale price?</h3>
            <p className="text-gray-400 text-sm mb-4">You are setting the sale price to <strong>{fmt(pendingSalePrice)}</strong>. This will be logged in the activity registry.</p>
            <div className="flex gap-3">
              <button onClick={() => saveDetails(purchasePrice, pendingSalePrice)} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Confirm'}</button>
              <button onClick={() => setShowSalePriceConfirm(false)} className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── FINANCING TYPES ────────────────────────────────────────────────────────

type FinancingOffer = {
  id: string
  bank_name: string
  contact_name: string
  contact_email: string
  contact_phone: string
  rate_type: 'fixed' | 'variable'
  interest_rate: number
  euribor_rate: number
  euribor_spread: number
  term_years: number
  loan_amount: number
  purchase_price: number
  appraised_value: number
  appraisal_firm: string
  arrangement_fee: number
  notes: string
}

type FinancingRecord = {
  id: string
  property_id: string
  is_cash_purchase: boolean
  offers: FinancingOffer[]
  notes: string | null
  updated_at: string | null
}

// ── FINANCING HELPERS ──────────────────────────────────────────────────────

function calcMonthlyPayment(loanAmount: number, annualRate: number, termYears: number): number {
  if (!loanAmount || !annualRate || !termYears) return 0
  const r = annualRate / 100 / 12
  const n = termYears * 12
  if (r === 0) return loanAmount / n
  return (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

function calcLTV(loanAmount: number, value: number): number {
  if (!loanAmount || !value) return 0
  return (loanAmount / value) * 100
}

function newOffer(): FinancingOffer {
  return {
    id: Math.random().toString(36).slice(2),
    bank_name: '', contact_name: '', contact_email: '', contact_phone: '',
    rate_type: 'fixed', interest_rate: 0, euribor_rate: 0, euribor_spread: 0,
    term_years: 25, loan_amount: 0, purchase_price: 0, appraised_value: 0,
    appraisal_firm: '', arrangement_fee: 0, notes: '',
  }
}

const EURIBOR_SCENARIOS = [
  { label: 'Euribor −0,5%', delta: -0.5 },
  { label: 'Euribor −0,25%', delta: -0.25 },
  { label: 'Current', delta: 0 },
  { label: 'Euribor +0,25%', delta: 0.25 },
  { label: 'Euribor +0,5%', delta: 0.5 },
]

// ── FINANCING DOC UPLOAD ───────────────────────────────────────────────────

function FinancingDocUpload({ propertyId, offerId, readOnly = false }: {
  propertyId: string
  offerId: string
  readOnly?: boolean
}) {
  const [docs, setDocs] = useState<Doc[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [description, setDescription] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadDocs() }, [])

  async function loadDocs() {
    const { data } = await supabase
      .from('documents')
      .select('*, profiles:uploaded_by(full_name)')
      .eq('property_id', propertyId)
      .eq('stage', 'Financing')
      .ilike('description', `%[offer:${offerId}]%`)
      .order('created_at', { ascending: false })
    setDocs(data || [])
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const path = `${propertyId}/${Date.now()}-${file.name}`
    const { error: storageError } = await supabase.storage.from('property-documents').upload(path, file)
    if (storageError) { setUploadError(storageError.message); setUploading(false); return }
    const descWithTag = `${description || file.name} [offer:${offerId}]`
    const { error: insertError } = await supabase.from('documents').insert({
      property_id: propertyId, uploaded_by: user.id, upload_type: 'lawyer_upload',
      stage: 'Financing', name: file.name, description: descWithTag,
      file_path: path, file_size: file.size, mime_type: file.type,
    })
    if (insertError) { setUploadError(insertError.message); setUploading(false); return }
    setDescription('')
    if (fileRef.current) fileRef.current.value = ''
    setUploading(false)
    await loadDocs()
  }

  async function handleDownload(doc: Doc) {
    const { data } = await supabase.storage.from('property-documents').createSignedUrl(doc.file_path, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  const displayName = (doc: Doc) => (doc.description || doc.name).replace(/\s*\[offer:[^\]]+\]/, '')

  return (
    <div className="flex flex-col gap-2">
      {!readOnly && (
        <div className="flex flex-col gap-2">
          <input type="text" value={description} onChange={e => setDescription(e.target.value)}
            placeholder="Description (e.g. Bank feasibility study)"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" />
          <input ref={fileRef} type="file" onChange={handleUpload} disabled={uploading}
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-600 cursor-pointer" />
          {uploadError && <p className="text-red-500 text-xs">{uploadError}</p>}
          {uploading && <p className="text-gray-400 text-xs">Uploading...</p>}
        </div>
      )}
      {docs.length === 0 ? (
        <p className="text-xs text-gray-300 italic">No documents uploaded for this offer yet.</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {docs.map(doc => (
            <div key={doc.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EEF2FF' }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#0335ff" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{displayName(doc)}</p>
                  <p className="text-xs text-gray-400">{(doc.profiles as any)?.full_name || 'Legal team'} · {new Date(doc.created_at).toLocaleDateString('en-GB')}</p>
                </div>
              </div>
              <button onClick={() => handleDownload(doc)} className="flex-shrink-0 ml-3 text-xs font-medium px-2.5 py-1 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">Download</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── OFFER CARD ─────────────────────────────────────────────────────────────

function OfferCard({ offer, index, editing, canEdit, propertyId, purchasePriceDefault, onUpdate, onRemove }: {
  offer: FinancingOffer
  index: number
  editing: boolean
  canEdit: boolean
  propertyId: string
  purchasePriceDefault: number
  onUpdate: (updated: FinancingOffer) => void
  onRemove: () => void
}) {
  const [showDocs, setShowDocs] = useState(false)
  const set = (field: keyof FinancingOffer, value: any) => onUpdate({ ...offer, [field]: value })

  const effectiveRate = offer.rate_type === 'variable'
    ? (offer.euribor_rate + offer.euribor_spread)
    : offer.interest_rate
  const monthly = calcMonthlyPayment(offer.loan_amount, effectiveRate, offer.term_years)
  const ltvPurchase = calcLTV(offer.loan_amount, purchasePriceDefault)
  const ltvAppraised = calcLTV(offer.loan_amount, offer.appraised_value)
  // Effective LTV = loan / lower_of(purchase, appraised) = the higher LTV figure
  const effectiveLTV = offer.appraised_value > 0
    ? Math.max(ltvPurchase, ltvAppraised)
    : ltvPurchase

  const fmt = (n: number) => `€${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const fmtPct = (n: number) => `${n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

  return (
    <div className="px-5 py-4 flex flex-col gap-5">

      {editing && canEdit && (
        <div className="flex justify-end">
          <button onClick={onRemove} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded-lg border border-red-100 hover:border-red-300">Remove this offer</button>
        </div>
      )}

        {/* Bank contact */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Bank & Contact</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Bank Name', field: 'bank_name' as const, type: 'text' },
              { label: 'Contact Name', field: 'contact_name' as const, type: 'text' },
              { label: 'Contact Email', field: 'contact_email' as const, type: 'email' },
              { label: 'Contact Phone', field: 'contact_phone' as const, type: 'tel' },
            ].map(f => (
              <div key={f.field}>
                <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                {editing ? (
                  <input type={f.type} value={(offer as any)[f.field]} onChange={e => set(f.field, e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" />
                ) : (
                  <p className="text-sm text-gray-700">{(offer as any)[f.field] || <span className="text-gray-300">—</span>}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Rate type toggle */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Rate Type</p>
          {editing ? (
            <div className="flex gap-3">
              {[{ value: 'fixed', label: 'Fixed Rate' }, { value: 'variable', label: 'Variable (Euribor + Spread)' }].map(opt => (
                <button key={opt.value} type="button" onClick={() => set('rate_type', opt.value)}
                  className="flex-1 py-2 rounded-lg border text-sm font-medium transition-colors"
                  style={{
                    borderColor: offer.rate_type === opt.value ? '#0335ff' : '#E5E7EB',
                    backgroundColor: offer.rate_type === opt.value ? '#EEF2FF' : 'white',
                    color: offer.rate_type === opt.value ? '#0335ff' : '#6B7280',
                  }}>
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="inline-block text-xs font-medium px-3 py-1 rounded-full" style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}>
              {offer.rate_type === 'fixed' ? 'Fixed Rate' : 'Variable (Euribor + Spread)'}
            </span>
          )}
        </div>

        {/* Loan terms */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Loan Terms</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Loan Amount (€)</label>
              {editing ? <input type="number" value={offer.loan_amount || ''} onChange={e => set('loan_amount', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm font-semibold text-gray-800">{offer.loan_amount ? fmt(offer.loan_amount) : <span className="text-gray-300">—</span>}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Term (years)</label>
              {editing ? <input type="number" value={offer.term_years || ''} onChange={e => set('term_years', parseInt(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.term_years ? `${offer.term_years} years` : <span className="text-gray-300">—</span>}</p>}
            </div>
            {offer.rate_type === 'fixed' && (
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Interest Rate (%)</label>
                {editing ? <input type="number" step="0.01" value={offer.interest_rate || ''} onChange={e => set('interest_rate', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.interest_rate ? fmtPct(offer.interest_rate) : <span className="text-gray-300">—</span>}</p>}
              </div>
            )}
            {offer.rate_type === 'variable' && (
              <>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Euribor 12-M (%)</label>
                  {editing ? <input type="number" step="0.01" value={offer.euribor_rate || ''} onChange={e => set('euribor_rate', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.euribor_rate ? fmtPct(offer.euribor_rate) : <span className="text-gray-300">—</span>}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Bank Spread (%)</label>
                  {editing ? <input type="number" step="0.01" value={offer.euribor_spread || ''} onChange={e => set('euribor_spread', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.euribor_spread ? `+ ${fmtPct(offer.euribor_spread)}` : <span className="text-gray-300">—</span>}</p>}
                </div>
                {!editing && (offer.euribor_rate > 0 || offer.euribor_spread > 0) && (
                  <div className="col-span-2">
                    <label className="text-xs text-gray-400 mb-1 block">Total Rate</label>
                    <p className="text-sm font-semibold" style={{ color: '#0335ff' }}>{fmtPct(offer.euribor_rate + offer.euribor_spread)}</p>
                  </div>
                )}
              </>
            )}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Arrangement Fee (€)</label>
              {editing ? <input type="number" value={offer.arrangement_fee || ''} onChange={e => set('arrangement_fee', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.arrangement_fee ? fmt(offer.arrangement_fee) : <span className="text-gray-300">—</span>}</p>}
            </div>
          </div>
        </div>

        {/* Valuation & LTV */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Valuation & LTV</p>
          <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-2.5 mb-3">
            <p className="text-xs text-amber-700">
              LTV is calculated against the <strong>lower</strong> of the purchase price and appraised value. The effective LTV reflects the more conservative of the two.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Purchase Price (€)</label>
              <p className="text-sm text-gray-700">{purchasePriceDefault ? fmt(purchasePriceDefault) : <span className="text-gray-300">Set in Details tab</span>}</p>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Appraised Value (€)</label>
              {editing ? <input type="number" value={offer.appraised_value || ''} onChange={e => set('appraised_value', parseFloat(e.target.value) || 0)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.appraised_value ? fmt(offer.appraised_value) : <span className="text-gray-300">—</span>}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Appraisal Firm</label>
              {editing ? <input type="text" value={offer.appraisal_firm} onChange={e => set('appraisal_firm', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" /> : <p className="text-sm text-gray-700">{offer.appraisal_firm || <span className="text-gray-300">—</span>}</p>}
            </div>
          </div>
          {offer.loan_amount > 0 && ltvPurchase > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-400 mb-1">LTV vs Purchase</p>
                <p className="text-sm font-bold" style={{ color: ltvPurchase > 80 ? '#EF4444' : ltvPurchase > 70 ? '#F59E0B' : '#10B981' }}>{fmtPct(ltvPurchase)}</p>
              </div>
              {ltvAppraised > 0 && (
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">LTV vs Appraisal</p>
                  <p className="text-sm font-bold" style={{ color: ltvAppraised > 80 ? '#EF4444' : ltvAppraised > 70 ? '#F59E0B' : '#10B981' }}>{fmtPct(ltvAppraised)}</p>
                </div>
              )}
              {offer.appraised_value > 0 && (
                <div className="rounded-xl p-3 text-center border-2" style={{ borderColor: '#0335ff', backgroundColor: '#EEF2FF' }}>
                  <p className="text-xs mb-1" style={{ color: '#0335ff' }}>Effective LTV</p>
                  <p className="text-sm font-bold" style={{ color: '#0335ff' }}>{fmtPct(effectiveLTV)}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Monthly repayment */}
        {monthly > 0 && (
          <div className="flex items-center justify-between py-3 border-t-2 border-gray-100">
            <span className="text-sm font-bold text-gray-800">Est. Monthly Repayment</span>
            <span className="text-base font-bold" style={{ color: '#0335ff' }}>{fmt(monthly)}</span>
          </div>
        )}

        {/* Euribor sensitivity */}
        {offer.rate_type === 'variable' && offer.loan_amount > 0 && offer.euribor_spread > 0 && offer.term_years > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Euribor Sensitivity</p>
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFF' }}>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Scenario</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">Euribor 12-M</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">Total Rate</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">Monthly</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {EURIBOR_SCENARIOS.map(s => {
                    const scenarioEuribor = (offer.euribor_rate || 0) + s.delta
                    const totalRate = Math.max(0, scenarioEuribor) + offer.euribor_spread
                    const m = calcMonthlyPayment(offer.loan_amount, totalRate, offer.term_years)
                    const isBase = s.delta === 0
                    return (
                      <tr key={s.label} style={isBase ? { backgroundColor: '#EEF2FF' } : {}}>
                        <td className="px-4 py-2.5 text-xs" style={{ color: isBase ? '#0335ff' : '#374151', fontWeight: isBase ? 600 : 400 }}>
                          {s.label}{isBase && <span className="ml-1.5 text-xs opacity-60">(base)</span>}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-right" style={{ color: isBase ? '#0335ff' : '#374151', fontWeight: isBase ? 600 : 400 }}>{fmtPct(Math.max(0, scenarioEuribor))}</td>
                        <td className="px-4 py-2.5 text-xs text-right" style={{ color: isBase ? '#0335ff' : '#374151', fontWeight: isBase ? 600 : 400 }}>{fmtPct(totalRate)}</td>
                        <td className="px-4 py-2.5 text-xs text-right" style={{ color: isBase ? '#0335ff' : '#374151', fontWeight: isBase ? 600 : 400 }}>{fmt(m)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-2 italic">Euribor sensitivity is illustrative only. Actual rate resets per contract terms.</p>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Notes</label>
          {editing ? (
            <textarea value={offer.notes} onChange={e => set('notes', e.target.value)} rows={2} placeholder="Conditions, special terms, expiry date..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white resize-none" />
          ) : (
            offer.notes ? <p className="text-xs text-gray-500 italic">{offer.notes}</p> : <p className="text-xs text-gray-300 italic">No notes</p>
          )}
        </div>

        {/* Documents */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Bank Documents</p>
            <button onClick={() => setShowDocs(v => !v)} className="text-xs text-gray-400 hover:text-gray-600">{showDocs ? 'Hide' : 'Show'}</button>
          </div>
          {showDocs ? (
            <FinancingDocUpload propertyId={propertyId} offerId={offer.id} readOnly={!canEdit} />
          ) : (
            <p className="text-xs text-gray-300 italic">Expand to view or upload bank proposals.</p>
          )}
        </div>

    </div>
  )
}

// ── FINANCING TAB ──────────────────────────────────────────────────────────

function FinancingTab({ property, userRole, isAssigned }: {
  property: Property
  userRole: string
  isAssigned: boolean
}) {
  const [financing, setFinancing] = useState<FinancingRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [isCash, setIsCash] = useState(false)
  const [offers, setOffers] = useState<FinancingOffer[]>([])
  const [notes, setNotes] = useState('')
  const [activeOffer, setActiveOffer] = useState(0)

  const canEdit = isAssigned && userRole !== 'investor'

  useEffect(() => { loadFinancing() }, [])

  async function loadFinancing() {
    const { data } = await supabase.from('property_financing').select('*').eq('property_id', property.id).maybeSingle()
    if (data) {
      setFinancing(data)
      setIsCash(data.is_cash_purchase || false)
      setOffers(data.offers || [])
      setNotes(data.notes || '')
    }
    setLoading(false)
  }

  async function handleSave() {
    setSaving(true)
    const payload = {
      property_id: property.id,
      is_cash_purchase: isCash,
      offers: isCash ? [] : offers,
      notes: notes || null,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('property_financing').upsert(payload, { onConflict: 'property_id' })
    if (!error) {
      await logActivity({
        property_id: property.id,
        event_type: 'details_updated',
        description: isCash ? 'Financing updated: cash purchase — no mortgage' : `Financing updated: ${offers.length} mortgage offer(s)`,
        metadata: { is_cash_purchase: isCash, offer_count: offers.length },
      })
    }
    setSaving(false)
    setEditing(false)
    await loadFinancing()
  }

  function addOffer() {
    if (offers.length >= 4) return
    const updated = [...offers, newOffer()]
    setOffers(updated)
    setActiveOffer(updated.length - 1)
  }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-300 text-sm">Loading...</p></div>

  const hasData = financing !== null
  const isEmpty = !hasData || (!financing.is_cash_purchase && (!financing.offers || financing.offers.length === 0))

  return (
    <div className="flex flex-col gap-4">

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">Financing</p>
            <p className="text-xs text-gray-400">Editable by assigned legal team at any stage</p>
          </div>
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">Edit</button>
          )}
          {canEdit && editing && (
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="text-xs font-medium px-3 py-1.5 rounded-lg text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => { setEditing(false); loadFinancing() }} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500">Cancel</button>
            </div>
          )}
        </div>

        <div className="px-6 py-5">
          <div className="mb-5">
            <label className="text-xs text-gray-400 mb-2 block">Purchase Type</label>
            {editing ? (
              <div className="flex gap-3">
                {[
                  { value: false, label: 'Mortgage', desc: 'Financed with a bank loan' },
                  { value: true, label: 'Cash Purchase', desc: 'No financing required' },
                ].map(opt => (
                  <button key={String(opt.value)} type="button" onClick={() => setIsCash(opt.value)}
                    className="flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-colors text-left"
                    style={{
                      borderColor: isCash === opt.value ? '#0335ff' : '#E5E7EB',
                      backgroundColor: isCash === opt.value ? '#EEF2FF' : 'white',
                      color: isCash === opt.value ? '#0335ff' : '#6B7280',
                    }}>
                    <p className="font-semibold">{opt.label}</p>
                    <p className="text-xs opacity-70 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            ) : (
              <span className="inline-block text-sm font-medium px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: hasData ? '#EEF2FF' : '#F9FAFB', color: hasData ? '#0335ff' : '#9CA3AF' }}>
                {!hasData ? 'Not set yet' : financing.is_cash_purchase ? 'Cash Purchase' : 'Mortgage'}
              </span>
            )}
          </div>

          {hasData && financing.is_cash_purchase && !editing && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
              <p className="text-green-700 text-sm font-medium">Cash purchase — no financing required.</p>
              <p className="text-green-600 text-xs mt-1">No mortgage or bank offer information is applicable for this transaction.</p>
            </div>
          )}

          {isEmpty && !editing && userRole === 'investor' && (
            <div className="bg-gray-50 rounded-xl p-5 text-center">
              <p className="text-gray-400 text-sm">Financing details will appear here once your legal team has entered them.</p>
            </div>
          )}

          {isEmpty && !editing && canEdit && (
            <div className="bg-gray-50 rounded-xl p-5 text-center">
              <p className="text-gray-400 text-sm">No financing details entered yet.</p>
            </div>
          )}

          {editing && isCash && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
              <p className="text-green-700 text-sm">Cash purchase selected. No mortgage offer details required. Save to confirm.</p>
            </div>
          )}

          {(editing || notes) && (
            <div className="mt-4">
              <label className="text-xs text-gray-400 mb-1 block">General Notes</label>
              {editing ? (
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                  placeholder="e.g. Client has pre-approval from Bankinter, deadline 30 April..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white resize-none" />
              ) : (
                <p className="text-xs text-gray-500 italic">{notes}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mortgage offers — subtabs */}
      {!isCash && (editing || (hasData && !financing?.is_cash_purchase && offers.length > 0)) && (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Offer tab headers */}
          <div className="px-5 pt-4 border-b border-gray-100">
            <div className="flex items-center gap-1 overflow-x-auto pb-0">
              {offers.map((offer, i) => (
                <button key={offer.id} onClick={() => setActiveOffer(i)}
                  className="flex-shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap"
                  style={{
                    borderBottomColor: activeOffer === i ? '#0335ff' : 'transparent',
                    color: activeOffer === i ? '#0335ff' : '#6B7280',
                    backgroundColor: activeOffer === i ? '#F8FAFF' : 'transparent',
                  }}>
                  {offer.bank_name || `Offer ${i + 1}`}
                </button>
              ))}
              {editing && canEdit && offers.length < 4 && (
                <button onClick={addOffer}
                  className="flex-shrink-0 px-4 py-2 text-sm font-medium text-gray-400 hover:text-blue-500 whitespace-nowrap border-b-2 border-transparent">
                  + Add offer
                </button>
              )}
            </div>
          </div>

          {/* Active offer content */}
          {offers.length === 0 && editing && (
            <div className="p-8 text-center">
              <p className="text-gray-400 text-sm mb-3">No offers added yet.</p>
              <button onClick={addOffer} style={{ backgroundColor: '#0335ff' }} className="text-white text-xs font-medium px-4 py-2 rounded-lg">+ Add First Offer</button>
            </div>
          )}
          {offers.length === 0 && !editing && (
            <div className="p-8 text-center">
              <p className="text-gray-400 text-sm">No mortgage offers added yet.</p>
            </div>
          )}
          {offers.length > 0 && offers[activeOffer] && (
            <OfferCard
              offer={offers[activeOffer]}
              index={activeOffer}
              editing={editing}
              canEdit={canEdit}
              propertyId={property.id}
              purchasePriceDefault={property.purchase_price || 0}
              onUpdate={(updated) => setOffers(prev => prev.map((o, idx) => idx === activeOffer ? updated : o))}
              onRemove={() => {
                const next = offers.filter((_, idx) => idx !== activeOffer)
                setOffers(next)
                setActiveOffer(Math.max(0, activeOffer - 1))
              }}
            />
          )}
        </div>
      )}

      {hasData && (
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-xs text-gray-400">
            All financing figures are indicative and for reference only. Final mortgage conditions are subject to formal bank approval and notarial confirmation. LTV calculations are based on the lower of the purchase price and the appraised value, as assessed by an authorised appraisal firm. These figures do not constitute financial advice.
          </p>
        </div>
      )}

    </div>
  )
}

// ── CONTACTS TAB ───────────────────────────────────────────────────────────

const CONTACT_TYPES = [
  'Community Administrator', 'Personal Banker', 'Accountant',
  'Insurance Provider', 'Electricity Supplier', 'Water Supplier', 'Internet / Phone Supplier',
]

type Contact = {
  id: string
  contact_type: string
  name: string | null
  email: string | null
  phone: string | null
  is_custom: boolean
  status: string
  completed_at: string | null
}

function ContactsTab({ property, userRole, isAssigned, onSave }: {
  property: Property; userRole: string; isAssigned: boolean; onSave: () => void
}) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Record<string, {
    name: string; email: string; phone: string;
    status: string; completed_at: string
  }>>({})
  const [customContacts, setCustomContacts] = useState<{
    contact_type: string; name: string; email: string;
    phone: string; status: string; completed_at: string
  }[]>([])
  const canEdit = isAssigned && userRole !== 'investor' && userRole !== 'firm_admin' && userRole !== 'platform_admin'

  useEffect(() => { loadContacts() }, [])

  async function loadContacts() {
    const { data } = await supabase.from('property_contacts').select('*').eq('property_id', property.id).order('created_at', { ascending: true })
    setContacts(data || [])
    const formData: Record<string, { name: string; email: string; phone: string; status: string; completed_at: string }> = {}
    CONTACT_TYPES.forEach(type => {
      const existing = (data || []).find(c => c.contact_type === type && !c.is_custom)
      formData[type] = {
        name: existing?.name || '',
        email: existing?.email || '',
        phone: existing?.phone || '',
        status: existing?.status || 'not_started',
        completed_at: existing?.completed_at || '',
      }
    })
    setForm(formData)
    setCustomContacts((data || []).filter(c => c.is_custom).map(c => ({
      contact_type: c.contact_type,
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      status: c.status || 'not_started',
      completed_at: c.completed_at || '',
    })))
    setLoading(false)
  }

  async function handleSave() {
  setSaving(true)
  await supabase.from('property_contacts').delete().eq('property_id', property.id)
  const rows = [
    ...CONTACT_TYPES.map(type => ({
      property_id: property.id,
      contact_type: type,
      name: form[type]?.name || null,
      email: form[type]?.email || null,
      phone: form[type]?.phone || null,
      status: form[type]?.status || 'not_started',
      completed_at: form[type]?.completed_at || null,
      is_custom: false,
    })),
    ...customContacts.map(c => ({
      property_id: property.id,
      contact_type: c.contact_type,
      name: c.name || null,
      email: c.email || null,
      phone: c.phone || null,
      status: c.status || 'not_started',
      completed_at: c.completed_at || null,
      is_custom: true,
    })),
  ]
  await supabase.from('property_contacts').insert(rows)
  onSave()
  setSaving(false)
  setEditing(false)
  await loadContacts()
}

  function setField(type: string, field: string, value: string) {
    setForm(prev => ({ ...prev, [type]: { ...prev[type], [field]: value } }))
  }

  function statusLabel(status: string) {
    if (status === 'in_progress') return <span className="text-amber-500 font-medium text-sm">In progress</span>
    if (status === 'completed') return <span className="text-green-500 font-medium text-sm">Completed</span>
    if (status === 'na') return <span className="text-gray-300 text-sm">N/A</span>
    return <span className="text-gray-300 text-sm">Not started</span>
  }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-300 text-sm">Loading...</p></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">Contacts</p>
            <p className="text-xs text-gray-400">Key contacts for this property</p>
          </div>
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">Edit</button>
          )}
          {canEdit && editing && (
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="text-xs font-medium px-3 py-1.5 rounded-lg text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => { setEditing(false); loadContacts() }} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500">Cancel</button>
            </div>
          )}
        </div>

        {/* Standard contacts */}
        <div className="divide-y divide-gray-50">
          {CONTACT_TYPES.map(type => (
            <div key={type} className="px-6 py-4 grid grid-cols-6 gap-3 items-center">
              <span className="text-sm font-medium text-gray-600">{type}</span>
              {editing ? (
                <>
                  <input type="text" value={form[type]?.name || ''} onChange={e => setField(type, 'name', e.target.value)} placeholder="Name" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                  <input type="email" value={form[type]?.email || ''} onChange={e => setField(type, 'email', e.target.value)} placeholder="Email" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                  <input type="tel" value={form[type]?.phone || ''} onChange={e => setField(type, 'phone', e.target.value)} placeholder="Phone" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                  <select value={form[type]?.status || 'not_started'} onChange={e => setField(type, 'status', e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white">
                    <option value="not_started">Not started</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="na">N/A</option>
                  </select>
                  {form[type]?.status === 'completed' ? (
                    <input type="date" value={form[type]?.completed_at || ''} onChange={e => setField(type, 'completed_at', e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                  ) : <div />}
                </>
              ) : (
                <>
                  <span className="text-sm text-gray-500">{form[type]?.name || <span className="text-gray-300">—</span>}</span>
                  <span className="text-sm text-gray-500">{form[type]?.email || <span className="text-gray-300">—</span>}</span>
                  <span className="text-sm text-gray-500">{form[type]?.phone || <span className="text-gray-300">—</span>}</span>
                  {statusLabel(form[type]?.status || 'not_started')}
                  {form[type]?.status === 'completed' && form[type]?.completed_at ? (
                    <span className="text-xs text-gray-400">{new Date(form[type].completed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  ) : <div />}
                </>
              )}
            </div>
          ))}
        </div>

        {/* Custom contacts */}
        {(customContacts.length > 0 || editing) && (
          <div className="px-6 py-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-500">Other Contacts</p>
              {editing && (
                <button onClick={() => setCustomContacts(prev => [...prev, { contact_type: '', name: '', email: '', phone: '', status: 'not_started', completed_at: '' }])} className="text-xs font-medium px-3 py-1 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">+ Add</button>
              )}
            </div>
            <div className="flex flex-col gap-3">
              {customContacts.map((c, i) => (
                <div key={i} className="grid grid-cols-6 gap-3 items-center">
                  {editing ? (
                    <>
                      <input type="text" value={c.contact_type} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], contact_type: e.target.value }; setCustomContacts(u) }} placeholder="Type / Label" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                      <input type="text" value={c.name} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], name: e.target.value }; setCustomContacts(u) }} placeholder="Name" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                      <input type="email" value={c.email} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], email: e.target.value }; setCustomContacts(u) }} placeholder="Email" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                      <input type="tel" value={c.phone} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], phone: e.target.value }; setCustomContacts(u) }} placeholder="Phone" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                      <select value={c.status || 'not_started'} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], status: e.target.value }; setCustomContacts(u) }} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white">
                        <option value="not_started">Not started</option>
                        <option value="in_progress">In progress</option>
                        <option value="completed">Completed</option>
                        <option value="na">N/A</option>
                      </select>
                      <div className="flex gap-2 items-center">
                        {c.status === 'completed' ? (
                          <input type="date" value={c.completed_at || ''} onChange={e => { const u = [...customContacts]; u[i] = { ...u[i], completed_at: e.target.value }; setCustomContacts(u) }} className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white" />
                        ) : <div className="flex-1" />}
                        <button onClick={() => setCustomContacts(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600 text-xs flex-shrink-0">Remove</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-medium text-gray-600">{c.contact_type || '—'}</span>
                      <span className="text-sm text-gray-500">{c.name || <span className="text-gray-300">—</span>}</span>
                      <span className="text-sm text-gray-500">{c.email || <span className="text-gray-300">—</span>}</span>
                      <span className="text-sm text-gray-500">{c.phone || <span className="text-gray-300">—</span>}</span>
                      {statusLabel(c.status || 'not_started')}
                      {c.status === 'completed' && c.completed_at ? (
                        <span className="text-xs text-gray-400">{new Date(c.completed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      ) : <div />}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function BackLink() {
  const [href, setHref] = useState('/dashboard')
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('role').eq('id', user.id).single()
        .then(({ data }) => { if (data?.role === 'lawyer' || data?.role === 'firm_admin') setHref('/lawyer') })
    })
  }, [])
  return <Link href={href} style={{ color: '#0335ff' }} className="text-sm">{'<- Back'}</Link>
}

const TABS_BASE = [
  { id: 'overview', label: 'Overview' }, { id: 'documents', label: 'Documents' },
  { id: 'contacts', label: 'Contacts' }, { id: 'activity', label: 'Activity' },
]
const TABS_SALE = [
  { id: 'overview', label: 'Overview' }, { id: 'documents', label: 'Documents' },
  { id: 'details', label: 'Details' }, { id: 'contacts', label: 'Contacts' },
  { id: 'activity', label: 'Activity' },
]
const TABS_PURCHASE = [
  { id: 'overview', label: 'Overview' }, { id: 'kyc', label: 'Transaction KYC' },
  { id: 'documents', label: 'Documents' }, { id: 'details', label: 'Details' },
  { id: 'financing', label: 'Financing' }, { id: 'contacts', label: 'Contacts' },
  { id: 'activity', label: 'Activity' },
]

function ActivityTab({ propertyId }: { propertyId: string }) {
  const [events, setEvents] = useState<{ id: string; event_type: string; description: string; actor_role: string; created_at: string; profiles: { full_name: string } | null }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadActivity() }, [])

  async function loadActivity() {
    const { data } = await supabase.from('property_activity').select('*, profiles:actor_id(full_name)').eq('property_id', propertyId).order('created_at', { ascending: false })
    setEvents(data || [])
    setLoading(false)
  }

  const EVENT_ICON: Record<string, string> = { stage_change: '→', track_change: '⟳', document_upload: '↑', document_delete: '×', lawyer_assigned: '+', lawyer_removed: '−', kyc_status_change: '✓', property_created: '★', cover_updated: '⊙' }
  const EVENT_COLOR: Record<string, string> = { stage_change: '#0335ff', track_change: '#8B5CF6', document_upload: '#10B981', document_delete: '#EF4444', lawyer_assigned: '#10B981', lawyer_removed: '#F59E0B', kyc_status_change: '#3B82F6', property_created: '#0335ff', cover_updated: '#6B7280' }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-300 text-sm">Loading activity...</p></div>

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-50">
        <p className="text-sm font-semibold text-gray-700">Activity Log</p>
        <p className="text-xs text-gray-400">All events related to this property</p>
      </div>
      {events.length === 0 ? (
        <div className="p-8 text-center"><p className="text-sm text-gray-300">No activity yet</p></div>
      ) : (
        <div className="divide-y divide-gray-50">
          {events.map(event => {
            const color = EVENT_COLOR[event.event_type] || '#6B7280'
            const icon = EVENT_ICON[event.event_type] || '·'
            return (
              <div key={event.id} className="px-6 py-4 flex items-start gap-4">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5" style={{ backgroundColor: `${color}15`, color }}>{icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{event.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">{(event.profiles as any)?.full_name || 'System'}</span>
                    <span className="text-gray-200">·</span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}10`, color }}>{event.event_type.replace(/_/g, ' ')}</span>
                    <span className="text-gray-200">·</span>
                    <span className="text-xs text-gray-300">{new Date(event.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── KYC TYPES & COMPONENTS (unchanged) ────────────────────────────────────

type KycTransaction = {
  id: string; investor_id: string; status: string; transaction_role: string | null; purpose: string | null
  intermediary_name: string | null; intermediary_company: string | null; intermediary_relationship: string | null; intermediary_auth_ref: string | null
  ubo_entries: { name: string; pct: number; fiscal_residency: string }[]
  company_pep_entries: { name: string; relationship: string; position: string }[]
  pct_savings: number; pct_salary: number; pct_mortgage: number; pct_property_sale: number; pct_asset_sale: number
  pct_inheritance_gift: number; pct_gambling: number; pct_family_loan: number; pct_workers_comp: number; pct_insurance: number; pct_other: number
  other_description: string | null; bank_name: string | null; bank_country: string | null; is_own_account: boolean
  account_holder_relationship: string | null; company_name: string | null; company_cif: string | null; company_country: string | null
  company_address: string | null; company_legal_rep: string | null; ubo_name: string | null; ubo_pct: number | null
  ubo_fiscal_residency: string | null; company_has_pep: boolean; declares_ultimate_beneficiary: boolean; acknowledges_aml_policies: boolean
  risk_level: string | null; risk_notes: string | null; risk_set_at: string | null; rejection_reason: string | null; submitted_at: string | null; approved_at: string | null
}

type KycTxHistory = {
  id: string; old_status: string | null; new_status: string; notes: string | null; changed_by: string; created_at: string
  profiles: { full_name: string } | null
}

const FUNDING_FIELDS = [
  { key: 'pct_savings', label: 'Savings' }, { key: 'pct_salary', label: 'Salary / Regular Income' },
  { key: 'pct_mortgage', label: 'Mortgage' }, { key: 'pct_property_sale', label: 'Property Sale' },
  { key: 'pct_asset_sale', label: 'Asset Sale' }, { key: 'pct_inheritance_gift', label: 'Inheritance / Gift' },
  { key: 'pct_gambling', label: 'Gambling Winnings' }, { key: 'pct_family_loan', label: 'Family Loan' },
  { key: 'pct_workers_comp', label: "Worker's Compensation" }, { key: 'pct_insurance', label: 'Insurance Payout' },
  { key: 'pct_other', label: 'Other' },
]

function TransactionDocUpload({ propertyId, readOnly = false }: { propertyId: string; readOnly?: boolean }) {
  const [docs, setDocs] = useState<Doc[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [description, setDescription] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadDocs() }, [])

  async function loadDocs() {
    const { data } = await supabase.from('documents').select('*, profiles:uploaded_by(full_name)').eq('property_id', propertyId).eq('stage', 'Transaction KYC').order('created_at', { ascending: false })
    setDocs(data || [])
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true); setUploadError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const path = `${propertyId}/${Date.now()}-${file.name}`
    const { error: storageError } = await supabase.storage.from('property-documents').upload(path, file)
    if (storageError) { setUploadError(storageError.message); setUploading(false); return }
    const { error: insertError } = await supabase.from('documents').insert({ property_id: propertyId, uploaded_by: user.id, upload_type: 'investor_upload', stage: 'Transaction KYC', name: file.name, description: description || null, file_path: path, file_size: file.size, mime_type: file.type })
    if (insertError) { setUploadError(insertError.message); setUploading(false); return }
    setDescription('')
    if (fileRef.current) fileRef.current.value = ''
    setUploading(false); await loadDocs()
  }

  async function handleDownload(doc: Doc) {
    const { data } = await supabase.storage.from('property-documents').createSignedUrl(doc.file_path, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  return (
    <div className="flex flex-col gap-3">
      {!readOnly && (
        <div className="flex flex-col gap-2">
          <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (e.g. Bank statement Jan 2026)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white" />
          <input ref={fileRef} type="file" onChange={handleUpload} disabled={uploading} className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-600 cursor-pointer" />
          {uploadError && <p className="text-red-500 text-xs">{uploadError}</p>}
          {uploading && <p className="text-gray-400 text-xs">Uploading...</p>}
        </div>
      )}
      {docs.length === 0 ? <p className="text-xs text-gray-300 italic">No supporting documents uploaded yet.</p> : (
        <div className="flex flex-col gap-2">
          {docs.map(doc => (
            <div key={doc.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EEF2FF' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0335ff" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{doc.description || doc.name}</p>
                  <p className="text-xs text-gray-400">{(doc.profiles as any)?.full_name || 'Investor'} · {new Date(doc.created_at).toLocaleDateString('en-GB')}</p>
                </div>
              </div>
              <button onClick={() => handleDownload(doc)} className="flex-shrink-0 ml-4 text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">Download</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TransactionKYCTab({ property, userRole, onStatusChange }: {
  property: Property; userRole: string; onStatusChange: (status: string) => void
}) {
  const [kyc, setKyc] = useState<KycTransaction | null>(null)
  const [history, setHistory] = useState<KycTxHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [myId, setMyId] = useState('')
  const [isAssigned, setIsAssigned] = useState(false)
  const [form, setForm] = useState({
    transaction_role: '', purpose: '', intermediary_name: '', intermediary_company: '',
    intermediary_relationship: '', intermediary_auth_ref: '',
    ubo_entries: [] as { name: string; pct: number; fiscal_residency: string }[],
    company_pep_entries: [] as { name: string; relationship: string; position: string }[],
    pct_savings: 0, pct_salary: 0, pct_mortgage: 0, pct_property_sale: 0, pct_asset_sale: 0,
    pct_inheritance_gift: 0, pct_gambling: 0, pct_family_loan: 0, pct_workers_comp: 0, pct_insurance: 0, pct_other: 0,
    other_description: '', bank_name: '', bank_country: '', is_own_account: true, account_holder_relationship: '',
    company_name: '', company_cif: '', company_country: '', company_address: '', company_legal_rep: '',
    ubo_name: '', ubo_pct: 0, ubo_fiscal_residency: '', company_has_pep: false,
    declares_ultimate_beneficiary: false, acknowledges_aml_policies: false,
  })
  const [riskLevel, setRiskLevel] = useState('')
  const [riskNotes, setRiskNotes] = useState('')
  const [confirmAction, setConfirmAction] = useState<'approve' | 'reject' | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)

  const isInvestor = userRole === 'investor'
  const isApproved = kyc?.status === 'approved'
  const totalPct = FUNDING_FIELDS.reduce((sum, f) => sum + (Number((form as any)[f.key]) || 0), 0)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setMyId(user.id)
    const { data: assignedData } = await supabase.rpc('is_assigned_to_property', { p_property_id: property.id })
    setIsAssigned(!!assignedData || ['firm_admin', 'platform_admin'].includes(userRole))
    const { data: kycData } = await supabase.from('kyc_transaction').select('*').eq('property_id', property.id).maybeSingle()
    if (kycData) {
      setKyc(kycData)
      setForm({
        transaction_role: kycData.transaction_role || '', purpose: kycData.purpose || '',
        ubo_entries: kycData.ubo_entries || [], company_pep_entries: kycData.company_pep_entries || [],
        intermediary_name: kycData.intermediary_name || '', intermediary_company: kycData.intermediary_company || '',
        intermediary_relationship: kycData.intermediary_relationship || '', intermediary_auth_ref: kycData.intermediary_auth_ref || '',
        pct_savings: kycData.pct_savings || 0, pct_salary: kycData.pct_salary || 0, pct_mortgage: kycData.pct_mortgage || 0,
        pct_property_sale: kycData.pct_property_sale || 0, pct_asset_sale: kycData.pct_asset_sale || 0,
        pct_inheritance_gift: kycData.pct_inheritance_gift || 0, pct_gambling: kycData.pct_gambling || 0,
        pct_family_loan: kycData.pct_family_loan || 0, pct_workers_comp: kycData.pct_workers_comp || 0,
        pct_insurance: kycData.pct_insurance || 0, pct_other: kycData.pct_other || 0,
        other_description: kycData.other_description || '', bank_name: kycData.bank_name || '', bank_country: kycData.bank_country || '',
        is_own_account: kycData.is_own_account ?? true, account_holder_relationship: kycData.account_holder_relationship || '',
        company_name: kycData.company_name || '', company_cif: kycData.company_cif || '', company_country: kycData.company_country || '',
        company_address: kycData.company_address || '', company_legal_rep: kycData.company_legal_rep || '',
        ubo_name: kycData.ubo_name || '', ubo_pct: kycData.ubo_pct || 0, ubo_fiscal_residency: kycData.ubo_fiscal_residency || '',
        company_has_pep: kycData.company_has_pep || false, declares_ultimate_beneficiary: kycData.declares_ultimate_beneficiary || false,
        acknowledges_aml_policies: kycData.acknowledges_aml_policies || false,
      })
      if (kycData.risk_level) setRiskLevel(kycData.risk_level)
      if (kycData.risk_notes) setRiskNotes(kycData.risk_notes)
    }
    const { data: historyData } = await supabase.from('kyc_transaction_history').select('*, profiles:changed_by(full_name)').eq('property_id', property.id).order('created_at', { ascending: false })
    setHistory(historyData || [])
    setLoading(false)
  }

  function set(field: string, value: any) { setError(''); setForm(prev => ({ ...prev, [field]: value })) }

  async function handleSave(submit = false) {
    if (submit) {
      if (!form.transaction_role) { setError('Please select a transaction role'); return }
      if (!form.purpose) { setError('Please select a purpose'); return }
      if (totalPct !== 100) { setError(`Funding sources must total 100% (currently ${totalPct}%)`); return }
      if (!form.bank_name) { setError('Please enter bank name'); return }
      if (!form.declares_ultimate_beneficiary) { setError('Please confirm the declaration'); return }
      if (!form.acknowledges_aml_policies) { setError('Please acknowledge AML policies'); return }
    }
    if (submit && form.transaction_role === 'company') {
      const uboTotal = (form.ubo_entries || []).reduce((sum, u) => sum + (u.pct || 0), 0)
      if (uboTotal > 100) { setError(`UBO total ownership is ${uboTotal}% — must not exceed 100%`); return }
    }
    setSaving(true)
    const now = new Date().toISOString()
    const { data: { user } } = await supabase.auth.getUser()
    const payload = { property_id: property.id, investor_id: user!.id, ...form, status: submit ? 'submitted' : 'in_progress', ...(submit ? { submitted_at: now } : {}), updated_at: now }
    const { error: upsertError } = await supabase.from('kyc_transaction').upsert(payload, { onConflict: 'property_id' })
    if (upsertError) { setError(upsertError.message); setSaving(false); return }
    if (submit) {
      await supabase.from('kyc_transaction_history').insert({
        property_id: property.id,
        investor_id: user!.id,
        changed_by: user!.id,
        old_status: kyc?.status || 'pending',
        new_status: 'submitted',
        notes: 'Investor submitted transaction KYC'
      })
      await supabase.from('property_notifications').insert({
        property_id: property.id,
        for_role: 'lawyer',
        event_type: 'kyc_status_change',
        message: 'Transaction KYC submitted by investor — pending your review.',
      })
      const { data: assignedLawyers } = await supabase
        .from('property_lawyers')
        .select('lawyer_id')
        .eq('property_id', property.id)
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
              subject: `[Utrust] Transaction KYC submitted — ${property.address}`,
              propertyAddress: property.address,
              message: 'The investor has submitted their Transaction KYC for your review.',
              propertyId: property.id,
            }),
          })
        }
      }
    }
    setSaving(false); await loadData(); onStatusChange(submit ? 'submitted' : kyc?.status || 'pending')
  }
async function handleApprove() {
  if (!riskLevel) { setActionError('Please set a risk level before approving'); return }
  setActionLoading(true)
  const now = new Date().toISOString()
  await supabase.from('kyc_transaction').update({ status: 'approved', approved_at: now, approved_by: myId, risk_level: riskLevel, risk_notes: riskNotes || null, risk_set_at: now, risk_set_by: myId }).eq('property_id', property.id)
  await supabase.from('kyc_transaction_history').insert({ property_id: property.id, investor_id: kyc!.investor_id, changed_by: myId, old_status: kyc!.status, new_status: 'approved', notes: `Risk: ${riskLevel}. ${riskNotes || ''}`.trim() })
  await supabase.from('property_notifications').insert({
    property_id: property.id,
    for_role: 'investor',
    event_type: 'kyc_status_change',
    message: 'Your Transaction KYC has been approved.',
  })
  const { data: investorRecipient } = await supabase
  .from('profiles')
  .select('email')
  .eq('id', kyc!.investor_id)
  .single()

if (investorRecipient?.email) {
  await fetch('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: investorRecipient.email,
      subject: `[Utrust] Update on ${property.address}`,
      propertyAddress: property.address,
      message: 'Your Transaction KYC has been approved.',
      propertyId: property.id,
    }),
  })
}
  setActionLoading(false)
  setConfirmAction(null)
  await loadData()
  onStatusChange('approved')
}

async function handleReject() {
  if (!rejectionReason.trim()) { setActionError('Rejection reason is required'); return }
  setActionLoading(true)
  await supabase.from('kyc_transaction').update({ status: 'rejected', rejection_reason: rejectionReason }).eq('property_id', property.id)
  await supabase.from('kyc_transaction_history').insert({ property_id: property.id, investor_id: kyc!.investor_id, changed_by: myId, old_status: kyc!.status, new_status: 'rejected', notes: rejectionReason })
  await supabase.from('property_notifications').insert({
    property_id: property.id,
    for_role: 'investor',
    event_type: 'kyc_status_change',
    message: 'Your Transaction KYC has been rejected. Please review and resubmit.',
  })
  const { data: investorRecipient } = await supabase
  .from('profiles')
  .select('email')
  .eq('id', kyc!.investor_id)
  .single()

if (investorRecipient?.email) {
  await fetch('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: investorRecipient.email,
      subject: `[Utrust] Update on ${property.address}`,
      propertyAddress: property.address,
      message: 'Your Transaction KYC has been rejected. Please review and resubmit.',
      propertyId: property.id,
    }),
  })
}
  setActionLoading(false)
  setConfirmAction(null)
  setRejectionReason('')
  await loadData()
  onStatusChange('rejected')
}

  if (loading) return <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center"><p className="text-gray-300 text-sm">Loading...</p></div>

  const isLocked = isApproved || !isInvestor || kyc?.status === 'submitted'
  const canDecide = isAssigned && !isInvestor && !isApproved && kyc?.status !== 'rejected'

  return (
    <div className="flex flex-col gap-4">
      {kyc?.status === 'approved' && <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" /><p className="text-green-700 text-sm font-medium">Transaction KYC approved — {kyc.approved_at ? new Date(kyc.approved_at).toLocaleDateString('en-GB') : ''}</p></div>}
      {kyc?.status === 'rejected' && <div className="bg-red-50 border border-red-200 rounded-2xl p-4"><p className="text-red-700 text-sm font-medium mb-1">Transaction KYC rejected</p><p className="text-red-500 text-xs">{kyc.rejection_reason}</p></div>}
      {kyc?.status === 'submitted' && isInvestor && <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4"><p className="text-blue-700 text-sm font-medium">Submitted — under review by your legal team</p></div>}
      {(!kyc || kyc.status === 'pending' || kyc.status === 'in_progress') && isInvestor && <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4"><p className="text-amber-700 text-sm font-medium">Please complete your transaction KYC to proceed</p></div>}
      {(!kyc || kyc.status === 'pending' || kyc.status === 'in_progress') && !isInvestor && <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4"><p className="text-gray-500 text-sm">Waiting for investor to complete transaction KYC</p></div>}

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-700 font-semibold mb-4">Transaction Details</h3>
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-gray-400 mb-2 block">Transaction Role</label>
            <div className="flex gap-3">
              {(['personal', 'company', 'intermediary'] as const).map(role => (
                <button key={role} type="button" disabled={isLocked} onClick={() => set('transaction_role', role)}
                  className="flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-colors"
                  style={{ borderColor: form.transaction_role === role ? '#0335ff' : '#E5E7EB', backgroundColor: form.transaction_role === role ? '#EEF2FF' : 'white', color: form.transaction_role === role ? '#0335ff' : '#6B7280' }}>
                  {role}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-2 block">Purchase Purpose</label>
            <div className="flex gap-3">
              {[{ value: 'investment', label: 'Investment' }, { value: 'primary_residence', label: 'Primary Residence' }, { value: 'secondary_home', label: 'Secondary Home' }].map(opt => (
                <button key={opt.value} type="button" disabled={isLocked} onClick={() => set('purpose', opt.value)}
                  className="flex-1 py-2 rounded-lg border text-sm font-medium transition-colors"
                  style={{ borderColor: form.purpose === opt.value ? '#0335ff' : '#E5E7EB', backgroundColor: form.purpose === opt.value ? '#EEF2FF' : 'white', color: form.purpose === opt.value ? '#0335ff' : '#6B7280' }}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-700 font-semibold">Source of Funds</h3>
          <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ backgroundColor: totalPct === 100 ? '#D1FAE5' : totalPct > 100 ? '#FEE2E2' : '#FEF3C7', color: totalPct === 100 ? '#065F46' : totalPct > 100 ? '#991B1B' : '#92400E' }}>{totalPct}% / 100%</span>
        </div>
        <div className="flex flex-col gap-3">
          {FUNDING_FIELDS.map(field => (
            <div key={field.key} className="flex items-center gap-4">
              <span className="text-sm text-gray-600 w-48 flex-shrink-0">{field.label}</span>
              <input type="number" min="0" max="100" disabled={isLocked} value={(form as any)[field.key] || ''} onChange={e => set(field.key, parseInt(e.target.value) || 0)} className="w-20 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50 text-center" />
              <span className="text-sm text-gray-400">%</span>
              {field.key === 'pct_other' && (form as any)[field.key] > 0 && <input type="text" disabled={isLocked} value={form.other_description} onChange={e => set('other_description', e.target.value)} placeholder="Please describe..." className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-700 font-semibold mb-4">Bank Details</h3>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-400 mb-1 block">Bank Name</label><input type="text" disabled={isLocked} value={form.bank_name} onChange={e => set('bank_name', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
            <div><label className="text-xs text-gray-400 mb-1 block">Bank Country</label><input type="text" disabled={isLocked} value={form.bank_country} onChange={e => set('bank_country', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-2 block">Is this your own account?</label>
            <div className="flex gap-3">
              {[{ value: true, label: 'Yes' }, { value: false, label: 'No' }].map(opt => (
                <button key={String(opt.value)} type="button" disabled={isLocked} onClick={() => set('is_own_account', opt.value)}
                  className="px-6 py-2 rounded-lg border text-sm font-medium transition-colors"
                  style={{ borderColor: form.is_own_account === opt.value ? '#0335ff' : '#E5E7EB', backgroundColor: form.is_own_account === opt.value ? '#EEF2FF' : 'white', color: form.is_own_account === opt.value ? '#0335ff' : '#6B7280' }}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {!form.is_own_account && <div><label className="text-xs text-gray-400 mb-1 block">Account Holder Relationship</label><input type="text" disabled={isLocked} value={form.account_holder_relationship} onChange={e => set('account_holder_relationship', e.target.value)} placeholder="e.g. Spouse, Parent, Business partner" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>}
        </div>
      </div>

      {form.transaction_role === 'intermediary' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Intermediary Details</h3>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 mb-1 block">Intermediary Name</label><input type="text" disabled={isLocked} value={form.intermediary_name} onChange={e => set('intermediary_name', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">Company</label><input type="text" disabled={isLocked} value={form.intermediary_company} onChange={e => set('intermediary_company', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">Relationship to Buyer</label><input type="text" disabled={isLocked} value={form.intermediary_relationship} onChange={e => set('intermediary_relationship', e.target.value)} placeholder="e.g. Legal representative, Agent" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">Authorization Document Ref</label><input type="text" disabled={isLocked} value={form.intermediary_auth_ref} onChange={e => set('intermediary_auth_ref', e.target.value)} placeholder="e.g. Power of Attorney ref." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
            </div>
          </div>
        </div>
      )}

      {form.transaction_role === 'company' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Corporate Annex</h3>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 mb-1 block">Company Name</label><input type="text" disabled={isLocked} value={form.company_name} onChange={e => set('company_name', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">CIF / Tax ID</label><input type="text" disabled={isLocked} value={form.company_cif} onChange={e => set('company_cif', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">Country</label><input type="text" disabled={isLocked} value={form.company_country} onChange={e => set('company_country', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
              <div><label className="text-xs text-gray-400 mb-1 block">Legal Representative</label><input type="text" disabled={isLocked} value={form.company_legal_rep} onChange={e => set('company_legal_rep', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
            </div>
            <div><label className="text-xs text-gray-400 mb-1 block">Address</label><input type="text" disabled={isLocked} value={form.company_address} onChange={e => set('company_address', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
            <div className="pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-500">Ultimate Beneficial Owners (UBO)</p>
                {!isLocked && <button type="button" onClick={() => set('ubo_entries', [...(form.ubo_entries || []), { name: '', pct: 0, fiscal_residency: '' }])} className="text-xs font-medium px-3 py-1 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">+ Add UBO</button>}
                {(() => { const t = (form.ubo_entries || []).reduce((s, u) => s + (u.pct || 0), 0); return t > 100 ? <p className="text-red-500 text-xs">Total UBO ownership is {t}% — must not exceed 100%</p> : t > 0 ? <p className="text-gray-400 text-xs">Total: {t}%</p> : null })()}
              </div>
              {(form.ubo_entries || []).length === 0 ? <p className="text-xs text-gray-300 italic">No UBO entries yet. Click Add UBO.</p> : (
                <div className="flex flex-col gap-3">
                  {(form.ubo_entries || []).map((ubo, i) => (
                    <div key={i} className="border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2"><p className="text-xs font-medium text-gray-500">UBO {i + 1}</p>{!isLocked && <button type="button" onClick={() => set('ubo_entries', form.ubo_entries.filter((_, idx) => idx !== i))} className="text-xs text-red-400 hover:text-red-600">Remove</button>}</div>
                      <div className="grid grid-cols-3 gap-3">
                        <div><label className="text-xs text-gray-400 mb-1 block">Name</label><input type="text" disabled={isLocked} value={ubo.name} onChange={e => { const u = [...form.ubo_entries]; u[i] = { ...u[i], name: e.target.value }; set('ubo_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                        <div><label className="text-xs text-gray-400 mb-1 block">Ownership %</label><input type="number" disabled={isLocked} value={ubo.pct || ''} onChange={e => { const u = [...form.ubo_entries]; u[i] = { ...u[i], pct: parseFloat(e.target.value) || 0 }; set('ubo_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                        <div><label className="text-xs text-gray-400 mb-1 block">Fiscal Residency</label><input type="text" disabled={isLocked} value={ubo.fiscal_residency} onChange={e => { const u = [...form.ubo_entries]; u[i] = { ...u[i], fiscal_residency: e.target.value }; set('ubo_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div><p className="text-xs font-semibold text-gray-500">PEP Exposure</p><p className="text-xs text-gray-400">Does the company have any politically exposed persons?</p></div>
                <div className="flex gap-2">
                  {[{ value: false, label: 'No' }, { value: true, label: 'Yes' }].map(opt => (
                    <button key={String(opt.value)} type="button" disabled={isLocked} onClick={() => set('company_has_pep', opt.value)}
                      className="px-4 py-1.5 rounded-lg border text-sm font-medium transition-colors"
                      style={{ borderColor: form.company_has_pep === opt.value ? '#0335ff' : '#E5E7EB', backgroundColor: form.company_has_pep === opt.value ? '#EEF2FF' : 'white', color: form.company_has_pep === opt.value ? '#0335ff' : '#6B7280' }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {form.company_has_pep && (
                <div className="flex flex-col gap-3">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3"><p className="text-amber-700 text-xs font-medium">PEP declared — enhanced due diligence required.</p></div>
                  {!isLocked && <button type="button" onClick={() => set('company_pep_entries', [...(form.company_pep_entries || []), { name: '', relationship: '', position: '' }])} className="text-xs font-medium px-3 py-1 rounded-lg border border-amber-200 text-amber-600 self-start hover:bg-amber-50">+ Add PEP Entry</button>}
                  {(form.company_pep_entries || []).map((pep, i) => (
                    <div key={i} className="border border-amber-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2"><p className="text-xs font-medium text-gray-500">PEP Entry {i + 1}</p>{!isLocked && <button type="button" onClick={() => set('company_pep_entries', form.company_pep_entries.filter((_, idx) => idx !== i))} className="text-xs text-red-400 hover:text-red-600">Remove</button>}</div>
                      <div className="grid grid-cols-3 gap-3">
                        <div><label className="text-xs text-gray-400 mb-1 block">Name</label><input type="text" disabled={isLocked} value={pep.name} onChange={e => { const u = [...form.company_pep_entries]; u[i] = { ...u[i], name: e.target.value }; set('company_pep_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                        <div><label className="text-xs text-gray-400 mb-1 block">Relationship</label><input type="text" disabled={isLocked} value={pep.relationship} onChange={e => { const u = [...form.company_pep_entries]; u[i] = { ...u[i], relationship: e.target.value }; set('company_pep_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                        <div><label className="text-xs text-gray-400 mb-1 block">Position</label><input type="text" disabled={isLocked} value={pep.position} onChange={e => { const u = [...form.company_pep_entries]; u[i] = { ...u[i], position: e.target.value }; set('company_pep_entries', u) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white disabled:bg-gray-50" /></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isInvestor && !isApproved && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Declaration</h3>
          <div className="flex flex-col gap-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" disabled={isLocked} checked={form.declares_ultimate_beneficiary} onChange={e => set('declares_ultimate_beneficiary', e.target.checked)} className="mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-600">I declare that I am the ultimate beneficial owner of the funds used in this transaction, or have disclosed all relevant beneficial ownership information above.</span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" disabled={isLocked} checked={form.acknowledges_aml_policies} onChange={e => set('acknowledges_aml_policies', e.target.checked)} className="mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-600">I acknowledge that UTRUST S.L. operates under Spanish Law 10/2010 on the prevention of money laundering and terrorist financing, and I confirm all information provided is accurate and complete.</span>
            </label>
          </div>
        </div>
      )}

      {isInvestor && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-1">Supporting Documents</h3>
          <p className="text-xs text-gray-400 mb-4">Upload evidence for your declared funding sources (bank statements, payslips, etc.)</p>
          <TransactionDocUpload propertyId={property.id} readOnly={isApproved || kyc?.status === 'submitted'} />
        </div>
      )}
      {!isInvestor && kyc && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-1">Supporting Documents</h3>
          <TransactionDocUpload propertyId={property.id} readOnly />
        </div>
      )}

      {isInvestor && !isApproved && kyc?.status !== 'submitted' && (
        <div className="flex flex-col gap-2">
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => handleSave(false)} disabled={saving} className="flex-1 text-gray-600 text-sm font-medium py-3 rounded-lg border border-gray-200 disabled:opacity-50">{saving ? 'Saving...' : 'Save Draft'}</button>
            <button onClick={() => setShowSubmitConfirm(true)} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="flex-1 text-white text-sm font-medium py-3 rounded-lg disabled:opacity-50">Submit</button>
          </div>
        </div>
      )}

      {!isInvestor && kyc && (kyc.status === 'submitted' || kyc.status === 'approved' || kyc.status === 'rejected') && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Risk Assessment</h3>
          {isApproved ? (
            <div className="flex flex-col gap-2">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between py-1.5 border-b border-gray-100"><span className="text-xs text-gray-400">Risk Level</span><span className="text-sm font-medium text-gray-800">{(kyc.risk_level || '—').toUpperCase()}</span></div>
                <div className="flex items-center justify-between py-1.5"><span className="text-xs text-gray-400">Notes</span><span className="text-sm text-gray-800">{kyc.risk_notes || '—'}</span></div>
              </div>
              <p className="text-xs text-gray-300">Risk assessment locked after approval.</p>
            </div>
          ) : canDecide ? (
            <div className="flex flex-col gap-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4"><p className="text-blue-600 text-xs">Risk level and notes are write-once and will be locked permanently upon approval.</p></div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Risk Level</label>
                <div className="flex gap-3">
                  {(['low', 'medium', 'high'] as const).map(level => {
                    const colors = { low: { bg: '#D1FAE5', text: '#065F46', border: '#10B981' }, medium: { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' }, high: { bg: '#FEE2E2', text: '#991B1B', border: '#EF4444' } }
                    const c = colors[level]
                    return (
                      <button key={level} type="button" onClick={() => setRiskLevel(level)}
                        className="px-6 py-2 rounded-lg border text-sm font-medium capitalize transition-colors"
                        style={{ borderColor: riskLevel === level ? c.border : '#E5E7EB', backgroundColor: riskLevel === level ? c.bg : 'white', color: riskLevel === level ? c.text : '#6B7280' }}>
                        {level}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Risk Notes (optional)</label>
                <textarea value={riskNotes} onChange={e => setRiskNotes(e.target.value)} placeholder="Add compliance notes, observations or flags..." rows={3} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-300 bg-white resize-none" />
              </div>
            </div>
          ) : null}
          {canDecide && kyc.status === 'submitted' && (
            <div className="mt-4 flex flex-col gap-2">
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-2"><p className="text-amber-700 text-xs">Approval is irreversible. Rejection can be reversed if the investor resubmits.</p></div>
              {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
              <div className="flex gap-3">
                <button onClick={() => { if (!riskLevel) { setActionError('Set a risk level before approving'); return } setActionError(''); setConfirmAction('approve') }} style={{ backgroundColor: '#10B981' }} className="flex-1 text-white text-sm font-medium py-3 rounded-lg">Approve</button>
                <button onClick={() => { setActionError(''); setConfirmAction('reject') }} style={{ backgroundColor: '#EF4444' }} className="flex-1 text-white text-sm font-medium py-3 rounded-lg">Reject</button>
              </div>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-700 font-semibold mb-4">Audit Trail</h3>
          <div className="flex flex-col gap-2">
            {history.map(h => (
              <div key={h.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="w-2 h-2 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-700"><span className="font-medium">{(h.profiles as any)?.full_name || 'System'}</span>{' '}changed status{' '}<span className="text-gray-400">{h.old_status || 'new'}</span>{' → '}<span className="font-medium">{h.new_status}</span></p>
                  {h.notes && <p className="text-xs text-gray-400 mt-0.5">"{h.notes}"</p>}
                  <p className="text-xs text-gray-300 mt-0.5">{new Date(h.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Submit Transaction KYC?</h3>
            <p className="text-gray-400 text-sm mb-4">Please confirm all information is accurate and complete before submitting. Your legal team will review your submission.</p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4"><p className="text-amber-700 text-xs">Once submitted, your form will be locked for review. You can only edit it again if your legal team requests changes.</p></div>
            <div className="flex gap-3">
              <button onClick={async () => { setShowSubmitConfirm(false); await handleSave(true) }} disabled={saving} style={{ backgroundColor: '#0335ff' }} className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">{saving ? 'Submitting...' : 'Confirm Submission'}</button>
              <button onClick={() => setShowSubmitConfirm(false)} className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {confirmAction === 'approve' && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Approve Transaction KYC?</h3>
            <p className="text-gray-400 text-sm mb-3">You are about to approve the transaction KYC for this property.</p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4"><p className="text-amber-700 text-xs">This action is <strong>irreversible</strong>. Risk level will be permanently locked. Risk level: <strong>{riskLevel?.toUpperCase()}</strong>.</p></div>
            {actionError && <p className="text-red-500 text-xs mb-3">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={handleApprove} disabled={actionLoading} style={{ backgroundColor: '#10B981' }} className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">{actionLoading ? 'Approving...' : 'Confirm Approval'}</button>
              <button onClick={() => setConfirmAction(null)} className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {confirmAction === 'reject' && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-gray-800 font-semibold mb-2">Reject Transaction KYC?</h3>
            <p className="text-gray-400 text-sm mb-4">Please provide a reason. The investor will see this and can resubmit.</p>
            <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} placeholder="e.g. Source of funds documentation insufficient..." rows={4} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-red-300 bg-white resize-none mb-3" />
            {actionError && <p className="text-red-500 text-xs mb-3">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={handleReject} disabled={actionLoading || !rejectionReason.trim()} style={{ backgroundColor: '#EF4444' }} className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">{actionLoading ? 'Rejecting...' : 'Confirm Rejection'}</button>
              <button onClick={() => { setConfirmAction(null); setRejectionReason('') }} className="flex-1 text-gray-500 text-sm font-medium py-2.5 rounded-lg border border-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── MAIN PAGE ──────────────────────────────────────────────────────────────

export default function PropertyDetail() {
  const params = useParams()
  const router = useRouter()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [uploading, setUploading] = useState(false)
  const [userRole, setUserRole] = useState('')
  const [userId, setUserId] = useState('')
  const [assignedLawyers, setAssignedLawyers] = useState<AssignedLawyer[]>([])
  const [txKycStatus, setTxKycStatus] = useState<string>('pending')
  const [txKycApproved, setTxKycApproved] = useState(false)

  useEffect(() => { loadProperty() }, [])

  async function loadProperty() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }
    const { data: profileData } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    const isLawyer = profileData?.role === 'lawyer' || profileData?.role === 'firm_admin' || profileData?.role === 'platform_admin'
    setUserRole(profileData?.role || '')
    setUserId(user.id)
    const { data: lawyerData } = await supabase.rpc('get_property_lawyers', { p_property_id: params.id as string })
    setAssignedLawyers((lawyerData || []).map((l: any) => ({ lawyer_id: l.lawyer_id, full_name: l.full_name || 'Unknown', role: l.role })))
    let query = supabase.from('properties').select('*').eq('id', params.id as string)
    if (!isLawyer) query = query.eq('investor_id', user.id)
    const { data } = await query.single()
    if (!data) { router.push(isLawyer ? '/lawyer' : '/dashboard'); return }
    if (data.operation_type === 'purchase') {
      const { data: txKyc } = await supabase.from('kyc_transaction').select('status').eq('property_id', params.id as string).maybeSingle()
      setTxKycApproved(txKyc?.status === 'approved')
      setTxKycStatus(txKyc?.status || 'pending')
    }
    await supabase
  .from('property_notifications')
  .update({ read_at: new Date().toISOString() })
  .eq('property_id', params.id as string)
  .eq('for_role', isLawyer ? 'lawyer' : 'investor')
  .is('read_at', null)
    setProperty(data)
    setLoading(false)
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !property) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `covers/${property.id}.${ext}`
    const { error: uploadError } = await supabase.storage.from('property-images').upload(path, file, { upsert: true })
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path)
      const bustUrl = `${urlData.publicUrl}?t=${Date.now()}`
    await supabase.from('properties').update({ cover_image_url: bustUrl }).eq('id', property.id)
    setProperty({ ...property, cover_image_url: bustUrl })
    }
    setUploading(false)
  }

  if (loading) return <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen flex items-center justify-center"><p className="text-gray-400 text-sm">Loading...</p></main>
  if (!property) return null

  const stages = STAGES[property.operation_type] || STAGES.purchase
  const isAssigned = assignedLawyers.some(l => l.lawyer_id === userId) || ['firm_admin', 'platform_admin'].includes(userRole)

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <BackLink />
          <span className="text-gray-300">{'|'}</span>
          <span className="text-gray-700 font-medium text-sm truncate">{property.address}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-6">
        <div className="relative h-56 md:h-72 rounded-2xl overflow-hidden bg-gray-100 mb-6 group">
          {property.cover_image_url ? (
            <img src={property.cover_image_url} alt={property.address} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
              <p className="text-gray-300 text-xs mt-2">No cover photo</p>
            </div>
          )}
          <span style={{ backgroundColor: '#0335ff' }} className="absolute top-4 left-4 text-white text-xs font-medium px-3 py-1 rounded-full">{TYPE_LABEL[property.operation_type] || property.operation_type}</span>
          <label className="absolute bottom-4 right-4 bg-white bg-opacity-90 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity shadow-sm flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
            {uploading ? 'Uploading...' : 'Change photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploading} />
          </label>
        </div>

        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-800 mb-1">{property.address}</h1>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ backgroundColor: `${STATUS_COLOR[property.status] || '#6B7280'}20`, color: STATUS_COLOR[property.status] || '#6B7280' }}>{property.status}</span>
            {(property.sale_price || property.purchase_price) && (
              <span className="text-sm text-gray-400">EUR {(property.operation_type === 'sale' && property.sale_price ? property.sale_price : property.purchase_price || 0).toLocaleString('de-DE')}</span>
            )}
          </div>
        </div>

        {(property.operation_type === 'purchase' || property.operation_type === 'sale') && (
  <TitleDeedBanner
    property={property}
    isAssigned={isAssigned}
    userRole={userRole}
    onUpdate={(date) => setProperty(prev => prev ? { ...prev, title_deed_signed_at: date } : prev)}
  />
)}

        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Transaction Progress</p>
          <ProgressBar stages={stages} current={property.status} />
        </div>

        {property.operation_type === 'purchase' && !txKycApproved && (
          <div className="mb-4 rounded-xl border px-4 py-3 flex items-center justify-between" style={{ backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }}>
            <div>
              <p className="text-amber-700 text-sm font-medium">
                {userRole === 'investor'
                  ? txKycStatus === 'submitted' ? 'Transaction KYC submitted — awaiting review'
                    : txKycStatus === 'rejected' ? 'Transaction KYC rejected — please resubmit'
                    : 'Please complete your Transaction KYC to proceed'
                  : txKycStatus === 'submitted' ? 'Transaction KYC submitted — awaiting your review'
                  : 'Transaction KYC pending — actions restricted until approved'}
              </p>
            </div>
            {!(userRole === 'investor' && txKycStatus === 'submitted') && (
              <button onClick={() => setActiveTab('kyc')} className="flex-shrink-0 ml-4 text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200">
                {userRole === 'investor' ? 'Complete KYC →' : 'Review KYC →'}
              </button>
            )}
          </div>
        )}

        <div className="flex justify-center gap-1 mb-4 overflow-x-auto pb-1">
          {(property.operation_type === 'purchase' ? TABS_PURCHASE : property.operation_type === 'sale' ? TABS_SALE : TABS_BASE).map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors"
              style={activeTab === tab.id ? { backgroundColor: '#0335ff', color: 'white' } : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && <OverviewTab property={property} lawyers={assignedLawyers} />}
        {activeTab === 'kyc' && property.operation_type === 'purchase' && (
          <TransactionKYCTab property={property} userRole={userRole}
            onStatusChange={(status) => { setTxKycApproved(status === 'approved'); setTxKycStatus(status) }} />
        )}
        {activeTab === 'documents' && (
          <DocumentsTab property={property} isLawyer={['lawyer', 'firm_admin', 'platform_admin'].includes(userRole)} txKycApproved={txKycApproved} />
        )}
        {activeTab === 'details' && (
          <DetailsTab property={property} userRole={userRole} isAssigned={isAssigned}
            onPriceUpdate={(newPrice, isSalePrice) => setProperty(prev => prev ? { ...prev, ...(isSalePrice ? { sale_price: newPrice } : { purchase_price: newPrice }) } : prev)} />
        )}
        {activeTab === 'financing' && (
          <FinancingTab property={property} userRole={userRole} isAssigned={isAssigned} />
        )}
        {activeTab === 'contacts' && (
  <ContactsTab property={property} userRole={userRole} isAssigned={isAssigned} onSave={() => logActivity({
    property_id: property.id,
    event_type: 'contacts_updated',
    description: 'Contacts updated.',
  })} />
)}
        {activeTab === 'activity' && <ActivityTab propertyId={property.id} />}
      </div>
    </main>
  )
}

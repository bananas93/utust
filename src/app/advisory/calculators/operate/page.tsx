'use client'
import { useState } from 'react'
import Link from 'next/link'

// ── HELPERS ──────────────────────────────────────────────
function parseEU(v: string | number): number {
  if (!v) return 0
  return parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0
}
function fmtEU(n: number): string {
  return (isFinite(n) ? n : 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  })
}
function fmtPct(n: number): string {
  return (isFinite(n) ? n * 100 : 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }) + '%'
}
function npv(r: number, cfs: number[]): number {
  return cfs.reduce((s, c, i) => s + c / Math.pow(1 + r, i), 0)
}
function irr(cfs: number[]): number | null {
  if (!cfs.some(x => x < 0) || !cfs.some(x => x > 0)) return null
  let lo = -0.9, hi = 5
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2
    const v = npv(m, cfs)
    if (Math.abs(v) < 1e-7) return m
    v > 0 ? lo = m : hi = m
  }
  return (lo + hi) / 2
}

const EXIT_FIN_COST_RATE = 0.03
const ANNUAL_APPRECIATION = 0.05
const SALES_COST_RATE = 0.0605

// ── SHARED COMPONENTS ────────────────────────────────────
function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
      <span className={`text-sm ${bold ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>{label}</span>
      <span className={`text-sm font-medium ${bold ? '' : 'text-gray-700'}`}
        style={bold ? { color: '#0335ff' } : {}}>{value}</span>
    </div>
  )
}
function Field({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
      {children}
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
    </div>
  )
}
function IndicatorBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-semibold" style={{ color: '#0335ff' }}>{value}</p>
    </div>
  )
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
const selectCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none bg-white"

// ── STR CALCULATOR ───────────────────────────────────────
function ShortTermRental() {
  const [price, setPrice] = useState('')
  const [cash, setCash] = useState('')
  const [loan, setLoan] = useState('')
  const [debt, setDebt] = useState('')
  const [adr, setAdr] = useState('')
  const [occ, setOcc] = useState('')
  const [costs, setCosts] = useState('')
  const [hold, setHold] = useState('')
  const [cgTax, setCgTax] = useState('0.19')

  const p = parseEU(price)
  const cashVal = parseEU(cash)
  const loanVal = parseEU(loan)
  const debtAnnual = parseEU(debt) * 12
  const adrVal = parseEU(adr)
  const occRate = Math.min(1, Math.max(0, parseEU(occ) / 100))
  const costsVal = parseEU(costs)
  const holdYrs = Math.floor(parseEU(hold))
  const tax = parseFloat(cgTax)

  const ltv = p > 0 ? (loanVal / p) : 0
  const annualRevenue = adrVal * 365 * occRate
  const noi = annualRevenue - costsVal
  const annualCF = noi - debtAnnual

  let roi = '—', em = '—', irrVal = '—'
  if (cashVal && holdYrs > 0) {
    const salePrice = p * Math.pow(1 + ANNUAL_APPRECIATION, holdYrs)
    const salesCosts = salePrice * SALES_COST_RATE
    const capitalGain = Math.max(0, salePrice - p)
    const cgTaxVal = capitalGain * tax
    const exitFinCost = loanVal * EXIT_FIN_COST_RATE
    const netExit = salePrice - salesCosts - cgTaxVal - loanVal - exitFinCost
    const cfs = [-cashVal, ...Array(holdYrs - 1).fill(annualCF), annualCF + netExit]
    const totalReturn = cfs.slice(1).reduce((a, b) => a + b, 0)
    roi = fmtPct((totalReturn - cashVal) / cashVal)
    em = (totalReturn / cashVal).toFixed(2) + 'x'
    const i = irr(cfs)
    irrVal = i !== null ? fmtPct(i) : '—'
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Asset Basics */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Asset Basics</h3>
          <div className="flex flex-col gap-3">
            <Field label="Property Price (net), €">
              <input type="text" placeholder="400.000" value={price}
                onChange={e => setPrice(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Total Cash to Close, €">
              <input type="text" placeholder="120.000" value={cash}
                onChange={e => setCash(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Mortgage Principal, €">
              <input type="text" placeholder="280.000" value={loan}
                onChange={e => setLoan(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Monthly Debt Payment, €">
              <input type="text" placeholder="1.500" value={debt}
                onChange={e => setDebt(e.target.value)} className={inputCls} />
            </Field>
            <IndicatorBox label="Loan-to-Value Ratio" value={p > 0 ? fmtPct(ltv) : '—'} />
          </div>
        </div>

        {/* Operating Assumptions */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Operating Assumptions</h3>
          <div className="flex flex-col gap-3">
            <Field label="Average Nightly Rate, €">
              <input type="text" placeholder="150" value={adr}
                onChange={e => setAdr(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Occupancy, %">
              <input type="text" placeholder="65" value={occ}
                onChange={e => setOcc(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Annual Operating Costs, €"
              note="Cleaning, management, utilities, maintenance">
              <input type="text" placeholder="6.000" value={costs}
                onChange={e => setCosts(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Target Hold (years)">
              <input type="text" placeholder="5" value={hold}
                onChange={e => setHold(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Capital Gains Tax Regime" note="Applies at property sale">
              <select value={cgTax} onChange={e => setCgTax(e.target.value)} className={selectCls}>
                <option value="0.19">Non-resident EU — 19%</option>
                <option value="0.24">Non-resident non-EU — 24%</option>
                <option value="0.25">Spanish LLC — 25%</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      {/* Returns */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Returns</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Annual Cash Flow', value: p > 0 ? `€${fmtEU(annualCF)}` : '—' },
            { label: 'Net Yield', value: p > 0 ? fmtPct(noi / p) : '—' },
            { label: 'ROI', value: roi },
            { label: 'Equity Multiple', value: em },
            { label: 'IRR', value: irrVal },
          ].map(item => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 mb-1">{item.label}</p>
              <p className="text-base font-semibold" style={{ color: '#0335ff' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── LTR CALCULATOR ───────────────────────────────────────
function LongTermRental() {
  const [price, setPrice] = useState('')
  const [cash, setCash] = useState('')
  const [loan, setLoan] = useState('')
  const [debt, setDebt] = useState('')
  const [rent, setRent] = useState('')
  const [vacancy, setVacancy] = useState('')
  const [costs, setCosts] = useState('')
  const [hold, setHold] = useState('')
  const [cgTax, setCgTax] = useState('0.19')

  const p = parseEU(price)
  const cashVal = parseEU(cash)
  const loanVal = parseEU(loan)
  const debtAnnual = parseEU(debt) * 12
  const monthlyRent = parseEU(rent)
  const vacancyRate = Math.min(1, Math.max(0, parseEU(vacancy) / 100))
  const costsVal = parseEU(costs)
  const holdYrs = Math.floor(parseEU(hold))
  const tax = parseFloat(cgTax)

  const ltv = p > 0 ? (loanVal / p) : 0
  const annualRevenue = monthlyRent * 12 * (1 - vacancyRate)
  const noi = annualRevenue - costsVal
  const annualCF = noi - debtAnnual

  let roi = '—', em = '—', irrVal = '—'
  if (cashVal && holdYrs > 0) {
    const salePrice = p * Math.pow(1 + ANNUAL_APPRECIATION, holdYrs)
    const salesCosts = salePrice * SALES_COST_RATE
    const capitalGain = Math.max(0, salePrice - p)
    const cgTaxVal = capitalGain * tax
    const exitFinCost = loanVal * EXIT_FIN_COST_RATE
    const netExit = salePrice - salesCosts - cgTaxVal - loanVal - exitFinCost
    const cfs = [-cashVal, ...Array(holdYrs - 1).fill(annualCF), annualCF + netExit]
    const totalReturn = cfs.slice(1).reduce((a, b) => a + b, 0)
    roi = fmtPct((totalReturn - cashVal) / cashVal)
    em = (totalReturn / cashVal).toFixed(2) + 'x'
    const i = irr(cfs)
    irrVal = i !== null ? fmtPct(i) : '—'
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Asset Basics */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Asset Basics</h3>
          <div className="flex flex-col gap-3">
            <Field label="Property Price (net), €">
              <input type="text" placeholder="400.000" value={price}
                onChange={e => setPrice(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Total Cash to Close, €">
              <input type="text" placeholder="120.000" value={cash}
                onChange={e => setCash(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Mortgage Principal, €">
              <input type="text" placeholder="280.000" value={loan}
                onChange={e => setLoan(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Monthly Debt Payment, €">
              <input type="text" placeholder="1.500" value={debt}
                onChange={e => setDebt(e.target.value)} className={inputCls} />
            </Field>
            <IndicatorBox label="Loan-to-Value Ratio" value={p > 0 ? fmtPct(ltv) : '—'} />
          </div>
        </div>

        {/* Operating Assumptions */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Operating Assumptions</h3>
          <div className="flex flex-col gap-3">
            <Field label="Monthly Rent, €">
              <input type="text" placeholder="1.200" value={rent}
                onChange={e => setRent(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Vacancy Rate, %">
              <input type="text" placeholder="5" value={vacancy}
                onChange={e => setVacancy(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Annual Operating Costs, €"
              note="Management, maintenance, insurance, IBI">
              <input type="text" placeholder="2.400" value={costs}
                onChange={e => setCosts(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Target Hold (years)">
              <input type="text" placeholder="10" value={hold}
                onChange={e => setHold(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Capital Gains Tax Regime" note="Applies at property sale">
              <select value={cgTax} onChange={e => setCgTax(e.target.value)} className={selectCls}>
                <option value="0.19">Non-resident EU — 19%</option>
                <option value="0.24">Non-resident non-EU — 24%</option>
                <option value="0.25">Spanish LLC — 25%</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      {/* Returns */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Returns</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'Annual Revenue', value: p > 0 ? `€${fmtEU(annualRevenue)}` : '—' },
            { label: 'Net Operating Income', value: p > 0 ? `€${fmtEU(noi)}` : '—' },
            { label: 'Annual Cash Flow', value: p > 0 ? `€${fmtEU(annualCF)}` : '—' },
            { label: 'Net Yield', value: p > 0 ? fmtPct(noi / p) : '—' },
          ].map(item => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 mb-1">{item.label}</p>
              <p className="text-base font-semibold" style={{ color: '#0335ff' }}>{item.value}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'ROI', value: roi },
            { label: 'Equity Multiple', value: em },
            { label: 'IRR', value: irrVal },
          ].map(item => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200">
              <p className="text-xs text-gray-400 mb-1">{item.label}</p>
              <p className="text-lg font-bold" style={{ color: '#0335ff' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── PAGE ──────────────────────────────────────────────────
export default function OperateCalculators() {
  const [tab, setTab] = useState<'str' | 'ltr'>('str')

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory/calculators" style={{ color: '#0335ff' }} className="text-sm">
            ← Calculators
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Operate</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Rental Calculators</h1>
        <p className="text-gray-400 text-sm mb-6">
          Cash flow, yield, ROI, equity multiple and IRR across rental strategies
        </p>

        <div className="flex gap-3 mb-6">
          <button onClick={() => setTab('str')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'str'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            Short-Term Rental
          </button>
          <button onClick={() => setTab('ltr')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'ltr'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            Long-Term Rental
          </button>
        </div>

        {tab === 'str' && <ShortTermRental />}
        {tab === 'ltr' && <LongTermRental />}

        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-gray-600">Disclaimer:</strong> This tool is for informational purposes
            only and does not constitute legal or financial advice. Estimates assume 5% annual appreciation,
            6,05% sales costs, 3% mortgage exit fee (if applicable), and constant performance. Actual results
            may vary. For personalised assistance, contact us at{' '}
            <a href="mailto:contact@utrust.es" style={{ color: '#0335ff' }}>contact@utrust.es</a>.
          </p>
        </div>
      </div>
    </main>
  )
}
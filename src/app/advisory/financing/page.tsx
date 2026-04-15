'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

// ── HELPERS ──────────────────────────────────────────────
function parseEU(v: string | number): number {
  if (!v) return 0
  return parseFloat(String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0
}
function fmtEU(n: number): string {
  return (isFinite(n) ? n : 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  })
}
function fmtPct(n: number): string {
  return (isFinite(n) ? n : 0).toFixed(1).replace('.', ',') + ' %'
}
function monthlyPayment(loan: number, rate: number, yrs: number): number {
  const r = rate / 100 / 12
  const n = yrs * 12
  return (loan * r) / (1 - Math.pow(1 + r, -n))
}

// ── SHARED COMPONENTS ────────────────────────────────────
function Field({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
      {children}
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
    </div>
  )
}

function ResultCard({ label, value, color, bg, highlight }: {
  label: string; value: string; color?: string; bg?: string; highlight?: boolean
}) {
  return (
    <div className="rounded-xl p-4 text-center border border-gray-100 transition-colors"
      style={{ backgroundColor: bg || '#f9f9f9' }}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`font-bold mt-1 ${highlight ? 'text-xl' : 'text-lg'}`}
        style={{ color: color || '#0335ff' }}>{value}</p>
    </div>
  )
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
const disabledCls = "w-full border border-gray-100 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400"
const selectCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none bg-white"

function dtiColor(val: number): string {
  return val > 40 ? '#e63946' : val > 35 ? '#f4a261' : '#2a9d8f'
}
function dtiBg(val: number): string {
  return val > 40 ? 'rgba(230,57,70,0.08)' : val > 35 ? 'rgba(244,162,97,0.08)' : 'rgba(42,157,143,0.08)'
}

// ── TAB 1: DEBT RATIO ────────────────────────────────────
function DebtRatio() {
  const [income, setIncome] = useState('')
  const [debt, setDebt] = useState('')
  const [price, setPrice] = useState('')
  const [down, setDown] = useState('30,00')
  const [years, setYears] = useState('25')
  const [rate, setRate] = useState('4,00')

  const incomeVal = parseEU(income)
  const debtVal = parseEU(debt)
  const priceVal = parseEU(price)
  const downPct = parseEU(down) / 100
  const yrs = parseEU(years)
  const rateVal = parseEU(rate)

  const loanVal = priceVal * (1 - downPct)
  const monthly = priceVal && yrs && rateVal ? monthlyPayment(loanVal, rateVal, yrs) : 0

  const currentDTI = incomeVal > 0 ? (debtVal / incomeVal) * 100 : null
  const newDTI = incomeVal > 0 ? ((debtVal + monthly) / incomeVal) * 100 : null

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-1">Debt Ratio</h3>
        <p className="text-sm text-gray-400 mb-4">
          Evaluate your Debt-to-Income (DTI) ratio, a key affordability metric for lenders.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <Field label="Monthly Net Income, €"
            note="Salary, self-employed, dividends, rental income, etc.">
            <input type="text" placeholder="4.000" value={income}
              onChange={e => setIncome(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Monthly Debt & Expenses, €"
            note="Mortgages, credit cards, personal loans, recurring obligations.">
            <input type="text" placeholder="1.000" value={debt}
              onChange={e => setDebt(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Monthly Mortgage (incl. New)"
            note="Calculated automatically from the estimator below.">
            <input value={monthly ? `€${fmtEU(monthly)}` : ''} disabled className={disabledCls} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <ResultCard
            label="Current DTI"
            value={currentDTI !== null ? fmtPct(currentDTI) : '–'}
            color={currentDTI !== null ? dtiColor(currentDTI) : '#0335ff'}
            bg={currentDTI !== null ? dtiBg(currentDTI) : '#f9f9f9'}
          />
          <ResultCard
            label="DTI with Mortgage"
            value={newDTI !== null ? fmtPct(newDTI) : '–'}
            color={newDTI !== null ? dtiColor(newDTI) : '#0335ff'}
            bg={newDTI !== null ? dtiBg(newDTI) : '#f9f9f9'}
            highlight
          />
        </div>

        {/* Mortgage Estimator */}
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
          <p className="text-sm font-semibold text-gray-600 mb-3">Mortgage Estimator</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
            <Field label="Property Price, €">
              <input type="text" placeholder="350.000" value={price}
                onChange={e => setPrice(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Down Payment, %">
              <input type="text" value={down}
                onChange={e => setDown(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Mortgage Principal, €">
              <input value={priceVal ? `€${fmtEU(loanVal)}` : ''} disabled className={disabledCls} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Duration (years)">
              <input type="text" value={years}
                onChange={e => setYears(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Interest Rate, %">
              <input type="text" value={rate}
                onChange={e => setRate(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </div>

        <p className="text-xs text-gray-400 italic mt-4">
          Banks generally prefer DTI to remain below <strong className="text-gray-500">35–40%</strong>.
        </p>
      </div>
    </div>
  )
}

// ── TAB 2: MAX MORTGAGE ───────────────────────────────────
function MaxMortgage() {
  // By DTI
  const [income, setIncome] = useState('')
  const [debt, setDebt] = useState('')
  const [targetDTI, setTargetDTI] = useState('35,00')
  const [rate, setRate] = useState('4,00')
  const [years, setYears] = useState('25')
  const [down, setDown] = useState('30,00')

  // By Cash
  const [cash, setCash] = useState('')
  const [downCash, setDownCash] = useState('30,00')
  const [propType, setPropType] = useState('')

  // ── DTI calcs
  const incomeVal = parseEU(income)
  const debtVal = parseEU(debt)
  const target = parseEU(targetDTI)
  const rateVal = parseEU(rate)
  const yrs = parseEU(years)
  const downPct = parseEU(down) / 100

  let maxMonthly = 0, maxLoan = 0, maxProperty = 0
  if (incomeVal && target && rateVal && yrs) {
    const maxDebtCap = (incomeVal * target) / 100
    maxMonthly = Math.max(maxDebtCap - debtVal, 0)
    const r = rateVal / 100 / 12
    const n = yrs * 12
    maxLoan = (maxMonthly * (1 - Math.pow(1 + r, -n))) / r
    maxProperty = maxLoan / (1 - downPct)
  }

  // ── Cash calcs
  const cashVal = parseEU(cash)
  const downCashPct = parseEU(downCash) / 100
  const extra = propType === 'new' ? 0.13 : propType === 'resale' ? 0.10 : 0
  let propFromCash = 0, loanFromCash = 0
  if (cashVal && downCashPct && propType) {
    propFromCash = cashVal / (downCashPct + extra)
    loanFromCash = propFromCash * (1 - downCashPct)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Max by DTI */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-1">Max Mortgage by DTI</h3>
          <p className="text-xs text-gray-400 mb-4">
            Estimate the maximum mortgage based on income, debts and target DTI.
          </p>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Monthly Net Income, €">
                <input type="text" placeholder="4.000" value={income}
                  onChange={e => setIncome(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Monthly Debt & Expenses, €">
                <input type="text" placeholder="1.000" value={debt}
                  onChange={e => setDebt(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Target DTI, %"
                note="Typical lending limits: 35–40%">
                <input type="text" value={targetDTI}
                  onChange={e => setTargetDTI(e.target.value)} className={inputCls} />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Interest Rate, %">
                <input type="text" value={rate}
                  onChange={e => setRate(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Duration (years)">
                <input type="text" value={years}
                  onChange={e => setYears(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Down Payment, %">
                <input type="text" value={down}
                  onChange={e => setDown(e.target.value)} className={inputCls} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Max Monthly Payment"
                value={maxMonthly > 0 ? `€${fmtEU(maxMonthly)}` : '–'} />
              <ResultCard label="Max Mortgage Amount"
                value={maxLoan > 0 ? `€${fmtEU(maxLoan)}` : '–'}
                color={target > 0 ? dtiColor(target) : '#0335ff'}
                bg={target > 0 ? dtiBg(target) : '#f9f9f9'}
                highlight />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Estimated Property Price"
                value={maxProperty > 0 ? `€${fmtEU(maxProperty)}` : '–'} />
              <ResultCard label="Effective DTI Used"
                value={target > 0 ? fmtPct(target) : '–'}
                color={target > 0 ? dtiColor(target) : '#0335ff'}
                bg={target > 0 ? dtiBg(target) : '#f9f9f9'} />
            </div>
          </div>
        </div>

        {/* Max by Cash */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-1">Max Mortgage by Cash on Hand</h3>
          <p className="text-xs text-gray-400 mb-4">
            Work backwards from available savings to find the maximum property price.
          </p>
          <div className="flex flex-col gap-3">
            <Field label="Cash Available, €"
              note="Total liquid savings for purchase, taxes and fees.">
              <input type="text" placeholder="120.000" value={cash}
                onChange={e => setCash(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Down Payment, %">
              <input type="text" value={downCash}
                onChange={e => setDownCash(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Property Type"
              note="New development ≈ 13% extra costs · Resale ≈ 10% extra costs">
              <select value={propType} onChange={e => setPropType(e.target.value)} className={selectCls}>
                <option value="">Select</option>
                <option value="new">New Development</option>
                <option value="resale">Resale</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <ResultCard label="Estimated Property Price"
                value={propFromCash > 0 ? `€${fmtEU(propFromCash)}` : '–'}
                bg={propFromCash > 0 ? 'rgba(42,157,143,0.08)' : '#f9f9f9'}
                color={propFromCash > 0 ? '#2a9d8f' : '#0335ff'} />
              <ResultCard label="Estimated Max Mortgage"
                value={loanFromCash > 0 ? `€${fmtEU(loanFromCash)}` : '–'}
                bg={loanFromCash > 0 ? 'rgba(42,157,143,0.08)' : '#f9f9f9'}
                color={loanFromCash > 0 ? '#2a9d8f' : '#0335ff'}
                highlight />
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-400 italic">
        These calculations assume stable income and expenses. Banks may also apply internal stress tests,
        LTV limits, or require higher margins.
      </p>
    </div>
  )
}

// ── TAB 3: MORTGAGE PRODUCTS ──────────────────────────────
const FIXED_VAR_CURRENCIES = [
  'Euro (EUR)', 'US Dollar (USD)', 'Pound Sterling (GBP)', 'Swiss Franc (CHF)',
  'Swedish Krona (SEK)', 'Danish Krone (DKK)', 'Canadian Dollar (CAD)',
  'Norwegian Krone (NOK)', 'Polish Zloty (PLN)'
]
const VAR_ONLY_CURRENCIES = ['Other European (e.g. CZK, HUF, RON)', 'UAE Dirham (AED)']
const NOT_ELIGIBLE_CURRENCIES = [
  'Saudi Riyal (SAR)', 'Japanese Yen (JPY)', 'Chinese Yuan Renminbi (CNY)', 'Other'
]

function MortgageProducts() {
  const [currency, setCurrency] = useState('')
  const [residency, setResidency] = useState('')
  const [age, setAge] = useState('')
  const [term, setTerm] = useState('20')

  const ageVal = parseEU(age)
  const termVal = Math.min(parseEU(term), 20)

  let result = '–'
  let color = '#0335ff'
  let bg = '#f9f9f9'

  if (currency && residency && ageVal && termVal) {
    if (ageVal + termVal >= 80) {
      result = 'Not eligible — age + term exceeds 80 years'
      color = '#e63946'
      bg = 'rgba(230,57,70,0.08)'
    } else if (FIXED_VAR_CURRENCIES.includes(currency)) {
      result = 'Eligible for Fixed and Variable interest rate mortgage in Spain'
      color = '#2a9d8f'
      bg = 'rgba(42,157,143,0.08)'
    } else if (VAR_ONLY_CURRENCIES.includes(currency)) {
      result = 'Eligible for Variable interest rate mortgage in Spain only'
      color = '#f4a261'
      bg = 'rgba(244,162,97,0.08)'
    } else if (NOT_ELIGIBLE_CURRENCIES.includes(currency)) {
      result = 'Not eligible for mortgage in Spain'
      color = '#e63946'
      bg = 'rgba(230,57,70,0.08)'
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="text-gray-800 font-semibold mb-1">Mortgage Products</h3>
      <p className="text-sm text-gray-400 mb-4">
        Determine your eligibility for mortgage products in Spain based on your currency of income and age.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Field label="Currency of Income">
          <select value={currency} onChange={e => setCurrency(e.target.value)} className={selectCls}>
            <option value="">Select</option>
            <option>Euro (EUR)</option>
            <option>US Dollar (USD)</option>
            <option>Pound Sterling (GBP)</option>
            <option>Swiss Franc (CHF)</option>
            <option>Swedish Krona (SEK)</option>
            <option>Danish Krone (DKK)</option>
            <option>Canadian Dollar (CAD)</option>
            <option>Norwegian Krone (NOK)</option>
            <option>Polish Zloty (PLN)</option>
            <option>Other European (e.g. CZK, HUF, RON)</option>
            <option>UAE Dirham (AED)</option>
            <option>Saudi Riyal (SAR)</option>
            <option>Japanese Yen (JPY)</option>
            <option>Chinese Yuan Renminbi (CNY)</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label="Fiscal Residency">
          <select value={residency} onChange={e => setResidency(e.target.value)} className={selectCls}>
            <option value="">Select</option>
            <option>EU</option>
            <option>Other Europe (non-EU)</option>
            <option>USA</option>
            <option>Other Americas (non-USA)</option>
            <option>Africa</option>
            <option>Asia</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label="Applicant Age" note="Oldest applicant in joint application">
          <input type="text" placeholder="45" value={age}
            onChange={e => setAge(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Mortgage Duration (years)">
          <input type="text" value={term}
            onChange={e => setTerm(e.target.value)} className={inputCls} />
        </Field>
      </div>

      <div className="rounded-xl p-6 text-center border transition-colors" style={{ backgroundColor: bg }}>
        <p className="text-xs text-gray-400 mb-2">Eligibility Result</p>
        <p className="text-lg font-bold" style={{ color }}>{result}</p>
      </div>

      <p className="text-xs text-gray-400 italic mt-4">
        Spanish banks typically require that the applicant's age at loan maturity does not exceed 80 years.
        Eligibility may vary by lender, risk profile, and residency status.
      </p>
    </div>
  )
}

// ── PAGE ──────────────────────────────────────────────────
export default function FinancingPage() {
  const [tab, setTab] = useState<'debt' | 'max' | 'products'>('debt')

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory" style={{ color: '#0335ff' }} className="text-sm">
            ← Advisory
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Mortgage & Financing</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Mortgage & Financing</h1>
        <p className="text-gray-400 text-sm mb-6">
          Debt ratio, maximum mortgage and product eligibility for Spanish property finance
        </p>

        {/* Tabs */}
        <div className="flex gap-3 mb-6">
          {([
            ['debt', 'Debt Ratio'],
            ['max', 'Max Mortgage'],
            ['products', 'Mortgage Products'],
          ] as const).map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              style={tab === key
                ? { backgroundColor: '#0335ff', color: 'white' }
                : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'debt' && <DebtRatio />}
        {tab === 'max' && <MaxMortgage />}
        {tab === 'products' && <MortgageProducts />}

        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-gray-600">Disclaimer:</strong> This tool is for informational purposes
            only and does not constitute legal or financial advice. Calculations are estimates and may not
            reflect actual financing terms. For personalised assistance, contact us at{' '}
            <a href="mailto:contact@utrust.es" style={{ color: '#0335ff' }}>contact@utrust.es</a>.
          </p>
        </div>
      </div>
    </main>
  )
}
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
function IndicatorBox({ label, value, note, valueColor }: {
  label: string; value: string; note?: string; valueColor?: string
}) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-semibold" style={{ color: valueColor || '#0335ff' }}>{value}</p>
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
    </div>
  )
}
function ResultRow({ label, value, color, bold }: {
  label: string; value: string; color?: string; bold?: boolean
}) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
      <span className={`text-sm ${bold ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: color || '#0335ff' }}>{value}</span>
    </div>
  )
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
const selectCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none bg-white"

// ── CALCULATOR ───────────────────────────────────────────
export default function ExitCalculator() {
  // Purchase & Renovation
  const [purchasePrice, setPurchasePrice] = useState('')
  const [purchaseCostsPct, setPurchaseCostsPct] = useState('')
  const [renovationBudget, setRenovationBudget] = useState('')

  // Financing
  const [ltvPct, setLtvPct] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [loanYears, setLoanYears] = useState('')

  // Holding Period
  const [yearsOwned, setYearsOwned] = useState('')
  const [annualMaintenance, setAnnualMaintenance] = useState('')
  const [annualIBI, setAnnualIBI] = useState('')

  // Sale & Exit
  const [sellingPrice, setSellingPrice] = useState('')
  const [salesCommission, setSalesCommission] = useState('5')
  const [legalCosts, setLegalCosts] = useState('')
  const [plusvalia, setPlusvalia] = useState('')

  // Taxation
  const [sellerResidency, setSellerResidency] = useState('resident')
  const [cgtRate, setCgtRate] = useState('resident')

  // ── CALCULATIONS ─────────────────────────────────────
  const pp = parseEU(purchasePrice)
  const pcPct = parseEU(purchaseCostsPct) / 100
  const reno = parseEU(renovationBudget)
  const ltv = parseEU(ltvPct) / 100
  const ir = parseEU(interestRate) / 100
  const ly = parseEU(loanYears)
  const yo = parseEU(yearsOwned)
  const maint = parseEU(annualMaintenance)
  const ibi = parseEU(annualIBI)
  const sp = parseEU(sellingPrice)
  const scPct = parseEU(salesCommission) / 100
  const lcPct = parseEU(legalCosts) / 100
  const pv = parseEU(plusvalia)

  // Acquisition
  const purchaseCosts = pp * pcPct
  const totalAcquisition = pp + purchaseCosts + reno

  // Financing
  const loanAmount = pp * ltv
  const equityInvested = pp - loanAmount + purchaseCosts + reno

  let monthlyPayment = 0
  let totalInterest = 0
  if (loanAmount > 0 && ly > 0 && ir > 0) {
    const mr = ir / 12
    const tp = ly * 12
    monthlyPayment = loanAmount * mr * Math.pow(1 + mr, tp) / (Math.pow(1 + mr, tp) - 1)
    const paymentsDuring = Math.min(yo * 12, tp)
    totalInterest = (monthlyPayment * paymentsDuring) - (loanAmount * (paymentsDuring / tp))
  }

  // Holding
  const totalMaintenance = (maint + ibi) * yo
  const totalHoldingCosts = totalMaintenance + totalInterest

  // Sale costs
  const commissionVAT = sp * scPct * 1.21
  const legalVAT = sp * lcPct * 1.21
  const totalSaleCosts = commissionVAT + legalVAT + pv

  // Taxable gain
  const adjustedPurchasePrice = totalAcquisition + totalHoldingCosts
  const grossProfit = sp - adjustedPurchasePrice
  const taxableGain = Math.max(0, grossProfit - reno)

  // Retention
  const retentionApplies = sellerResidency !== 'resident'
  const retentionAmount = sp * (retentionApplies ? 0.03 : 0)

  // CGT
  let actualCGT = 0
  if (cgtRate === 'resident') {
    if (taxableGain <= 6000) {
      actualCGT = taxableGain * 0.19
    } else if (taxableGain <= 50000) {
      actualCGT = (6000 * 0.19) + ((taxableGain - 6000) * 0.21)
    } else {
      actualCGT = (6000 * 0.19) + (44000 * 0.21) + ((taxableGain - 50000) * 0.23)
    }
  } else {
    actualCGT = taxableGain * parseFloat(cgtRate)
  }

  // Returns
  const netProfit = grossProfit - totalSaleCosts - actualCGT
  const totalCosts = adjustedPurchasePrice + totalSaleCosts
  const roi = equityInvested > 0 ? netProfit / equityInvested : 0
  const annualizedReturn = yo > 0 ? Math.pow(1 + roi, 1 / yo) - 1 : 0
  const cashOnCash = equityInvested > 0 ? (netProfit / yo) / equityInvested : 0

  const hasData = pp > 0 && sp > 0

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory/calculators" style={{ color: '#0335ff' }} className="text-sm">
            ← Calculators
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Exit</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Exit Calculator</h1>
        <p className="text-gray-400 text-sm mb-6">
          Net proceeds, capital gains tax and return on original investment at sale
        </p>

        {/* Row 1 — Purchase & Financing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Purchase & Renovation */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Purchase & Renovation</h3>
            <div className="flex flex-col gap-3">
              <Field label="Purchase Price, €">
                <input type="text" placeholder="400.000" value={purchasePrice}
                  onChange={e => setPurchasePrice(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Purchase Costs, %"
                note="New development ≈ 13% extra costs; resale ≈ 10% extra costs.">
                <input type="text" placeholder="10" value={purchaseCostsPct}
                  onChange={e => setPurchaseCostsPct(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Renovation Budget, €"
                note="Improvements to the property that increase its value.">
                <input type="text" placeholder="100.000" value={renovationBudget}
                  onChange={e => setRenovationBudget(e.target.value)} className={inputCls} />
              </Field>
              <IndicatorBox label="Total Acquisition Cost"
                value={pp > 0 ? `€${fmtEU(totalAcquisition)}` : '—'} />
            </div>
          </div>

          {/* Financing */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Financing (Optional)</h3>
            <div className="flex flex-col gap-3">
              <Field label="Loan-to-Value (LTV), %" note="Set to 0 for all-cash purchase">
                <input type="text" placeholder="70" value={ltvPct}
                  onChange={e => setLtvPct(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Interest Rate, % p.a.">
                <input type="text" placeholder="3,85" value={interestRate}
                  onChange={e => setInterestRate(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Loan Term (years)">
                <input type="text" placeholder="20" value={loanYears}
                  onChange={e => setLoanYears(e.target.value)} className={inputCls} />
              </Field>
              <IndicatorBox label="Monthly Payment"
                value={monthlyPayment > 0 ? `€${fmtEU(monthlyPayment)} / month` : 'No loan'} />
            </div>
          </div>
        </div>

        {/* Row 2 — Holding & Sale */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Holding Period */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Holding Period</h3>
            <div className="flex flex-col gap-3">
              <Field label="Years Owned">
                <input type="text" placeholder="5" value={yearsOwned}
                  onChange={e => setYearsOwned(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Annual Maintenance Costs, €"
                note="Community fees, insurance, utilities">
                <input type="text" placeholder="1.920" value={annualMaintenance}
                  onChange={e => setAnnualMaintenance(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Annual Property Tax (IBI), €">
                <input type="text" placeholder="500" value={annualIBI}
                  onChange={e => setAnnualIBI(e.target.value)} className={inputCls} />
              </Field>
              <IndicatorBox label="Total Holding Costs"
                value={yo > 0 ? `€${fmtEU(totalHoldingCosts)}` : '—'} />
            </div>
          </div>

          {/* Sale & Exit */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Sale & Exit</h3>
            <div className="flex flex-col gap-3">
              <Field label="Target Selling Price, €">
                <input type="text" placeholder="1.200.000" value={sellingPrice}
                  onChange={e => setSellingPrice(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Sales Commission, %" note="Includes VAT (21%)">
                <input type="text" value={salesCommission}
                  onChange={e => setSalesCommission(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Legal & Marketing Costs, %">
                <input type="text" placeholder="1,2" value={legalCosts}
                  onChange={e => setLegalCosts(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Plusvalía Municipal, €"
                note="Municipal capital gains tax based on hold period and cadastral value">
                <input type="text" placeholder="1.800,15" value={plusvalia}
                  onChange={e => setPlusvalia(e.target.value)} className={inputCls} />
              </Field>
            </div>
          </div>
        </div>

        {/* Row 3 — Taxation & Returns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Taxation */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Taxation</h3>
            <div className="flex flex-col gap-3">
              <Field label="Seller's Fiscal Residency"
                note="Determines if 3% retention applies (non-residents only)">
                <select value={sellerResidency}
                  onChange={e => setSellerResidency(e.target.value)} className={selectCls}>
                  <option value="resident">Spanish Resident</option>
                  <option value="nonresident_eu">Non-resident EU</option>
                  <option value="nonresident_non_eu">Non-resident non-EU</option>
                </select>
              </Field>
              <Field label="Capital Gains Tax Rate">
                <select value={cgtRate} onChange={e => setCgtRate(e.target.value)} className={selectCls}>
                  <option value="resident">Spanish Resident — Progressive*</option>
                  <option value="0.19">Non-resident EU — 19%</option>
                  <option value="0.24">Non-resident non-EU — 24%</option>
                  <option value="0.25">Spanish LLC — 25%</option>
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  *Spanish residents: 19% on first €6.000 · 21% on €6.000–€50.000 · 23% on €50.000+
                </p>
              </Field>
              <IndicatorBox
                label="3% Retention Required"
                value={retentionApplies ? 'Yes' : 'No'}
                note={retentionApplies
                  ? '3% retention withheld at sale (non-resident seller)'
                  : 'No retention — seller is resident'}
                valueColor={retentionApplies ? '#dc2626' : '#059669'}
              />
            </div>
          </div>

          {/* Exit Returns */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-gray-800 font-semibold mb-4">Exit Returns</h3>
            {hasData ? (
              <>
                <ResultRow label="Gross Profit" value={`€${fmtEU(grossProfit)}`} />
                <ResultRow label="Total Costs & Expenses" value={`€${fmtEU(totalCosts)}`} />
                <ResultRow label="Total Interest Paid" value={`€${fmtEU(totalInterest)}`} />
                <ResultRow label="Taxable Gain" value={`€${fmtEU(taxableGain)}`} />
                <ResultRow label="Capital Gains Tax" value={`€${fmtEU(actualCGT)}`} />
                <ResultRow
                  label="3% Retention"
                  value={retentionApplies ? `€${fmtEU(retentionAmount)}` : 'Not applicable'}
                />
                <ResultRow label="Net Profit After Tax" value={`€${fmtEU(netProfit)}`} />
                <ResultRow label="Total Equity Invested" value={`€${fmtEU(equityInvested)}`} />
                <ResultRow label="Return on Investment (ROI)" value={fmtPct(roi)} color="#2563eb" />
                <ResultRow label="Annualised Return" value={fmtPct(annualizedReturn)} />
                <ResultRow label="Cash-on-Cash Return" value={fmtPct(cashOnCash)} />
                <ResultRow
                  label="Total Profit / Loss"
                  value={`€${fmtEU(netProfit)}`}
                  color={netProfit >= 0 ? '#059669' : '#dc2626'}
                  bold
                />
              </>
            ) : (
              <p className="text-sm text-gray-400 italic">
                Enter purchase price and selling price to see results.
              </p>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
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
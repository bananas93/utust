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
function irrCalc(cfs: number[]): number | null {
  if (!cfs.some(x => x < 0) || !cfs.some(x => x > 0)) return null
  const npv = (r: number) => cfs.reduce((s, c, i) => s + c / Math.pow(1 + r, i / 12), 0)
  let lo = -0.9, hi = 5
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2
    const v = npv(m)
    if (Math.abs(v) < 1e-7) return m
    v > 0 ? lo = m : hi = m
  }
  return (lo + hi) / 2
}

// ── SHARED COMPONENTS ────────────────────────────────────
function Field({ label, note, warning, children }: {
  label: string; note?: string; warning?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
      {children}
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
      {warning && (
        <p className="text-xs italic mt-1 pl-2 border-l-2 border-red-400" style={{ color: '#dc2626' }}>
          {warning}
        </p>
      )}
    </div>
  )
}
function IndicatorBox({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-semibold" style={{ color: '#0335ff' }}>{value}</p>
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
    </div>
  )
}
function ResultRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-semibold" style={{ color: color || '#0335ff' }}>{value}</span>
    </div>
  )
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
const selectCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none bg-white"

// ── MULTI-UNIT CALCULATOR ────────────────────────────────
function MultiUnit() {
  const [units, setUnits] = useState('')
  const [unitPrice, setUnitPrice] = useState('')
  const [constructionBudget, setConstructionBudget] = useState('')
  const [unitSize, setUnitSize] = useState('')
  const [landCost, setLandCost] = useState('')
  const [softCostsPct, setSoftCostsPct] = useState('')
  const [contingencyPct, setContingencyPct] = useState('')
  const [ltcPct, setLtcPct] = useState('')
  const [loanRate, setLoanRate] = useState('')
  const [loanFee, setLoanFee] = useState('')
  const [avalesCost, setAvalesCost] = useState('')
  const [constructionMonths, setConstructionMonths] = useState('')
  const [selloutMonths, setSelloutMonths] = useState('')
  const [salesCommission, setSalesCommission] = useState('')
  const [marketingPct, setMarketingPct] = useState('')
  const [cgTax, setCgTax] = useState('0.25')
  const [priceIncrease, setPriceIncrease] = useState(true)

  const u = parseEU(units)
  const up = parseEU(unitPrice)
  const cb = parseEU(constructionBudget)
  const us = parseEU(unitSize)
  const lc = parseEU(landCost)
  const sc = parseEU(softCostsPct) / 100
  const cp = parseEU(contingencyPct) / 100
  const ltc = parseEU(ltcPct) / 100
  const lr = parseEU(loanRate) / 100
  const lf = parseEU(loanFee) / 100
  const av = parseEU(avalesCost)
  const cm = parseEU(constructionMonths)
  const sm = parseEU(selloutMonths)
  const scp = parseEU(salesCommission) / 100
  const mp = parseEU(marketingPct) / 100
  const tax = parseFloat(cgTax)

  const totalArea = u * us
  const costPerM2 = totalArea > 0 ? cb / totalArea : 0

  const baseGDV = u * up
  let totalGDV = baseGDV
  if (priceIncrease) {
    totalGDV = baseGDV + baseGDV * 0.5 * 0.10 + baseGDV * 0.2 * 0.10
  }

  const softCosts = cb * sc
  const contingency = cb * cp
  const TDC = lc + cb + softCosts + contingency
  const totalLoan = TDC * ltc
  const totalEquity = TDC - totalLoan
  const loanFeeCost = totalLoan * lf

  let totalInterest = 0
  const monthlyLoanDraw = cm > 0 ? totalLoan / cm : 0
  for (let month = 1; month <= cm; month++) {
    totalInterest += (monthlyLoanDraw * month) * (lr / 12)
  }

  const salesCommVAT = totalGDV * scp * 1.21
  const legalMktVAT = totalGDV * mp * 1.21
  const totalSalesCosts = salesCommVAT + legalMktVAT
  const totalCostsWithFin = TDC + loanFeeCost + totalInterest + av
  const grossProfit = totalGDV - totalCostsWithFin - totalSalesCosts
  const cgTaxVal = Math.max(0, grossProfit) * tax
  const netProfit = grossProfit - cgTaxVal
  const PoC = TDC > 0 ? grossProfit / TDC : 0
  const equityMultiple = totalEquity > 0 ? (totalEquity + netProfit) / totalEquity : 0
  const gdvTdcRatio = TDC > 0 ? totalGDV / TDC : 0

  // IRR
  const cfs: number[] = []
  const monthlyEquityDraw = cm > 0 ? -totalEquity / cm : 0
  for (let m = 0; m < cm; m++) cfs.push(monthlyEquityDraw)
  const monthlySales = sm > 0 ? totalGDV / sm : 0
  const monthlySalesCosts = sm > 0 ? totalSalesCosts / sm : 0
  const monthlyTax = sm > 0 ? cgTaxVal / sm : 0
  const monthlyLoanRepay = sm > 0 ? totalLoan / sm : 0
  for (let m = 0; m < sm; m++) {
    cfs.push(monthlySales - monthlySalesCosts - monthlyTax - monthlyLoanRepay)
  }
  const irrValue = irrCalc(cfs)

  const ratioColor = gdvTdcRatio >= 1.20 ? '#059669' : gdvTdcRatio >= 1.10 ? '#2563eb' : '#dc2626'

  const hasData = u > 0 && up > 0 && cb > 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Project Overview */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Project Overview</h3>
          <div className="flex flex-col gap-3">
            <Field label="Number of Units">
              <input type="text" placeholder="6" value={units}
                onChange={e => setUnits(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Average Unit Selling Price (net), €">
              <input type="text" placeholder="400.000" value={unitPrice}
                onChange={e => setUnitPrice(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Construction Budget (Total), €">
              <input type="text" placeholder="1.500.000" value={constructionBudget}
                onChange={e => setConstructionBudget(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Average Unit Size, m²">
              <input type="text" placeholder="90" value={unitSize}
                onChange={e => setUnitSize(e.target.value)} className={inputCls} />
            </Field>
            <IndicatorBox label="Construction Cost per m²"
              value={costPerM2 > 0 ? `€${fmtEU(costPerM2)}` : '—'}
              note="Calculated from total budget" />
          </div>
        </div>

        {/* Cost Assumptions */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Cost Assumptions</h3>
          <div className="flex flex-col gap-3">
            <Field label="Land / Site Acquisition Cost, €">
              <input type="text" placeholder="300.000" value={landCost}
                onChange={e => setLandCost(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Soft Costs, %" note="Architect, permits, legal, project management">
              <input type="text" placeholder="15" value={softCostsPct}
                onChange={e => setSoftCostsPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Contingency, %">
              <input type="text" placeholder="10" value={contingencyPct}
                onChange={e => setContingencyPct(e.target.value)} className={inputCls} />
            </Field>
            <IndicatorBox label="Total Buildable Area"
              value={totalArea > 0 ? `${totalArea.toFixed(0)} m²` : '—'} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Financing */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Financing</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
            <p className="text-xs text-blue-700">
              <strong className="text-blue-800">Bank Requirement:</strong> Spanish banks typically require
              50% of units to be pre-sold before releasing construction funds.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Field label="Construction Loan LTC, %" note="Loan-to-Cost: Based on Total Development Cost">
              <input type="text" placeholder="60" value={ltcPct}
                onChange={e => setLtcPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Loan Interest Rate, % p.a."
              note="Current Spanish developer loan rates: Euribor 12-M trailing + 2,5%">
              <input type="text" placeholder="5,5" value={loanRate}
                onChange={e => setLoanRate(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Loan Arrangement Fee, %">
              <input type="text" placeholder="1" value={loanFee}
                onChange={e => setLoanFee(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Línea de Avales Cost (Total), €">
              <input type="text" placeholder="15.000" value={avalesCost}
                onChange={e => setAvalesCost(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Construction Period (months)"
              warning="Interest calculated on monthly drawdowns. Loan drawn as construction progresses.">
              <input type="text" placeholder="12" value={constructionMonths}
                onChange={e => setConstructionMonths(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </div>

        {/* Sales & Exit */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Sales & Exit</h3>
          <div className="flex flex-col gap-3">
            <Field label="Sell-Out Period (months)" note="Units sold progressively, not all at project end">
              <input type="text" placeholder="6" value={selloutMonths}
                onChange={e => setSelloutMonths(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Sales Commission, %" note="Includes VAT (21%)">
              <input type="text" placeholder="5" value={salesCommission}
                onChange={e => setSalesCommission(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Legal & Marketing Costs, %" note="Includes VAT (21%)">
              <input type="text" placeholder="2" value={marketingPct}
                onChange={e => setMarketingPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Capital Gains Tax Rate">
              <select value={cgTax} onChange={e => setCgTax(e.target.value)} className={selectCls}>
                <option value="0.25">Spanish LLC — 25%</option>
                <option value="0.19">Non-resident EU — 19%</option>
                <option value="0.24">Non-resident non-EU — 24%</option>
              </select>
            </Field>
            <div className="flex items-start gap-3 mt-1">
              <input type="checkbox" id="priceIncrease" checked={priceIncrease}
                onChange={e => setPriceIncrease(e.target.checked)}
                className="mt-1 cursor-pointer" />
              <div>
                <label htmlFor="priceIncrease" className="text-xs font-medium text-gray-600 cursor-pointer">
                  Apply 10% price increase after 50% sold
                </label>
                <p className="text-xs text-gray-400 italic">
                  Standard practice: Increase prices as project sells out
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Returns */}
      {hasData && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Development Returns</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ResultRow label="Gross Development Value (GDV)" value={`€${fmtEU(totalGDV)}`} />
              <ResultRow label="Total Development Cost (TDC)" value={`€${fmtEU(TDC)}`} />
              <ResultRow label="Total Equity Required" value={`€${fmtEU(totalEquity)}`} />
              <ResultRow label="Total Loan Required" value={`€${fmtEU(totalLoan)}`} />
              <ResultRow label="Total Interest Cost" value={`€${fmtEU(totalInterest)}`} />
              <ResultRow label="Línea de Avales Cost" value={`€${fmtEU(av)}`} />
              <ResultRow label="Total Sales Costs (VAT incl)" value={`€${fmtEU(totalSalesCosts)}`} />
            </div>
            <div>
              <ResultRow label="Gross Profit" value={`€${fmtEU(grossProfit)}`} />
              <ResultRow label="Net Profit After Tax" value={`€${fmtEU(netProfit)}`} />
              <ResultRow label="Profit on Cost (PoC)" value={fmtPct(PoC)} />
              <ResultRow label="Equity Multiple" value={`${equityMultiple.toFixed(2)}x`} />
              <ResultRow label="Developer's IRR" value={irrValue !== null ? fmtPct(irrValue) : '—'} />
              <ResultRow label="GDV / TDC Ratio"
                value={gdvTdcRatio > 0 ? gdvTdcRatio.toFixed(2) : '—'}
                color={ratioColor} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── SINGLE UNIT CALCULATOR ───────────────────────────────
function SingleUnit() {
  const [price, setPrice] = useState('')
  const [constructionBudget, setConstructionBudget] = useState('')
  const [size, setSize] = useState('')
  const [landCost, setLandCost] = useState('')
  const [softCostsPct, setSoftCostsPct] = useState('')
  const [contingencyPct, setContingencyPct] = useState('')
  const [ltcPct, setLtcPct] = useState('')
  const [loanRate, setLoanRate] = useState('')
  const [loanFee, setLoanFee] = useState('')
  const [constructionMonths, setConstructionMonths] = useState('')
  const [selloutMonths, setSelloutMonths] = useState('')
  const [salesCommission, setSalesCommission] = useState('')
  const [marketingPct, setMarketingPct] = useState('')
  const [cgTax, setCgTax] = useState('0.25')

  const p = parseEU(price)
  const cb = parseEU(constructionBudget)
  const sz = parseEU(size)
  const lc = parseEU(landCost)
  const sc = parseEU(softCostsPct) / 100
  const cp = parseEU(contingencyPct) / 100
  const ltc = parseEU(ltcPct) / 100
  const lr = parseEU(loanRate) / 100
  const lf = parseEU(loanFee) / 100
  const cm = parseEU(constructionMonths)
  const sm = parseEU(selloutMonths)
  const scp = parseEU(salesCommission) / 100
  const mp = parseEU(marketingPct) / 100
  const tax = parseFloat(cgTax)

  const costPerM2 = sz > 0 ? cb / sz : 0
  const totalGDV = p
  const softCosts = cb * sc
  const contingency = cb * cp
  const TDC = lc + cb + softCosts + contingency
  const totalLoan = TDC * ltc
  const totalEquity = TDC - totalLoan
  const loanFeeCost = totalLoan * lf

  let totalInterest = 0
  const monthlyLoanDraw = cm > 0 ? totalLoan / cm : 0
  for (let month = 1; month <= cm; month++) {
    totalInterest += (monthlyLoanDraw * month) * (lr / 12)
  }

  const salesCommVAT = totalGDV * scp * 1.21
  const legalMktVAT = totalGDV * mp * 1.21
  const totalSalesCosts = salesCommVAT + legalMktVAT
  const totalCostsWithFin = TDC + loanFeeCost + totalInterest
  const grossProfit = totalGDV - totalCostsWithFin - totalSalesCosts
  const cgTaxVal = Math.max(0, grossProfit) * tax
  const netProfit = grossProfit - cgTaxVal
  const PoC = TDC > 0 ? grossProfit / TDC : 0
  const equityMultiple = totalEquity > 0 ? (totalEquity + netProfit) / totalEquity : 0
  const gdvTdcRatio = TDC > 0 ? totalGDV / TDC : 0

  // IRR
  const cfs: number[] = []
  const monthlyEquityDraw = cm > 0 ? -totalEquity / cm : 0
  for (let m = 0; m < cm; m++) cfs.push(monthlyEquityDraw)
  for (let m = 0; m < sm; m++) {
    if (m === sm - 1) {
      cfs.push(totalGDV - totalSalesCosts - cgTaxVal - totalLoan)
    } else {
      cfs.push(0)
    }
  }
  const irrValue = irrCalc(cfs)
  const ratioColor = gdvTdcRatio >= 1.20 ? '#059669' : gdvTdcRatio >= 1.10 ? '#2563eb' : '#dc2626'
  const hasData = p > 0 && cb > 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Project Overview */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Project Overview</h3>
          <div className="flex flex-col gap-3">
            <Field label="Property Selling Price (net), €">
              <input type="text" placeholder="850.000" value={price}
                onChange={e => setPrice(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Construction Budget (Total), €">
              <input type="text" placeholder="450.000" value={constructionBudget}
                onChange={e => setConstructionBudget(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Total Buildable Area, m²">
              <input type="text" placeholder="250" value={size}
                onChange={e => setSize(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Land / Plot Cost, €">
              <input type="text" placeholder="200.000" value={landCost}
                onChange={e => setLandCost(e.target.value)} className={inputCls} />
            </Field>
            <IndicatorBox label="Construction Cost per m²"
              value={costPerM2 > 0 ? `€${fmtEU(costPerM2)}` : '—'}
              note="Calculated from total budget" />
          </div>
        </div>

        {/* Cost Assumptions */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Cost Assumptions</h3>
          <div className="flex flex-col gap-3">
            <Field label="Soft Costs, %" note="Architect, permits, legal, project management">
              <input type="text" placeholder="25" value={softCostsPct}
                onChange={e => setSoftCostsPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Contingency, %">
              <input type="text" placeholder="10" value={contingencyPct}
                onChange={e => setContingencyPct(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Financing */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Financing & Timeline</h3>
          <div className="flex flex-col gap-3">
            <Field label="Construction Loan LTC, %">
              <input type="text" placeholder="60" value={ltcPct}
                onChange={e => setLtcPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Loan Interest Rate, % p.a.">
              <input type="text" placeholder="6" value={loanRate}
                onChange={e => setLoanRate(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Loan Arrangement Fee, %">
              <input type="text" placeholder="1" value={loanFee}
                onChange={e => setLoanFee(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Construction Period (months)">
              <input type="text" placeholder="6" value={constructionMonths}
                onChange={e => setConstructionMonths(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </div>

        {/* Sales & Exit */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Sales & Exit</h3>
          <div className="flex flex-col gap-3">
            <Field label="Sell-Out Period (months)">
              <input type="text" placeholder="3" value={selloutMonths}
                onChange={e => setSelloutMonths(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Sales Commission, %" note="Includes VAT (21%)">
              <input type="text" placeholder="5" value={salesCommission}
                onChange={e => setSalesCommission(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Legal & Marketing Costs, %" note="Includes VAT (21%)">
              <input type="text" placeholder="2" value={marketingPct}
                onChange={e => setMarketingPct(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Capital Gains Tax Rate">
              <select value={cgTax} onChange={e => setCgTax(e.target.value)} className={selectCls}>
                <option value="0.25">Spanish LLC — 25%</option>
                <option value="0.19">Non-resident EU — 19%</option>
                <option value="0.24">Non-resident non-EU — 24%</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      {/* Returns */}
      {hasData && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-gray-800 font-semibold mb-4">Development Returns</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ResultRow label="Gross Development Value (GDV)" value={`€${fmtEU(totalGDV)}`} />
              <ResultRow label="Total Development Cost (TDC)" value={`€${fmtEU(TDC)}`} />
              <ResultRow label="Total Equity Required" value={`€${fmtEU(totalEquity)}`} />
              <ResultRow label="Total Loan Required" value={`€${fmtEU(totalLoan)}`} />
              <ResultRow label="Total Interest Cost" value={`€${fmtEU(totalInterest)}`} />
              <ResultRow label="Total Sales Costs (VAT incl)" value={`€${fmtEU(totalSalesCosts)}`} />
            </div>
            <div>
              <ResultRow label="Gross Profit" value={`€${fmtEU(grossProfit)}`} />
              <ResultRow label="Net Profit After Tax" value={`€${fmtEU(netProfit)}`} />
              <ResultRow label="Profit on Cost (PoC)" value={fmtPct(PoC)} />
              <ResultRow label="Equity Multiple" value={`${equityMultiple.toFixed(2)}x`} />
              <ResultRow label="Developer's IRR" value={irrValue !== null ? fmtPct(irrValue) : '—'} />
              <ResultRow label="GDV / TDC Ratio"
                value={gdvTdcRatio > 0 ? gdvTdcRatio.toFixed(2) : '—'}
                color={ratioColor} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── PAGE ──────────────────────────────────────────────────
export default function DevelopCalculators() {
  const [tab, setTab] = useState<'multi' | 'single'>('multi')

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory/calculators" style={{ color: '#0335ff' }} className="text-sm">
            ← Calculators
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Develop</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Development Calculators</h1>
        <p className="text-gray-400 text-sm mb-6">
          GDV, TDC, profit on cost, equity multiple and IRR for development projects
        </p>

        <div className="flex gap-3 mb-6">
          <button onClick={() => setTab('multi')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'multi'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            Multi-Unit
          </button>
          <button onClick={() => setTab('single')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'single'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            Single Unit
          </button>
        </div>

        {tab === 'multi' && <MultiUnit />}
        {tab === 'single' && <SingleUnit />}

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
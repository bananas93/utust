'use client'
import { useState } from 'react'
import Link from 'next/link'

// ── HELPERS ──────────────────────────────────────────────
function parseEU(v: string): number {
  if (!v) return 0
  return parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0
}
function fmtEU(n: number): string {
  return (isFinite(n) ? n : 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  })
}
function monthlyPayment(P: number, r: number, yrs: number): number {
  r = r / 100 / 12
  const n = yrs * 12
  return P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

// ── ROW COMPONENT ────────────────────────────────────────
function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
      <span className={`text-sm ${bold ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>{label}</span>
      <span className={`text-sm font-medium ${bold ? '' : 'text-gray-700'}`}
        style={bold ? { color: '#0335ff' } : {}}>{value}</span>
    </div>
  )
}

// ── FIELD COMPONENT ──────────────────────────────────────
function Field({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
      {children}
      {note && <p className="text-xs text-gray-400 italic mt-1">{note}</p>}
    </div>
  )
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
const disabledCls = "w-full border border-gray-100 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400"

// ── NEW DEVELOPMENT CALCULATOR ───────────────────────────
function NewDevelopment() {
  const [price, setPrice] = useState('')
  const [financing, setFinancing] = useState('no')
  const [buyingAs, setBuyingAs] = useState('natural')
  const [rateType, setRateType] = useState('fixed')
  const [rate, setRate] = useState('3,85')
  const [euribor, setEuribor] = useState('')
  const [spread, setSpread] = useState('')
  const [sliderVal, setSliderVal] = useState(0)
  const [downPct, setDownPct] = useState(30)
  const [years, setYears] = useState(20)

  const p = parseFloat(price) || 0
  const finYes = financing === 'yes'

  // Costs
  const vat = p * 0.10
  const ajd = p * 0.012
  const notary = p * 0.01
  const legalRate = finYes ? 0.017 * 1.21 : 0.012 * 1.21
  const legal = p * legalRate
  const mortConst = finYes ? (buyingAs === 'llc' ? p * 0.03 : 1000) : 0
const misc = 0
const totalCosts = vat + ajd + notary + legal + mortConst
  const finalTotal = p + totalCosts

  // Financing
  const loanVal = p * (1 - downPct / 100)
  const effectiveRate = rateType === 'fixed'
      ? parseEU(rate)
    : (parseEU(euribor) + parseEU(spread))
  const monthly = finYes && loanVal && effectiveRate
    ? monthlyPayment(loanVal, effectiveRate, years) : 0

  const baseRate = rateType === 'variable' ? (parseEU(euribor) + parseEU(spread)) : 0
  const sensDeltas = [-1, sliderVal, 1]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Purchase Costs */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Purchase Costs</h3>
        <div className="flex flex-col gap-3 mb-4">
          <Field label="Property Price, €">
            <input type="number" placeholder="500000" value={price}
              onChange={e => setPrice(e.target.value)} className={inputCls} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="VAT (IVA), %">
              <input value="10,00" disabled className={disabledCls} />
            </Field>
            <Field label="Stamp Duty (AJD), %">
              <input value="1,20" disabled className={disabledCls} />
            </Field>
            <Field label="Notary & Registry, %">
              <input value="1,00" disabled className={disabledCls} />
            </Field>
          </div>
        </div>
        {p > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <Row label="VAT on New Development" value={`€${fmtEU(vat)}`} />
            <Row label="AJD / Stamp Duty (Andalucía)" value={`€${fmtEU(ajd)}`} />
            <Row label="Notary & Registry Fees" value={`€${fmtEU(notary)}`} />
            <Row label="Legal Fees (VAT included)" value={`€${fmtEU(legal)}`} />
            {finYes && <Row label="Mortgage Constitution Expenses" value={`€${fmtEU(mortConst + misc)}`} />}
            <Row label="Total Costs" value={`€${fmtEU(totalCosts)}`} bold />
            <div className="mt-2 pt-2 border-t border-gray-100">
              <Row label="Final Total" value={`€${fmtEU(finalTotal)}`} bold />
            </div>
          </div>
        )}
      </div>

      {/* Financing */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Financing</h3>
        <div className="flex flex-col gap-3">
          <Field label="Financing Required?">
            <select value={financing} onChange={e => setFinancing(e.target.value)} className={inputCls}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </Field>
          <Field label="Buying as" note="Max LTV: Natural Person 70% · Spanish LLC 50%">
            <select value={buyingAs} onChange={e => setBuyingAs(e.target.value)} className={inputCls}>
              <option value="natural">Natural / Physical Person</option>
              <option value="llc">Spanish LLC (SL)</option>
            </select>
          </Field>
          {finYes && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Down Payment, %" note={`Min ${buyingAs === 'natural' ? 30 : 50}%`}>
                  <input type="number" value={downPct}
                    onChange={e => setDownPct(parseFloat(e.target.value) || 30)}
                    className={inputCls} />
                </Field>
                <Field label="Interest Type">
                  <select value={rateType} onChange={e => setRateType(e.target.value)} className={inputCls}>
                    <option value="fixed">Fixed</option>
                    <option value="variable">Variable (Euribor + Spread)</option>
                  </select>
                </Field>
                <Field label="Duration (years)" note={`Max ${buyingAs === 'natural' ? 20 : 15} yrs`}>
                  <input type="number" value={years}
                    onChange={e => setYears(parseFloat(e.target.value) || 20)}
                    className={inputCls} />
                </Field>
              </div>

              {rateType === 'fixed' ? (
                <Field label="Interest Rate, %">
                  <input type="text" value={rate}
    onChange={e => setRate(e.target.value)} className={inputCls} />
                </Field>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Euribor, %">
                    <input type="text" placeholder="3,20" value={euribor}
                      onChange={e => setEuribor(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Spread, %">
                    <input type="text" placeholder="0,99" value={spread}
                      onChange={e => setSpread(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Total Rate, %">
                    <input value={fmtEU(parseEU(euribor) + parseEU(spread))} disabled className={disabledCls} />
                  </Field>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Field label="Principal, €">
                  <input value={p ? `€${fmtEU(loanVal)}` : ''} disabled className={disabledCls} />
                </Field>
                <Field label="Monthly Repayment, €">
                  <input value={monthly ? `€${fmtEU(monthly)}` : ''} disabled className={disabledCls} />
                </Field>
              </div>

              {rateType === 'variable' && euribor && spread && (
                <div className="border border-gray-100 rounded-xl p-4 mt-2">
                  <p className="text-xs font-semibold text-gray-600 mb-3">Euribor Sensitivity Analysis</p>
                  <p className="text-xs text-gray-400 italic mb-3">Test rate changes on monthly payments</p>
                  <input type="range" min={-1} max={1} step={0.1} value={sliderVal}
                    onChange={e => setSliderVal(parseFloat(e.target.value))}
                    className="w-full mb-1 accent-blue-600" />
                  <div className="flex justify-between text-xs text-gray-400 mb-3">
                    <span>−1.00%</span><span>0</span><span>+1.00%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {sensDeltas.map((d, i) => {
                      const r = baseRate + d
                      const pay = monthlyPayment(loanVal, r, years)
                      const label = (d > 0 ? `+${d.toFixed(1)}` : d.toFixed(1)) + '%'
                      return (
                        <div key={i} className="text-center rounded-lg p-3 text-sm"
                          style={i === 1
                            ? { backgroundColor: '#EEF2FF', border: '1px solid #0335ff' }
                            : { backgroundColor: '#f9f9f9', border: '1px solid #eee' }}>
                          <strong className="block text-xs mb-1" style={{ color: '#0335ff' }}>{label}</strong>
                          {fmtEU(r)}%<br />€{fmtEU(pay)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── RESALE CALCULATOR ────────────────────────────────────
function Resale() {
  const [price, setPrice] = useState('')
  const [financing, setFinancing] = useState('no')
  const [buyingAs, setBuyingAs] = useState('natural')
  const [rateType, setRateType] = useState('fixed')
  const [rate, setRate] = useState('3,85')
  const [euribor, setEuribor] = useState('')
  const [spread, setSpread] = useState('')
  const [sliderVal, setSliderVal] = useState(0)
  const [downPct, setDownPct] = useState(30)
  const [years, setYears] = useState(20)

  const p = parseFloat(price) || 0
  const finYes = financing === 'yes'

  // Costs
  const itp = p * 0.07
  const notary = p * 0.01
  const legalRate = finYes ? 0.017 * 1.21 : 0.012 * 1.21
  const legal = p * legalRate
  const mortConst = finYes ? (buyingAs === 'llc' ? p * 0.03 : 1000) : 0
  const misc = 0
  const totalCosts = itp + notary + legal + mortConst
  const finalTotal = p + totalCosts

  // Financing
  const loanVal = p * (1 - downPct / 100)
  const effectiveRate = rateType === 'fixed'
      ? parseEU(rate)
    : (parseEU(euribor) + parseEU(spread))
  const monthly = finYes && loanVal && effectiveRate
    ? monthlyPayment(loanVal, effectiveRate, years) : 0

  const baseRate = rateType === 'variable' ? (parseEU(euribor) + parseEU(spread)) : 0
  const sensDeltas = [-1, sliderVal, 1]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Purchase Costs */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Purchase Costs</h3>
        <div className="flex flex-col gap-3 mb-4">
          <Field label="Property Price, €">
            <input type="number" placeholder="400000" value={price}
              onChange={e => setPrice(e.target.value)} className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Transfer Tax (ITP), %">
              <input value="7,00" disabled className={disabledCls} />
            </Field>
            <Field label="Notary & Registry, %">
              <input value="1,00" disabled className={disabledCls} />
            </Field>
          </div>
        </div>
        {p > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <Row label="Transfer Tax (ITP)" value={`€${fmtEU(itp)}`} />
            <Row label="Notary & Registry Fees" value={`€${fmtEU(notary)}`} />
            <Row label="Legal Fees (VAT included)" value={`€${fmtEU(legal)}`} />
            {finYes && <Row label="Mortgage Constitution Expenses" value={`€${fmtEU(mortConst + misc)}`} />}
            <Row label="Total Costs" value={`€${fmtEU(totalCosts)}`} bold />
            <div className="mt-2 pt-2 border-t border-gray-100">
              <Row label="Final Total" value={`€${fmtEU(finalTotal)}`} bold />
            </div>
          </div>
        )}
      </div>

      {/* Financing */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-gray-800 font-semibold mb-4">Financing</h3>
        <div className="flex flex-col gap-3">
          <Field label="Financing Required?">
            <select value={financing} onChange={e => setFinancing(e.target.value)} className={inputCls}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </Field>
          <Field label="Buying as" note="Max LTV: Natural Person 70% · Spanish LLC 50%">
            <select value={buyingAs} onChange={e => setBuyingAs(e.target.value)} className={inputCls}>
              <option value="natural">Natural / Physical Person</option>
              <option value="llc">Spanish LLC (SL)</option>
            </select>
          </Field>
          {finYes && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Down Payment, %" note={`Min ${buyingAs === 'natural' ? 30 : 50}%`}>
                  <input type="number" value={downPct}
                    onChange={e => setDownPct(parseFloat(e.target.value) || 30)}
                    className={inputCls} />
                </Field>
                <Field label="Interest Type">
                  <select value={rateType} onChange={e => setRateType(e.target.value)} className={inputCls}>
                    <option value="fixed">Fixed</option>
                    <option value="variable">Variable (Euribor + Spread)</option>
                  </select>
                </Field>
                <Field label="Duration (years)" note={`Max ${buyingAs === 'natural' ? 20 : 15} yrs`}>
                  <input type="number" value={years}
                    onChange={e => setYears(parseFloat(e.target.value) || 20)}
                    className={inputCls} />
                </Field>
              </div>

              {rateType === 'fixed' ? (
                <Field label="Interest Rate, %">
                  <input type="text" value={rate}
    onChange={e => setRate(e.target.value)} className={inputCls} />
                </Field>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Euribor, %">
                    <input type="text" placeholder="3,20" value={euribor}
                      onChange={e => setEuribor(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Spread, %">
                    <input type="text" placeholder="0,99" value={spread}
                      onChange={e => setSpread(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Total Rate, %">
                    <input value={fmtEU(parseEU(euribor) + parseEU(spread))} disabled className={disabledCls} />
                  </Field>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Field label="Principal, €">
                  <input value={p ? `€${fmtEU(loanVal)}` : ''} disabled className={disabledCls} />
                </Field>
                <Field label="Monthly Repayment, €">
                  <input value={monthly ? `€${fmtEU(monthly)}` : ''} disabled className={disabledCls} />
                </Field>
              </div>

              {rateType === 'variable' && euribor && spread && (
                <div className="border border-gray-100 rounded-xl p-4 mt-2">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Euribor Sensitivity Analysis</p>
                  <p className="text-xs text-gray-400 italic mb-3">Test rate changes on monthly payments</p>
                  <input type="range" min={-1} max={1} step={0.1} value={sliderVal}
                    onChange={e => setSliderVal(parseFloat(e.target.value))}
                    className="w-full mb-1 accent-blue-600" />
                  <div className="flex justify-between text-xs text-gray-400 mb-3">
                    <span>−1.00%</span><span>0</span><span>+1.00%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {sensDeltas.map((d, i) => {
                      const r = baseRate + d
                      const pay = monthlyPayment(loanVal, r, years)
                      const label = (d > 0 ? `+${d.toFixed(1)}` : d.toFixed(1)) + '%'
                      return (
                        <div key={i} className="text-center rounded-lg p-3 text-sm"
                          style={i === 1
                            ? { backgroundColor: '#EEF2FF', border: '1px solid #0335ff' }
                            : { backgroundColor: '#f9f9f9', border: '1px solid #eee' }}>
                          <strong className="block text-xs mb-1" style={{ color: '#0335ff' }}>{label}</strong>
                          {fmtEU(r)}%<br />€{fmtEU(pay)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── PAGE ──────────────────────────────────────────────────
export default function AcquireCalculators() {
  const [tab, setTab] = useState<'newdev' | 'resale'>('newdev')

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory/calculators" style={{ color: '#0335ff' }} className="text-sm">
            ← Calculators
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Acquire</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Acquisition Calculators</h1>
        <p className="text-gray-400 text-sm mb-6">Purchase costs and financing for Spanish property</p>

        <div className="flex gap-3 mb-6">
          <button onClick={() => setTab('newdev')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'newdev'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            New Development
          </button>
          <button onClick={() => setTab('resale')}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            style={tab === 'resale'
              ? { backgroundColor: '#0335ff', color: 'white' }
              : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }}>
            Resale
          </button>
          <button disabled
            className="px-5 py-2 rounded-lg text-sm font-medium border border-dashed border-gray-200 text-gray-300 cursor-not-allowed">
            Bulk / Portfolio
          </button>
        </div>

        {tab === 'newdev' && <NewDevelopment />}
        {tab === 'resale' && <Resale />}

        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-gray-600">Disclaimer:</strong> This tool is for informational purposes only
            and does not constitute legal or financial advice. Calculations are estimates and may not reflect
            actual financing terms. For personalised assistance, contact us at{' '}
            <a href="mailto:contact@utrust.es" style={{ color: '#0335ff' }}>contact@utrust.es</a>.
          </p>
        </div>
      </div>
    </main>
  )
}
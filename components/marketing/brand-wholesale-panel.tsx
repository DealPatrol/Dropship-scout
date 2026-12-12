'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { BRANDS, brandMargin, brandResearchLinks, outreachEmail } from '@/lib/marketing/brand-wholesale'

type Status = 'To apply' | 'Applied' | 'Approved' | 'Denied' | 'Ordered'
const STATUSES: Status[] = ['To apply', 'Applied', 'Approved', 'Denied', 'Ordered']
const KEY = 'ds-brand-tracker'

const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener('storage', cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', cb)
  }
}
function readRaw() {
  try {
    return window.localStorage.getItem(KEY) ?? '{}'
  } catch {
    return '{}'
  }
}
function save(next: Record<string, Status>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage off */
  }
  listeners.forEach(cb => cb())
}

const num = (v: string) => {
  const n = Number(v.replace(/[$,%\s]/g, ''))
  return Number.isFinite(n) ? n : 0
}
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export function BrandWholesalePanel() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '{}')
  const tracker = useMemo<Record<string, Status>>(() => {
    try {
      return JSON.parse(raw)
    } catch {
      return {}
    }
  }, [raw])
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [cost, setCost] = useState('12')
  const [price, setPrice] = useState('29.99')
  const [referral, setReferral] = useState('15')
  const [fee, setFee] = useState('5.50')
  const [inbound, setInbound] = useState('0.75')
  const [emailBrand, setEmailBrand] = useState('OXO')
  const [company, setCompany] = useState('')
  const [name, setName] = useState('')
  const [channels, setChannels] = useState('Amazon and eBay')
  const [state, setState] = useState('')

  const categories = Array.from(new Set(BRANDS.map(b => b.category)))
  const list = BRANDS.filter(b => (!category || b.category === category) && (!query || b.name.toLowerCase().includes(query.toLowerCase())))
  const m = brandMargin({ unitCost: num(cost), sellPrice: num(price), referralPct: num(referral), fulfillmentFee: num(fee), inboundPerUnit: num(inbound) })
  const tracked = Object.keys(tracker)
  const email = outreachEmail({ brand: emailBrand, company, name, channels, state })

  return (
    <div className="mt-8 flex flex-col gap-10">
      <section aria-labelledby="bw-list">
        <h2 id="bw-list" className="text-2xl font-semibold">1. Pick brands to apply to</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input aria-label="Search brands" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search brands" className="flex-1 rounded-md border bg-background px-3 py-2 text-sm" />
          <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)} className="rounded-md border bg-background px-3 py-2 text-sm">
            <option value="">All categories</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Brand</th><th>Category</th><th>Research</th><th /></tr></thead>
            <tbody>
              {list.map(b => (
                <tr key={b.name} className="border-b align-top">
                  <td className="py-2 font-medium">{b.name}</td>
                  <td className="text-muted-foreground">{b.category}</td>
                  <td>
                    {brandResearchLinks(b.name).map((l, i) => (
                      <span key={l.label}>{i ? ' · ' : ''}<a href={l.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{l.label} ↗</a></span>
                    ))}
                  </td>
                  <td className="text-right">
                    {tracker[b.name] ? <span className="text-xs text-muted-foreground">Tracking</span> : (
                      <button type="button" onClick={() => save({ ...tracker, [b.name]: 'To apply' })} className="rounded-md border px-2 py-1 text-xs">+ Track</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="bw-track">
        <h2 id="bw-track" className="text-2xl font-semibold">2. Application tracker</h2>
        <p className="mt-2 text-sm text-muted-foreground">Apply to 20, expect a handful of yeses. Stays in this browser.</p>
        {tracked.length ? (
          <ul className="mt-4 flex flex-col gap-2">
            {tracked.map(brand => (
              <li key={brand} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm">
                <span className="font-medium">{brand}</span>
                <span className="flex items-center gap-2">
                  <select aria-label={'Status for ' + brand} value={tracker[brand]} onChange={e => save({ ...tracker, [brand]: e.target.value as Status })} className="rounded-md border bg-background px-2 py-1">
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button type="button" aria-label={'Remove ' + brand} onClick={() => { const next = { ...tracker }; delete next[brand]; save(next) }}>✕</button>
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-muted-foreground">Nothing tracked yet. Hit + Track on a brand above.</p>}
      </section>

      <section aria-labelledby="bw-margin">
        <h2 id="bw-margin" className="text-2xl font-semibold">3. Will the margin work?</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {([['Wholesale cost', cost, setCost], ['Sell price', price, setPrice], ['Referral fee %', referral, setReferral], ['Fulfillment fee', fee, setFee], ['Inbound per unit', inbound, setInbound]] as const).map(([label, value, set]) => (
            <label key={label} className="text-sm font-medium">{label}<input value={value} onChange={e => set(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-md border bg-background px-3 py-2" /></label>
          ))}
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border p-3"><dt className="text-sm text-muted-foreground">Profit per unit</dt><dd className="text-2xl font-semibold">{usd(m.profit)}</dd></div>
          <div className="rounded-md border p-3"><dt className="text-sm text-muted-foreground">ROI</dt><dd className="text-2xl font-semibold">{m.roi.toFixed(0)}%</dd></div>
          <div className="rounded-md border p-3"><dt className="text-sm text-muted-foreground">Margin</dt><dd className="text-2xl font-semibold">{m.margin.toFixed(0)}%</dd></div>
        </dl>
        <p className="mt-2 text-sm text-muted-foreground">Fees are what you enter. Check the marketplace&apos;s current fee page for your category.</p>
      </section>

      <section aria-labelledby="bw-email">
        <h2 id="bw-email" className="text-2xl font-semibold">4. Outreach email</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          <label className="text-sm font-medium">Brand<select value={emailBrand} onChange={e => setEmailBrand(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-2 py-2">{BRANDS.map(b => <option key={b.name}>{b.name}</option>)}</select></label>
          {([['Company', company, setCompany], ['Your name', name, setName], ['Where you sell', channels, setChannels], ['State', state, setState]] as const).map(([label, value, set]) => (
            <label key={label} className="text-sm font-medium">{label}<input value={value} onChange={e => set(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2" /></label>
          ))}
        </div>
        <pre className="mt-4 whitespace-pre-wrap rounded-md border bg-muted p-4 text-sm">{email}</pre>
        <button type="button" onClick={() => navigator.clipboard?.writeText(email)} className="mt-2 rounded-md border px-3 py-1 text-sm">Copy email</button>
      </section>
    </div>
  )
}

import { describe, expect, it } from 'vitest'
import { BRANDS, brandMargin, brandResearchLinks, outreachEmail } from '@/lib/marketing/brand-wholesale'

describe('brand wholesale finder', () => {
  it('has a unique brand list', () => {
    expect(new Set(BRANDS.map(b => b.name)).size).toBe(BRANDS.length)
    expect(BRANDS.length).toBeGreaterThanOrEqual(30)
  })
  it('computes margin after referral, fulfillment and inbound', () => {
    const m = brandMargin({ unitCost: 10, sellPrice: 30, referralPct: 15, fulfillmentFee: 5, inboundPerUnit: 1 })
    expect(m.referral).toBeCloseTo(4.5)
    expect(m.profit).toBeCloseTo(9.5)
    expect(m.roi).toBeCloseTo(86.36, 1)
  })
  it('builds research links and an email', () => {
    expect(brandResearchLinks('OXO')).toHaveLength(3)
    expect(outreachEmail({ brand: 'OXO', company: 'Acme', name: 'Cole', channels: 'Amazon', state: 'AL' })).toContain('carry OXO')
  })
})

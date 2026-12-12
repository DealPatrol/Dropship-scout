export const BRAND_WHOLESALE_PATH = '/tools/brand-wholesale-finder'
export const BRAND_WHOLESALE_TITLE = 'Brand wholesale finder: open accounts with name brands'
export const BRAND_WHOLESALE_DESCRIPTION =
  'A list of name brands resellers open wholesale accounts with, one-click research links for each brand’s wholesale application and authorized distributors, an application tracker, a margin calculator, and an outreach email.'

export interface Brand {
  name: string
  category: string
}

export const BRANDS: Brand[] = [
  ['Logitech', 'Electronics'], ['Anker', 'Electronics'], ['JBL', 'Electronics'], ['Belkin', 'Electronics'],
  ['Shark', 'Home appliances'], ['Bissell', 'Home appliances'], ['Hoover', 'Home appliances'],
  ['Ninja', 'Kitchen'], ['Instant Pot', 'Kitchen'], ['OXO', 'Kitchen'], ['Lodge', 'Kitchen'], ['KitchenAid', 'Kitchen'], ['Cuisinart', 'Kitchen'],
  ['Hydro Flask', 'Outdoor and drinkware'], ['Yeti', 'Outdoor and drinkware'], ['Stanley', 'Outdoor and drinkware'], ['Contigo', 'Outdoor and drinkware'], ['Coleman', 'Outdoor and drinkware'],
  ['Rubbermaid', 'Home'], ['Honeywell', 'Home'],
  ['Melissa & Doug', 'Toys'], ['LEGO', 'Toys'], ['Hasbro', 'Toys'], ['Crayola', 'Toys'],
  ["Burt's Bees", 'Beauty and personal care'], ['CeraVe', 'Beauty and personal care'], ['Philips Sonicare', 'Beauty and personal care'], ['Gillette', 'Beauty and personal care'],
  ['DeWalt', 'Tools'], ['Milwaukee', 'Tools'], ['Gorilla Glue', 'Tools'], ['WD-40', 'Tools'],
  ['KONG', 'Pet'], ['Nylabone', 'Pet'],
  ['Carhartt', 'Apparel'], ['Champion', 'Apparel'],
].map(([name, category]) => ({ name, category }))

const google = (q: string) => 'https://www.google.com/search?q=' + encodeURIComponent(q)

export function brandResearchLinks(brand: string) {
  return [
    { label: 'Wholesale application', url: google(brand + ' wholesale account application authorized reseller') },
    { label: 'Authorized distributors', url: google(brand + ' authorized distributor list') },
    { label: 'Amazon gating', url: google(brand + ' amazon brand restricted ungate') },
  ]
}

export interface MarginInput {
  unitCost: number
  sellPrice: number
  referralPct: number
  fulfillmentFee: number
  inboundPerUnit: number
}

export function brandMargin(input: MarginInput) {
  const referral = input.sellPrice * (input.referralPct / 100)
  const cost = input.unitCost + input.inboundPerUnit
  const profit = input.sellPrice - referral - input.fulfillmentFee - cost
  return {
    referral,
    profit,
    roi: cost > 0 ? (profit / cost) * 100 : 0,
    margin: input.sellPrice > 0 ? (profit / input.sellPrice) * 100 : 0,
  }
}

export function outreachEmail(o: { brand: string; company: string; name: string; channels: string; state: string }) {
  return [
    'Subject: Wholesale account inquiry: ' + (o.company || '[Your company]'),
    '',
    'Hi ' + o.brand + ' team,',
    '',
    "I run " + (o.company || '[Your company]') + ", a registered reseller based in " + (o.state || '[state]') + ". We sell on " + (o.channels || '[channels]') + " and want to carry " + o.brand + " as an authorized retailer.",
    '',
    'We follow MAP pricing, keep listings accurate to your brand guidelines, and can share our resale certificate, EIN, and references on request.',
    '',
    'Could you send your wholesale application, minimum opening order, and the name of an authorized distributor if you do not sell direct?',
    '',
    'Thank you,',
    (o.name || '[Your name]'),
  ].join('\n')
}

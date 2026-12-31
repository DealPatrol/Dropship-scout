// lib/product-link/extract.ts
// Reads a product's title, price, currency, image, brand and stock from the raw HTML of a product page.
// Sources, best first: schema.org Product JSON-LD, microdata, Open Graph product tags, then the page title.
//
// Idea credit: taehnkim/webxtract (MIT) extracts structured fields from raw HTML with no runtime
// dependencies. This file is written from scratch for Dropship Scout; no code was copied.

export type ProductSource = 'json-ld' | 'microdata' | 'open-graph' | 'shopify' | 'title'

export interface ExtractedProduct {
  url: string
  title: string | null
  price: number | null
  currency: string | null
  image: string | null
  brand: string | null
  availability: 'in_stock' | 'out_of_stock' | 'preorder' | null
  sku: string | null
  source: ProductSource | null
  /** Each field that was found, for the "how we read this" note. */
  found: string[]
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" }

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (whole, code: string) => {
    const lower = code.toLowerCase()
    if (lower.startsWith('#x')) return safeChar(parseInt(lower.slice(2), 16), whole)
    if (lower.startsWith('#')) return safeChar(parseInt(lower.slice(1), 10), whole)
    return ENTITIES[lower] ?? whole
  })
}

function safeChar(code: number, fallback: string) {
  return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : fallback
}

function clean(text: unknown, max = 200): string | null {
  if (typeof text !== 'string' && typeof text !== 'number') return null
  const value = decodeEntities(String(text)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return value ? value.slice(0, max) : null
}

/** "$1,299.99" / "1.299,99" / 24.5 -> number. Returns null for anything that is not a sane price. */
export function parsePrice(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 && raw < 1_000_000 ? Math.round(raw * 100) / 100 : null
  if (typeof raw !== 'string') return null
  let text = raw.replace(/[^\d.,]/g, '')
  if (!text) return null
  const lastComma = text.lastIndexOf(',')
  const lastDot = text.lastIndexOf('.')
  if (lastComma > lastDot) {
    // European style 1.299,99, or 1,299 with comma thousands.
    const decimals = text.length - lastComma - 1
    text = decimals === 3 && lastDot < 0 ? text.replace(/,/g, '') : text.replace(/\./g, '').replace(',', '.')
  } else {
    text = text.replace(/,/g, '')
  }
  const value = Number(text)
  return Number.isFinite(value) && value > 0 && value < 1_000_000 ? Math.round(value * 100) / 100 : null
}

function absolute(raw: unknown, base: string): string | null {
  const value = typeof raw === 'string' ? raw : Array.isArray(raw) ? raw.find(v => typeof v === 'string') : raw && typeof raw === 'object' ? (raw as { url?: unknown }).url : null
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(decodeEntities(value.trim()), base)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function availabilityOf(raw: unknown): ExtractedProduct['availability'] {
  const text = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (!text) return null
  if (text.includes('preorder') || text.includes('presale')) return 'preorder'
  if (text.includes('outofstock') || text.includes('out of stock') || text.includes('soldout') || text.includes('discontinued') || text === 'oos') return 'out_of_stock'
  if (text.includes('instock') || text.includes('in stock') || text.includes('limitedavailability') || text.includes('onlineonly')) return 'in_stock'
  return null
}

function typeIncludes(node: Record<string, unknown>, wanted: string) {
  const type = node['@type']
  const list = Array.isArray(type) ? type : [type]
  return list.some(t => typeof t === 'string' && t.toLowerCase() === wanted.toLowerCase())
}

/** Every JSON-LD object on the page, flattened through arrays and @graph. */
export function jsonLdNodes(html: string): Array<Record<string, unknown>> {
  const nodes: Array<Record<string, unknown>> = []
  const pattern = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
  for (const match of html.matchAll(pattern)) {
    let parsed: unknown
    try {
      parsed = JSON.parse(match[1].trim().replace(/^<!--|-->$/g, ''))
    } catch {
      continue
    }
    const stack = [parsed]
    while (stack.length && nodes.length < 200) {
      const next = stack.pop()
      if (Array.isArray(next)) stack.push(...next)
      else if (next && typeof next === 'object') {
        const obj = next as Record<string, unknown>
        nodes.push(obj)
        if (Array.isArray(obj['@graph'])) stack.push(...(obj['@graph'] as unknown[]))
        if (obj.mainEntity && typeof obj.mainEntity === 'object') stack.push(obj.mainEntity)
      }
    }
  }
  return nodes
}

function firstOffer(offers: unknown): Record<string, unknown> | null {
  const list = Array.isArray(offers) ? offers : offers ? [offers] : []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue
    const offer = raw as Record<string, unknown>
    if (typeIncludes(offer, 'AggregateOffer')) {
      if (offer.offers) {
        const inner = firstOffer(offer.offers)
        if (inner) return inner
      }
      return { ...offer, price: offer.lowPrice ?? offer.price }
    }
    return offer
  }
  return null
}

function fromJsonLd(html: string, url: string): Partial<ExtractedProduct> | null {
  const nodes = jsonLdNodes(html)
  const product = nodes.find(n => typeIncludes(n, 'Product') || typeIncludes(n, 'ProductGroup'))
  if (!product) return null
  let offer = firstOffer(product.offers)
  if (!offer && Array.isArray(product.hasVariant)) {
    const variant = (product.hasVariant as unknown[]).find(v => v && typeof v === 'object' && (v as Record<string, unknown>).offers) as Record<string, unknown> | undefined
    offer = variant ? firstOffer(variant.offers) : null
  }
  const spec = offer?.priceSpecification as Record<string, unknown> | undefined
  const brand = product.brand
  return {
    title: clean(product.name),
    price: parsePrice(offer?.price ?? spec?.price),
    currency: clean(offer?.priceCurrency ?? spec?.priceCurrency, 3)?.toUpperCase() ?? null,
    image: absolute(product.image, url),
    brand: clean(brand && typeof brand === 'object' ? (brand as { name?: unknown }).name : brand, 80),
    availability: availabilityOf(offer?.availability),
    sku: clean(product.sku ?? product.mpn ?? product.gtin13 ?? product.gtin, 60),
  }
}

function metaContent(html: string, keys: string[]): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase()
    if (!key || !keys.includes(key)) continue
    const content = /content\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1]
    if (content && content.trim()) return content
  }
  return null
}

function itempropValue(html: string, prop: string): string | null {
  const meta = metaContent(html, [prop])
  if (meta) return meta
  const tag = new RegExp(`<[^>]+itemprop\\s*=\\s*["']${prop}["'][^>]*>`, 'i').exec(html)?.[0]
  if (!tag) return null
  const attr = /(?:content|href|src)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]
  if (attr) return attr
  const after = html.slice(html.indexOf(tag) + tag.length, html.indexOf(tag) + tag.length + 200)
  return /^([^<]{1,120})/.exec(after)?.[1] ?? null
}

function fromMicrodata(html: string, url: string): Partial<ExtractedProduct> | null {
  if (!/itemtype\s*=\s*["']https?:\/\/schema\.org\/Product["']/i.test(html)) return null
  return {
    title: clean(itempropValue(html, 'name')),
    price: parsePrice(itempropValue(html, 'price')),
    currency: clean(itempropValue(html, 'pricecurrency') ?? itempropValue(html, 'priceCurrency'), 3)?.toUpperCase() ?? null,
    image: absolute(itempropValue(html, 'image'), url),
    brand: clean(itempropValue(html, 'brand'), 80),
    availability: availabilityOf(itempropValue(html, 'availability')),
    sku: clean(itempropValue(html, 'sku'), 60),
  }
}

function fromOpenGraph(html: string, url: string): Partial<ExtractedProduct> {
  return {
    title: clean(metaContent(html, ['og:title', 'twitter:title'])),
    price: parsePrice(metaContent(html, ['product:price:amount', 'og:price:amount', 'product:sale_price:amount', 'twitter:data1'])),
    currency: clean(metaContent(html, ['product:price:currency', 'og:price:currency', 'product:sale_price:currency']), 3)?.toUpperCase() ?? null,
    image: absolute(metaContent(html, ['og:image', 'og:image:secure_url', 'twitter:image']), url),
    brand: clean(metaContent(html, ['product:brand', 'og:brand']), 80),
    availability: availabilityOf(metaContent(html, ['product:availability', 'og:availability'])),
    sku: clean(metaContent(html, ['product:retailer_item_id']), 60),
  }
}

const FIELDS = ['title', 'price', 'currency', 'image', 'brand', 'availability', 'sku'] as const

export function extractProduct(html: string, url: string): ExtractedProduct {
  const capped = html.slice(0, 3_000_000)
  const layers: Array<[ProductSource, Partial<ExtractedProduct> | null]> = [
    ['json-ld', fromJsonLd(capped, url)],
    ['microdata', fromMicrodata(capped, url)],
    ['open-graph', fromOpenGraph(capped, url)],
    ['title', { title: clean(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(capped)?.[1]) }],
  ]
  const result: ExtractedProduct = { url, title: null, price: null, currency: null, image: null, brand: null, availability: null, sku: null, source: null, found: [] }
  for (const [source, layer] of layers) {
    if (!layer) continue
    for (const field of FIELDS) {
      const value = layer[field]
      if (result[field] == null && value != null) {
        ;(result as unknown as Record<string, unknown>)[field] = value
        result.found.push(field)
        if (field === 'price' && !result.source) result.source = source
      }
    }
  }
  if (!result.source && result.title) result.source = layers.find(([, l]) => l?.title)?.[0] ?? 'title'
  return result
}

/** Shopify stores answer /products/<handle>.js with prices in cents. Used when the HTML has no price. */
export function shopifyJsUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    const match = /^(.*\/products\/[^/?#]+)/.exec(parsed.pathname)
    if (!match) return null
    return `${parsed.origin}${match[1].replace(/\.(js|json)$/, '')}.js`
  } catch {
    return null
  }
}

export function mergeShopify(product: ExtractedProduct, json: unknown): ExtractedProduct {
  if (!json || typeof json !== 'object') return product
  const data = json as Record<string, unknown>
  const cents = typeof data.price === 'number' ? data.price : Number(data.price)
  const next = { ...product, found: [...product.found] }
  if (next.price == null && Number.isFinite(cents) && cents > 0) {
    next.price = Math.round(cents) / 100
    next.source = 'shopify'
    next.found.push('price')
  }
  if (!next.title && typeof data.title === 'string') {
    next.title = clean(data.title)
    next.found.push('title')
  }
  if (!next.brand && typeof data.vendor === 'string') {
    next.brand = clean(data.vendor, 80)
    next.found.push('brand')
  }
  if (!next.image && typeof data.featured_image === 'string') {
    next.image = absolute(data.featured_image, product.url)
    if (next.image) next.found.push('image')
  }
  if (!next.availability && typeof data.available === 'boolean') {
    next.availability = data.available ? 'in_stock' : 'out_of_stock'
    next.found.push('availability')
  }
  return next
}

/** Margin math for the checker: what is left at the page's price after a supplier cost and a card fee. */
export function quickMargin(sellPrice: number, supplierCost: number, cardPercent = 2.9, cardFlat = 0.3) {
  const fees = Math.round((sellPrice * (cardPercent / 100) + cardFlat) * 100) / 100
  const left = Math.round((sellPrice - supplierCost - fees) * 100) / 100
  const marginPercent = sellPrice > 0 ? Math.round((left / sellPrice) * 1000) / 10 : 0
  return { fees, left, marginPercent }
}

import { NextResponse } from 'next/server'
import { extractProduct, mergeShopify, shopifyJsUrl } from '@/lib/product-link/extract'
import { ProductLinkError, fetchPublicPage } from '@/lib/product-link/fetch'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const WINDOW_MS = 10 * 60 * 1000
const LIMIT = 20
const hits = new Map<string, number[]>()

function allow(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter(t => now - t < WINDOW_MS)
  if (recent.length >= LIMIT) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return true
}

function clientIp(request: Request) {
  return (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'
}

/** Free product link checker: reads a public product page and returns what it says about the product. */
export async function POST(request: Request) {
  if (!allow(clientIp(request))) {
    return NextResponse.json({ error: 'Too many checks. Wait a few minutes and try again.' }, { status: 429 })
  }
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null
  const url = typeof body?.url === 'string' ? body.url.trim().slice(0, 2000) : ''
  if (!url) return NextResponse.json({ error: 'Paste a product link.' }, { status: 400 })

  try {
    const page = await fetchPublicPage(url)
    if (page.status === 403 || page.status === 429 || page.status === 503) {
      return NextResponse.json({ error: 'That store blocks automated readers. Open the page and type the price into the profit calculator instead.' }, { status: 422 })
    }
    if (page.status >= 400) return NextResponse.json({ error: `The store answered with an error (${page.status}).` }, { status: 422 })
    if (page.contentType && !/html|xml/i.test(page.contentType)) {
      return NextResponse.json({ error: 'That link is not a web page.' }, { status: 422 })
    }
    let product = extractProduct(page.body, page.url)
    const jsUrl = product.price == null ? shopifyJsUrl(page.url) : null
    if (jsUrl) {
      const js = await fetchPublicPage(jsUrl, 'application/json').catch(() => null)
      if (js && js.status === 200) {
        try {
          product = mergeShopify(product, JSON.parse(js.body))
        } catch {
          // not a Shopify store
        }
      }
    }
    if (!product.title && product.price == null) {
      return NextResponse.json({ error: 'No product details were found on that page. Try the product page itself, not a search or category page.' }, { status: 422 })
    }
    return NextResponse.json({ product })
  } catch (error) {
    const message = error instanceof ProductLinkError ? error.message : 'Could not read that page.'
    return NextResponse.json({ error: message }, { status: 422 })
  }
}

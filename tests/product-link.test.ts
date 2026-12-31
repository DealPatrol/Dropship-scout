import { describe, expect, it } from 'vitest'
import { decodeEntities, extractProduct, jsonLdNodes, mergeShopify, parsePrice, quickMargin, shopifyJsUrl } from '@/lib/product-link/extract'
import { assertPublicUrl, isPrivateAddress } from '@/lib/product-link/fetch'
import { profitCalculatorLink } from '@/lib/marketing/product-link-checker'
import { marketingPaths } from '@/lib/marketing/paths'

const URL_ = 'https://shop.example/products/galaxy-projector'

describe('product link extraction', () => {
  it('reads schema.org Product JSON-LD inside @graph', () => {
    const html = `<html><head><title>Ignore me</title>
      <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Shop"},
      {"@type":"Product","name":"Galaxy Projector &amp; Speaker","image":["/img/a.jpg"],"brand":{"@type":"Brand","name":"Nebula"},"sku":"GP-1",
      "offers":{"@type":"Offer","price":"34.99","priceCurrency":"usd","availability":"https://schema.org/InStock"}}]}</script></head></html>`
    const p = extractProduct(html, URL_)
    expect(p.title).toBe('Galaxy Projector & Speaker')
    expect(p.price).toBe(34.99)
    expect(p.currency).toBe('USD')
    expect(p.image).toBe('https://shop.example/img/a.jpg')
    expect(p.brand).toBe('Nebula')
    expect(p.availability).toBe('in_stock')
    expect(p.sku).toBe('GP-1')
    expect(p.source).toBe('json-ld')
  })

  it('takes the low price from an AggregateOffer', () => {
    const html = `<script type="application/ld+json">[{"@type":["Product"],"name":"Mug","offers":{"@type":"AggregateOffer","lowPrice":12,"highPrice":20,"priceCurrency":"EUR"}}]</script>`
    const p = extractProduct(html, URL_)
    expect(p.price).toBe(12)
    expect(p.currency).toBe('EUR')
  })

  it('falls back to Open Graph product tags', () => {
    const html = `<meta property="og:title" content="Neck Fan"><meta property="product:price:amount" content="19.00">
      <meta property="product:price:currency" content="USD"><meta property="og:image" content="https://cdn.example/fan.jpg">`
    const p = extractProduct(html, URL_)
    expect(p.title).toBe('Neck Fan')
    expect(p.price).toBe(19)
    expect(p.source).toBe('open-graph')
  })

  it('reads microdata', () => {
    const html = `<div itemscope itemtype="https://schema.org/Product"><h1 itemprop="name">Pet Brush</h1>
      <span itemprop="price" content="9.50">$9.50</span><meta itemprop="priceCurrency" content="USD">
      <link itemprop="availability" href="https://schema.org/OutOfStock"></div>`
    const p = extractProduct(html, URL_)
    expect(p.title).toBe('Pet Brush')
    expect(p.price).toBe(9.5)
    expect(p.availability).toBe('out_of_stock')
    expect(p.source).toBe('microdata')
  })

  it('survives broken JSON-LD and keeps the page title', () => {
    const html = `<title>Only a title</title><script type="application/ld+json">{not json</script>`
    const p = extractProduct(html, URL_)
    expect(p.title).toBe('Only a title')
    expect(p.price).toBeNull()
    expect(jsonLdNodes(html)).toEqual([])
  })

  it('parses price formats', () => {
    expect(parsePrice('$1,299.99')).toBe(1299.99)
    expect(parsePrice('1.299,99 €')).toBe(1299.99)
    expect(parsePrice('1,299')).toBe(1299)
    expect(parsePrice('0')).toBeNull()
    expect(parsePrice('free')).toBeNull()
    expect(parsePrice(24.5)).toBe(24.5)
  })

  it('decodes entities safely', () => {
    expect(decodeEntities('A &amp; B &#39;C&#39; &#x26;')).toBe("A & B 'C' &")
  })

  it('merges a Shopify product file in cents', () => {
    expect(shopifyJsUrl('https://shop.example/collections/x/products/galaxy-projector?variant=1')).toBe('https://shop.example/collections/x/products/galaxy-projector.js')
    expect(shopifyJsUrl('https://shop.example/about')).toBeNull()
    const base = extractProduct('<title>T</title>', URL_)
    const merged = mergeShopify(base, { title: 'Galaxy', price: 2499, vendor: 'Nebula', available: true, featured_image: '//cdn.shopify.com/a.jpg' })
    expect(merged.price).toBe(24.99)
    expect(merged.source).toBe('shopify')
    expect(merged.brand).toBe('Nebula')
    expect(merged.image).toBe('https://cdn.shopify.com/a.jpg')
  })

  it('works out the quick margin', () => {
    const m = quickMargin(34.99, 8.4)
    expect(m.fees).toBe(1.31)
    expect(m.left).toBe(25.28)
    expect(m.marginPercent).toBe(72.2)
  })
})

describe('product link fetch guard', () => {
  it('blocks private and odd hosts', () => {
    expect(() => assertPublicUrl('http://localhost/x')).toThrow()
    expect(() => assertPublicUrl('https://127.0.0.1/x')).toThrow()
    expect(() => assertPublicUrl('https://10.0.0.5/')).toThrow()
    expect(() => assertPublicUrl('https://shop.example:8080/')).toThrow()
    expect(() => assertPublicUrl('https://user:pw@shop.example/')).toThrow()
    expect(() => assertPublicUrl('ftp://shop.example/')).toThrow()
    expect(() => assertPublicUrl('https://intranet/')).toThrow()
    expect(assertPublicUrl('https://shop.example/products/a').hostname).toBe('shop.example')
  })

  it('classifies addresses', () => {
    for (const ip of ['10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fd00::1', '::ffff:127.0.0.1']) {
      expect(isPrivateAddress(ip)).toBe(true)
    }
    expect(isPrivateAddress('93.184.216.34')).toBe(false)
    expect(isPrivateAddress('2606:4700::1111')).toBe(false)
  })
})

describe('product link checker page', () => {
  it('links into the profit calculator', () => {
    expect(profitCalculatorLink(34.99, '8.40')).toBe('/tools/dropshipping-profit-calculator?price=34.99&cost=8.40')
    expect(profitCalculatorLink(null, '')).toBe('/tools/dropshipping-profit-calculator')
  })

  it('is in the sitemap', () => {
    expect(marketingPaths().some(p => p.path === '/tools/product-link-checker')).toBe(true)
  })
})

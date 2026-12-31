'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { profitCalculatorLink } from '@/lib/marketing/product-link-checker'
import { quickMargin, type ExtractedProduct } from '@/lib/product-link/extract'

const AVAILABILITY: Record<string, string> = {
  in_stock: 'In stock',
  out_of_stock: 'Out of stock',
  preorder: 'Pre-order',
}

function money(value: number, currency: string | null) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency && /^[A-Z]{3}$/.test(currency) ? currency : 'USD' }).format(value)
  } catch {
    return `$${value.toFixed(2)}`
  }
}

export function ProductLinkChecker() {
  const [url, setUrl] = useState('')
  const [cost, setCost] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [product, setProduct] = useState<ExtractedProduct | null>(null)

  async function check(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setProduct(null)
    setLoading(true)
    try {
      const res = await fetch('/api/tools/product-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = (await res.json().catch(() => ({}))) as { product?: ExtractedProduct; error?: string }
      if (!res.ok || !data.product) setError(data.error || 'Could not read that page.')
      else setProduct(data.product)
    } catch {
      setError('Could not reach the checker. Try again in a minute.')
    } finally {
      setLoading(false)
    }
  }

  const supplierCost = Number(cost)
  const margin = product?.price != null && cost.trim() && Number.isFinite(supplierCost) && supplierCost >= 0 ? quickMargin(product.price, supplierCost) : null

  return (
    <section className="mt-8 rounded-xl border border-border bg-card p-6">
      <form onSubmit={check} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="product-url">Product page link</Label>
          <Input id="product-url" type="url" required inputMode="url" placeholder="https://store.example/products/led-galaxy-projector" value={url} onChange={e => setUrl(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="supplier-cost">Your supplier cost per unit, optional</Label>
          <Input id="supplier-cost" type="number" min="0" step="0.01" inputMode="decimal" placeholder="8.40" value={cost} onChange={e => setCost(e.target.value)} />
        </div>
        <div>
          <Button type="submit" disabled={loading}>{loading ? 'Reading the page…' : 'Check this product'}</Button>
        </div>
      </form>
      {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
      {product ? (
        <div className="mt-6 flex flex-col sm:flex-row gap-5">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt="" referrerPolicy="no-referrer" className="h-32 w-32 rounded-lg border border-border object-cover bg-background" />
          ) : null}
          <div className="flex-1">
            <h2 className="text-xl font-semibold">{product.title ?? 'Untitled product'}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Price on the page</dt>
              <dd className="font-medium">{product.price != null ? money(product.price, product.currency) : 'Not published'}</dd>
              {product.brand ? (<><dt className="text-muted-foreground">Brand</dt><dd>{product.brand}</dd></>) : null}
              {product.availability ? (<><dt className="text-muted-foreground">Stock</dt><dd>{AVAILABILITY[product.availability]}</dd></>) : null}
              {product.sku ? (<><dt className="text-muted-foreground">SKU</dt><dd>{product.sku}</dd></>) : null}
              {margin ? (
                <>
                  <dt className="text-muted-foreground">Left after cost and card fee</dt>
                  <dd className={margin.left < 0 ? 'font-semibold text-destructive' : 'font-semibold'}>
                    {money(margin.left, product.currency)} ({margin.marginPercent}%)
                  </dd>
                </>
              ) : null}
            </dl>
            {margin && margin.marginPercent < 15 ? (
              <p className="mt-3 text-sm text-muted-foreground">Under 15% before shipping and ads is thin. The launch workspace flags this for review.</p>
            ) : null}
            <p className="mt-3 text-xs text-muted-foreground">
              Read from {product.source === 'json-ld' ? 'the page’s product data' : product.source === 'shopify' ? 'the store’s public product file' : product.source === 'open-graph' ? 'the page’s sharing tags' : product.source === 'microdata' ? 'the page’s product markup' : 'the page title'} just now. Checkout price, variants and shipping can differ.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={profitCalculatorLink(product.price, cost)}><Button variant="outline">Run the full profit numbers</Button></Link>
              <Link href="/tools/dropshipping-supplier-comparison"><Button variant="outline">Compare supplier quotes</Button></Link>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

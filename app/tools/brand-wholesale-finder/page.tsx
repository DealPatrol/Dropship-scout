import type { Metadata } from 'next'
import Link from 'next/link'
import { BrandWholesalePanel } from '@/components/marketing/brand-wholesale-panel'
import { Breadcrumbs } from '@/components/marketing/breadcrumbs'
import { JsonLd } from '@/components/marketing/json-ld'
import { SignupCta } from '@/components/marketing/signup-cta'
import { SiteFrame } from '@/components/marketing/site-frame'
import { BRAND_WHOLESALE_DESCRIPTION, BRAND_WHOLESALE_PATH, BRAND_WHOLESALE_TITLE } from '@/lib/marketing/brand-wholesale'
import { breadcrumbJsonLd, jsonLdGraph, pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: BRAND_WHOLESALE_TITLE,
  description: BRAND_WHOLESALE_DESCRIPTION,
  path: BRAND_WHOLESALE_PATH,
})

export default function BrandWholesalePage() {
  const jsonLd = jsonLdGraph([
    {
      '@type': 'WebApplication',
      name: 'Brand wholesale finder',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: absoluteUrl(BRAND_WHOLESALE_PATH),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: BRAND_WHOLESALE_DESCRIPTION,
    },
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Research', path: '/research' },
      { name: 'Brand wholesale finder', path: BRAND_WHOLESALE_PATH },
    ]),
  ])
  return (
    <SiteFrame>
      <JsonLd data={jsonLd} />
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <Breadcrumbs items={[
          { name: 'Home', href: '/' },
          { name: 'Research', href: '/research' },
          { name: 'Brand wholesale finder', href: BRAND_WHOLESALE_PATH },
        ]} />
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance">Open wholesale accounts with name brands</h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Dropshipping no-name products fights on price. Name brands sell themselves, and many will open a wholesale account for a
          registered reseller. Pick brands, find the real application or distributor, track every application, and check the margin
          before you place an opening order.
        </p>
        <BrandWholesalePanel />
        <p className="mt-10 text-sm text-muted-foreground">
          Brands decide who they approve, and some restrict marketplace sales. Read each brand&apos;s reseller terms. Already have a supplier quote?{' '}
          <Link href="/tools/dropshipping-supplier-comparison" className="text-primary hover:underline">Compare two quotes</Link>.
        </p>
        <SignupCta
          location="brand-wholesale-finder"
          heading="Turn an approved brand into a launch"
          body="A free account keeps 3 launch workspaces with supplier notes, Dropship Scout's own margin check (card and platform fees, shipping, refunds, ads), and a campaign draft."
        />
      </article>
    </SiteFrame>
  )
}

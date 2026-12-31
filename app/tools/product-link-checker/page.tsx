import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/marketing/breadcrumbs'
import { JsonLd } from '@/components/marketing/json-ld'
import { ProductLinkChecker } from '@/components/marketing/product-link-checker'
import { SignupCta } from '@/components/marketing/signup-cta'
import { SiteFrame } from '@/components/marketing/site-frame'
import { PRO_MONTHLY_PRICE_USD } from '@/lib/billing'
import {
  PRODUCT_LINK_CHECKER_DESCRIPTION,
  PRODUCT_LINK_CHECKER_FAQS,
  PRODUCT_LINK_CHECKER_PATH,
  PRODUCT_LINK_CHECKER_TITLE,
} from '@/lib/marketing/product-link-checker'
import { breadcrumbJsonLd, faqPageJsonLd, jsonLdGraph, pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: PRODUCT_LINK_CHECKER_TITLE,
  description: PRODUCT_LINK_CHECKER_DESCRIPTION,
  path: PRODUCT_LINK_CHECKER_PATH,
})

export default function ProductLinkCheckerPage() {
  const faqs = PRODUCT_LINK_CHECKER_FAQS.map(item => ({ question: item.question, answer: item.answer }))
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Research', path: '/research' },
    { name: 'Product link checker', path: PRODUCT_LINK_CHECKER_PATH },
  ]
  const jsonLd = jsonLdGraph([
    {
      '@type': 'WebApplication',
      name: 'Product link checker',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: absoluteUrl(PRODUCT_LINK_CHECKER_PATH),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: 'Reads the title, price, image, brand and stock a product page publishes, then shows the margin at that price after your supplier cost.',
    },
    faqPageJsonLd(faqs),
    breadcrumbJsonLd(crumbs),
  ])

  return (
    <SiteFrame>
      <JsonLd data={jsonLd} />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <Breadcrumbs items={crumbs.map(c => ({ name: c.name, href: c.path }))} />
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance">Product link checker</h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Paste a competitor’s or supplier’s product page. See the price, title, image, brand and stock it publishes, then what is left at that price after your supplier cost. No account.
        </p>
        <ProductLinkChecker />
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Questions</h2>
          <div className="mt-6 flex flex-col gap-6">
            {faqs.map(item => (
              <article key={item.question}>
                <h3 className="text-lg font-semibold">{item.question}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
        <nav className="mt-10" aria-label="Related tools">
          <h2 className="text-lg font-semibold">Read next</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li><Link href="/tools/dropshipping-profit-calculator" className="text-primary hover:underline">Dropshipping profit calculator</Link></li>
            <li><Link href="/tools/dropshipping-supplier-comparison" className="text-primary hover:underline">Compare two supplier quotes</Link></li>
            <li><Link href="/research/idea-checker" className="text-primary hover:underline">Check a product idea</Link></li>
          </ul>
        </nav>
        <SignupCta
          location="product-link-checker"
          heading="Keep the products you check"
          body={`This page does not save anything. A free account keeps 3 launch workspaces with supplier notes, margin math, and a campaign draft. Pro is $${PRO_MONTHLY_PRICE_USD}/month, billed by Stripe, and raises that cap to 50.`}
        />
      </article>
    </SiteFrame>
  )
}

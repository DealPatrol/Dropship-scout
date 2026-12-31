import { GUIDES } from '@/lib/marketing/content'
import { allIntentPages } from '@/lib/marketing/intent'
import { seasonForDate } from '@/lib/marketing/public-catalog'

export interface MarketingPath {
  path: string
  priority: number
  changeFrequency: 'weekly' | 'monthly'
}

export function marketingPaths(now = new Date()): MarketingPath[] {
  const season = seasonForDate(now)
  const staticPaths: MarketingPath[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/pricing', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/research', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/research/preview', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/research/idea-checker', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/tools/dropshipping-profit-calculator', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/tools/dropshipping-supplier-comparison', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/tools/brand-wholesale-finder', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/tools/black-friday-discount-calculator', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/tools/weekend-cash-desk', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/tools/product-link-checker', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/launch-preview', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/faq', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/guides', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.4, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.4, changeFrequency: 'monthly' },
    { path: '/privacy', priority: 0.2, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.2, changeFrequency: 'monthly' },
  ]
  const research = allIntentPages().map(page => ({
    path: `/research/${page.slug}`,
    priority: page.season === season ? 0.85 : 0.7,
    changeFrequency: 'monthly' as const,
  }))
  const guides = GUIDES.map(guide => ({
    path: `/guides/${guide.slug}`,
    priority: 0.55,
    changeFrequency: 'monthly' as const,
  }))
  return [...staticPaths, ...research, ...guides]
}

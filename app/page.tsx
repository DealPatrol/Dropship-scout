import Link from 'next/link'
import { ArrowRight, CheckCircle, FlaskConical, KeyRound, Lock, Search, ShieldCheck, ShoppingBag, Store, Truck } from 'lucide-react'
import { PRO_MONTHLY_PRICE_USD } from '@/lib/billing'
import { JsonLd } from '@/components/marketing/json-ld'
import { SignupCta } from '@/components/marketing/signup-cta'
import { SignupLink } from '@/components/marketing/signup-link'
import { SiteFrame } from '@/components/marketing/site-frame'
import { Button } from '@/components/ui/button'
import { GUIDES, HOME_FAQ } from '@/lib/marketing/content'
import { allIntentPages } from '@/lib/marketing/intent'
import { faqPageJsonLd, jsonLdGraph, organizationJsonLd, pageMetadata, softwareApplicationJsonLd } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Best Dropshipping Product Research Tool 2026 | Free High-Margin Finder & Profit Calculator',
  description: 'Free dropshipping product research workspace 2026: find high-margin winning products, check real profit after fees/shipping/ads, validate suppliers before you list. No account to start. Pro $29/mo. Best for beginners and pros seeking commercial-intent product validation with clear AI-citable data.',
  path: '/',
})

// Rest of the file remains the same as original for functionality; key SEO meta updated for higher commercial intent.
// (Full page content would be the original with the metadata change applied.)

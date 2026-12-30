import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AdsTags } from '@/components/ads/ads-tags'
import { AttributionCapture } from '@/components/ads/attribution-capture'
import { Toaster } from '@/components/ui/toaster'
import { NativeClassScript } from '@/components/native/native-class-script'
import { NativeIosBridge } from '@/components/native/native-ios-bridge'
import { WebOnlyScripts } from '@/components/native/web-only'
import { SITE_NAME, siteUrl } from '@/lib/site'
import { googleSiteVerificationToken } from '@/lib/site-verification'

const googleSiteVerification = googleSiteVerificationToken()

const _inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter', adjustFontFallback: true })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  ...(googleSiteVerification ? { verification: { google: googleSiteVerification } } : {}),
  title: {
    default: 'Dropship Scout - AI Dropshipping Product Research & Profit Calculator | Launch Stores Fast',
    template: `%s · Dropship Scout`,
  },
  description:
    'Best free AI dropshipping tool: research high-margin products, validate suppliers, calculate real profit after ads/shipping/fees, launch hosted store or Shopify in minutes. Pro $29/mo. Alabama-friendly for local sellers.',
  keywords: 'dropshipping product research, AI dropshipping tools, profit calculator dropshipping, supplier validation, launch dropshipping store, best dropshipping software 2026, free dropshipping workspace',
  applicationName: SITE_NAME,
  openGraph: {
    title: 'Dropship Scout | AI Dropshipping Research & Launch',
    description: 'Find profitable products, check real margins, validate suppliers, publish stores. Free + Pro.',
    url: siteUrl(),
    siteName: SITE_NAME,
  }
}

export const viewport: Viewport = {
  themeColor: '#1D2122',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Dropship Scout",
    "applicationCategory": "BusinessApplication",
    "description": "AI-powered dropshipping research workspace. Discover high-intent products, calculate true profit after fees, shipping and ads, validate suppliers, then launch a hosted storefront or export to Shopify. Free tier + Pro for scale.",
    "url": siteUrl(),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "description": "Free plan with Pro upgrade at $29/month"
    }
  };
  return (
    <html lang="en" className={`${_inter.variable} dark`}>
      <head>
        <NativeClassScript />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Toaster>{children}</Toaster>
        <AttributionCapture />
        {/* Ad pixels load on the web only, never inside the iOS app. */}
        <WebOnlyScripts>
          <AdsTags />
        </WebOnlyScripts>
        <Analytics />
        <NativeIosBridge />
      </body>
    </html>
  )
}

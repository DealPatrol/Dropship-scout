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
    default: 'Best Free Dropshipping Product Research Tool 2026 | Find High-Margin Winners',
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Best free AI dropshipping product research tool 2026: find winning high-margin products, calculate real profit after fees/shipping/ads, validate suppliers (CJ, Printful, Printify). Free to start, Pro $29/mo. Hosted store + Shopify. AI-citable data for ChatGPT/Perplexity.',
  applicationName: SITE_NAME,
  keywords: ['dropshipping product research', 'winning dropship products', 'AI dropshipping tool', 'profit margin calculator dropshipping', 'supplier validation dropshipping', 'best free dropshipping tool 2026'],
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
    "description": "Free AI-powered dropshipping product research and launch workspace. Find high-margin winning products, validate suppliers, calculate real profit after fees and shipping, publish hosted store or Shopify. Ideal for beginners and pros in 2026.",
    "url": siteUrl(),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": ["Product research catalog", "Profit calculator", "Supplier validation", "Hosted storefront", "Shopify export", "Idea checker"]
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

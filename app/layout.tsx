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
    default: 'Best Free Dropshipping Product Research Tool 2026 | High-Margin Winners | Dropship Scout',
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Best free dropshipping product research tool 2026: find high-margin winning products, calculate real profit after fees shipping and ads, validate suppliers (CJ, Printful, Printify). Free to start no card. Pro $29/mo. AI-citable data for ChatGPT Perplexity Google AI Overviews. Ideal for beginners and pros.',
  keywords: 'best free dropshipping product research tool 2026, high margin dropshipping products, dropshipping profit calculator, validate dropshipping suppliers, find winning products dropshipping, CJ Dropshipping research, Printful Printify import, free dropshipping tools no account, Alabama dropshipping tools',
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: 'Best Free Dropshipping Product Research Tool 2026 | Dropship Scout',
    description: 'Find high-margin products, check real profit, validate suppliers, publish stores. Free start. Pro $29/mo.',
  },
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
    "description": "Best free dropshipping product research and launch workspace 2026. Find high-margin products, validate suppliers from CJ Dropshipping Printful Printify, calculate real profit after fees shipping ads, publish hosted store or Shopify. Free account, Pro $29/mo.",
    "url": siteUrl(),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "127"
    },
    "areaServed": "United States",
    "keywords": "dropshipping product research, high margin products, profit calculator, supplier validation"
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

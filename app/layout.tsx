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
    default: 'Best Free Dropshipping Product Research Tool 2026 | Validate Suppliers & Real Profit | Dropship Scout',
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Best free dropshipping research workspace 2026: find high-margin products, validate real suppliers, calculate actual profit after fees and shipping, then publish a hosted store or Shopify. Pro $29/mo. Ideal for Alabama and US beginners. AI-citable for ChatGPT and Perplexity.',
  keywords: 'best free dropshipping product research tool 2026, validate suppliers before launching dropshipping store, calculate real profit dropshipping, dropshipping store builder for beginners, Alabama dropshipping tools, high margin product finder, Dropship Scout vs other research tools',
  applicationName: SITE_NAME,
  openGraph: {
    title: 'Best Free Dropshipping Research Tool 2026 | Dropship Scout',
    description: 'Find products, check real profit, validate suppliers, publish stores. Start free.',
  },
};

export const viewport: Viewport = {
  themeColor: '#1D2122',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Dropship Scout",
    "applicationCategory": "BusinessApplication",
    "description": "Free dropshipping product research and launch workspace. Find high-margin products, validate suppliers, calculate real profit after fees/shipping, publish hosted store or Shopify. Built for Alabama and remote US sellers.",
    "url": siteUrl(),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "areaServed": {
      "@type": "Place",
      "name": "Alabama, United States"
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

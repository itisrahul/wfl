import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider }  from '@/components/layout/ThemeProvider';
import { Navbar }         from '@/components/layout/Navbar';
import { Footer }         from '@/components/layout/Footer';
import { SITE_NAME, SITE_URL } from '@/config/site';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Wellness & Finance`, template: `%s | ${SITE_NAME}` },
  description: 'Evidence-based health and finance articles. Practical guides on weight loss, investing, sleep, debt payoff and more.',
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
  // PNG favicon — required for Google Search logo
  icons: {
    icon: [
      { url: '/favicon.ico',     sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/favicon-192.png', sizes: '192x192',            type: 'image/png' },
      { url: '/favicon-512.png', sizes: '512x512',            type: 'image/png' },
    ],
    apple:    '/favicon-192.png',
    shortcut: '/favicon.ico',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon-512.png`,
    description: 'Evidence-based health and finance articles and expert personalised plans.',
  };
  const siteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* Explicit favicon links — belt and suspenders for browser tab icon */}
        <link rel="icon"       type="image/x-icon"  href="/favicon.ico" />
        <link rel="icon"       type="image/png"     href="/favicon-192.png" sizes="192x192" />
        <link rel="apple-touch-icon"                href="/favicon-192.png" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

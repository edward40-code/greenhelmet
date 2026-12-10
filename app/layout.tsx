import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { BASE_PATH, OG_IMAGES, SITE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name} · ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, locale: "ko_KR", type: "website", images: OG_IMAGES },
  twitter: { card: "summary_large_image", images: [OG_IMAGES[0].url] },
  icons: { icon: `${BASE_PATH}/icon.svg` },
  verification: {
    ...(SITE.verification.google ? { google: SITE.verification.google } : {}),
    ...(SITE.verification.naver ? { other: { "naver-site-verification": SITE.verification.naver } } : {}),
  },
  ...(SITE.adsense.client ? { other: { "google-adsense-account": SITE.adsense.client } } : {}),
};

export const viewport: Viewport = { themeColor: "#16242b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* 한글 전체 글리프를 가진 Pretendard (필요한 글자만 나눠 받는 dynamic subset) */}
        <link rel="alternate" type="application/rss+xml" title={SITE.name} href={`${SITE_URL}/rss.xml`} />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body className="m-0 min-h-screen">
        {children}
        {SITE.analytics.gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${SITE.analytics.gaId}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${SITE.analytics.gaId}');`}
            </Script>
          </>
        )}
        {SITE.adsense.client && SITE.adsense.serve && (
          <Script src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsense.client}`} strategy="afterInteractive" crossOrigin="anonymous" />
        )}
      </body>
    </html>
  );
}

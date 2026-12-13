import type { Metadata, Viewport } from "next";
import { Andika, JetBrains_Mono, Nunito } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SimpleAnalytics } from "@/components/analytics/SimpleAnalytics";
import { AccountSyncBootstrap } from "@/components/auth/AccountSyncBootstrap";
import { ProfilePickerHost } from "@/components/profiles/ProfilePickerHost";
import { SignInGate } from "@/components/auth/SignInGate";
import { PendingDeletionPrompt } from "@/components/auth/PendingDeletionPrompt";
import { MotionPrefRoot } from "@/components/motion/MotionControls";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { PaletteStyle } from "@/components/tokens/PaletteStyle";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@/config/brand";
import { UI_SURFACES } from "@/config/palette";
import { SEO_KEYWORDS, buildSiteJsonLd, getSiteUrl } from "@/config/site";
import "./globals.css";

const SITE_URL = getSiteUrl();

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
});

const andika = Andika({
  variable: "--font-andika",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${APP_NAME} — ${APP_TAGLINE}`,
    template: `%s · ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: SEO_KEYWORDS,
  category: "education",
  authors: [{ name: APP_NAME }],
  creator: APP_NAME,
  publisher: APP_NAME,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: APP_NAME,
    title: `${APP_NAME} — ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: UI_SURFACES.surface,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildSiteJsonLd(SITE_URL);
  return (
    <html
      lang="en-NG"
      className={`${nunito.variable} ${andika.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:border-2 focus:border-ink focus:bg-danfo focus:text-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs font-bold focus:uppercase focus:outline-2 focus:outline-offset-2 focus:outline-adire"
        >
          Skip to main content
        </a>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__sabiDeferredInstallPrompt=e;});window.addEventListener("appinstalled",function(){window.__sabiAppInstalled=true;window.__sabiDeferredInstallPrompt=null;});',
          }}
        />
        <PaletteStyle />
        <MotionPrefRoot>
          <ServiceWorkerRegister />
          <AccountSyncBootstrap />
          {children}
          <ProfilePickerHost />
          <SignInGate />
          <PendingDeletionPrompt />
        </MotionPrefRoot>
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
        {process.env.VERCEL_ENV === "production" ? <SimpleAnalytics /> : null}
      </body>
    </html>
  );
}

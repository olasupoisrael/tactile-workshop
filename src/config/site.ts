// src/config/site.ts
// Canonical production site URL, Google Search SEO metadata keywords, and
// structured JSON-LD helpers shared by layout.tsx, robots.ts, and sitemap.ts.

import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@/config/brand";

export const DEFAULT_PRODUCTION_SITE_URL = "https://sabimaths.app";

/**
 * The old address. next.config.ts sends every visit there to the new domain,
 * after public/move-out.html carries the learner's saved data across.
 */
export const LEGACY_SITE_HOST = "sabimaths.vercel.app";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  // The live site always names its own domain, whatever Vercel picks as the
  // project's production URL.
  if (process.env.VERCEL_ENV === "production") return DEFAULT_PRODUCTION_SITE_URL;

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  return DEFAULT_PRODUCTION_SITE_URL;
}

export const SEO_KEYWORDS: string[] = [
  "SabiMaths",
  "Nigerian maths app",
  "Nigerian maths learning platform",
  "NERDC mathematics curriculum",
  "Primary 1 to 6 maths Nigeria",
  "Common Entrance maths practice",
  "JSS 1 to 3 BECE maths",
  "SSS 1 to 3 WAEC maths",
  "WAEC Core Mathematics practice",
  "WAEC Further Mathematics practice",
  "Nigerian Pidgin maths",
  "Hausa Yoruba Igbo maths learning",
  "offline maths PWA Nigeria",
  "CBT mock exam WAEC maths",
  "free maths app for Nigerian students",
];

export function buildSiteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/#app`,
        name: APP_NAME,
        alternateName: `${APP_NAME} — ${APP_TAGLINE}`,
        url: siteUrl,
        description: APP_DESCRIPTION,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any (Web, Android, iOS PWA)",
        inLanguage: ["en-NG", "pcm", "ha", "yo", "ig"],
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NGN",
        },
        educationalLevel: [
          "Primary 1–3 (Lower Primary)",
          "Primary 4–6 (Upper Primary & Common Entrance)",
          "JSS 1–3 (BECE Junior Secondary)",
          "SSS 1–3 (WAEC Core & Further Mathematics)",
        ],
        audience: {
          "@type": "EducationalAudience",
          educationalRole: ["student", "parent", "teacher"],
        },
        featureList: [
          "8 inclusive everyday maths worlds mapped to NERDC P1–SSS",
          "Native Nigerian, British, and Global English voice support",
          "Instant guest play with cross-device account sync and offline PWA support",
          "Timed WAEC & BECE CBT exam hall with worked review",
          "Live Teacher Classrooms and WhatsApp homework drill links",
        ],
        image: `${siteUrl}/opengraph-image`,
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#org`,
        name: APP_NAME,
        url: siteUrl,
        logo: `${siteUrl}/icons/icon-512.png`,
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Does SabiMaths require sign-up or mobile data?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "You can start practising immediately with no sign-up, or create a free account anytime to sync your progress across phones and computers. It also works offline once visited.",
            },
          },
          {
            "@type": "Question",
            name: "Which Nigerian school classes does SabiMaths cover?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "SabiMaths covers Primary 1–3 Foundations, Primary 4–6 Common Entrance, JSS 1–3 BECE, and SSS 1–3 WAEC Core and Further Mathematics across 8 everyday worlds and ~126 interactive topics.",
            },
          },
          {
            "@type": "Question",
            name: "Can teachers and parents track student progress on SabiMaths?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Parents can open /parent and /report for mastery summaries, printable reports, and cross-device family account sync, while teachers can create free classrooms at /classroom and share WhatsApp homework links from /drill.",
            },
          },
        ],
      },
    ],
  };
}

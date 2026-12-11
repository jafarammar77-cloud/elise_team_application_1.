import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./globals.css";

// You MAY adjust the metadata and add fonts to match your design.
// NEVER next/font/google or a Google Fonts <link> — the build sandbox has no Google egress,
// so the fetch hangs at compile and the preview renders blank. To use a real typeface,
// install it from npm (`npm i @fontsource-variable/<name>`, then
// `import "@fontsource-variable/<name>";` above "./globals.css"), or self-host a .woff2
// via next/font/local. The zero-network stack in globals.css is the zero-install fallback.
//
// Keep this a STATIC export. The only way to learn the runtime origin here is
// `siteUrl()`, which reads request headers — and calling that from a layout opts
// EVERY route out of static generation. So there is no `metadataBase` or canonical
// in the starter; `sitemap.ts` and `robots.ts` already carry the absolute URLs.
// Give each page its own title, description and `openGraph` (title, description,
// images) in the page's own `metadata`.
export const metadata: Metadata = {
  title: "ELISE | Learn, Lead, Inspire",
  description: "Meet ELISE, a student team turning medical knowledge into meaningful action.",
  openGraph: { type: "website", siteName: "ELISE" },
  twitter: { card: "summary_large_image" },
};

// Set `lang` to the language the site's VISITORS read (and add `dir="rtl"` for
// Arabic, Hebrew, Persian or Urdu) — it is not always the language of the chat.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        {/* First stop in the tab order; visible only while focused. Point it at the
            id on each page's <main>. */}
        <a data-eid="sh_layout-1"
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-ring"
        >
          Skip to content
        </a>
        {children}
        {/* Imagine Make preview runtime — only active when framed by the editor. */}
        <Script
          src="https://cdn-chatly.vyro.ai/chatly-make/sites-script/make-preview-runtime.js"
          strategy="afterInteractive"
        />
        {/* Imagine preview heading override — only active when framed. */}
        <Script
          src="https://cdn-chatly.vyro.ai/chatly-make/sites-script/heading-override.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

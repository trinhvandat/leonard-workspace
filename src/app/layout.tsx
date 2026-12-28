import type { Metadata } from "next";
import { SiteFooter } from "@/system-design/organisms/SiteFooter";
import { SiteHeader } from "@/system-design/organisms/SiteHeader";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  // Absolute base so per-page canonical/OG/sitemap URLs resolve correctly.
  metadataBase: new URL(siteUrl()),
  // Pages set a short title; the template appends the brand so a narrow tab
  // still shows which page it is ("Notes · Leonard's Garden"). Home uses the
  // default. Favicons come from the file convention (icon.svg, apple-icon.png).
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: "/",
  },
};

/**
 * Sets `data-theme` before paint from the persisted choice, so the page
 * never flashes the wrong theme while hydrating. Failures (private window,
 * blocked storage) are swallowed — `prefers-color-scheme` governs instead.
 */
const themeInitScript = `
(function () {
  try {
    var theme = window.localStorage.getItem("garden-theme");
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

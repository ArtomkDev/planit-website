import "../globals.css";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { localeRedirectScript } from "@/lib/locale-redirect";
import { themeInitializationScript } from "@/lib/theme-script";

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
        <script id="planit-locale-redirect" dangerouslySetInnerHTML={{ __html: localeRedirectScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

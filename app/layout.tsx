import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

/**
 * Pre-paint theme script — runs synchronously in <head> before first paint.
 * Sets data-theme on <html> from localStorage so the correct theme tokens
 * are active before React hydrates. Default theme needs no attribute since
 * :root carries the default values. Content is a hardcoded literal — not
 * user-controlled — so XSS risk does not apply here.
 */
const PRE_PAINT_SCRIPT = `try{var t=JSON.parse(localStorage.getItem("daniel-cv:theme")||"null");if(t==="gruvbox-dark"||t==="tokyo-night"||t==="catppuccin-mocha"){document.documentElement.dataset.theme=t;}}catch(e){}`;

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://daniel.dev";
const SITE_TITLE = "daniel.hernandez ~ /cv";
const SITE_DESC =
  "Daniel Hernández, Delivery & AI Transformation Lead. I help legacy engineering teams ship faster with AI and measure what it actually saves.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESC,
  applicationName: "daniel.hernandez",
  authors: [{ name: "Daniel Hernández" }],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESC,
    url: SITE_URL,
    siteName: "daniel.hernandez",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Inline pre-paint script: reads persisted theme from localStorage and
            sets data-theme before first paint to avoid theme flash. The script
            content is a hardcoded literal (no user input), so dangerouslySetInnerHTML
            is safe here. */}
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-bg text-fg font-mono">{children}</body>
    </html>
  );
}

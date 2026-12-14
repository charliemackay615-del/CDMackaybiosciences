import "./globals.css";
import Link from "next/link";
import SiteNav from "./site-nav";
import { Analytics } from "@vercel/analytics/next";
export const metadata = {
  metadataBase: new URL("https://cd-mackaybiosciences.vercel.app"),
  title: "Biology Learning Guides & Community | CDMackaybiosciences",
  description: "Source-linked biology guides, a starter dictionary, daily research headlines and a peer community for biology students and early career researchers.",
  alternates: { canonical: "/" },
  verification: { google: "kvUkRhkFw5oukNzhDQxvPz9mZ4Gdbb5O_o6WUZJrd74" },
  openGraph: {
    type: "website",
    url: "https://cd-mackaybiosciences.vercel.app/",
    siteName: "CDMackaybiosciences",
    title: "Biology learning guides and community | CDMackaybiosciences",
    description: "Explore source-linked biology guides, follow science news, and connect with students and early career researchers.",
  },
  twitter: {
    card: "summary",
    title: "Biology learning guides and community | CDMackaybiosciences",
    description: "Explore source-linked biology guides, follow science news, and connect with students and early career researchers.",
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <a className="skip-link" href="#page-content">Skip to main content</a>
    <header><div className="brand">CDMackaybiosciences<small>Open science • Evidence • Discovery</small></div>
      <SiteNav />
    </header><div id="page-content" tabIndex={-1}>{children}</div>
    <footer><strong>CDMackaybiosciences</strong><br/>Open science, careful interpretation and responsible research.<br/>Educational platform — not a clinical or laboratory service.<div className="footer-links"><Link href="/privacy">Privacy notice</Link><Link href="/terms">Terms &amp; community rules</Link><a href="mailto:charliemackay99@outlook.com">Contact</a></div></footer>
    <Analytics />
  </body></html>;
}

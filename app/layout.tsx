import "./globals.css";
import Link from "next/link";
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
      <nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/guides">Student guides</Link><Link href="/dictionary">Bio Dictionary</Link><Link href="/science-assistant">Science assistant</Link><Link href="/lab">Open Lab</Link><Link href="/community">Community</Link><Link href="/members">Members</Link><Link href="/messages">Messages</Link><Link href="/login">Sign in</Link></nav>
    </header><div id="page-content" tabIndex={-1}>{children}</div>
    <footer><strong>CDMackaybiosciences</strong><br/>Open science, careful interpretation and responsible research.<br/>Educational platform — not a clinical or laboratory service.<div className="footer-links"><Link href="/privacy">Privacy notice</Link><Link href="/terms">Terms &amp; community rules</Link><a href="mailto:charliemackay99@outlook.com">Contact</a></div></footer>
  </body></html>;
}

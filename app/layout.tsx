import "./globals.css";
import Link from "next/link";
export const metadata = {
  title: "CDMackaybiosciences | Open Science",
  description: "A science-led learning, reference and research community platform."
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <header><div className="brand">CDMackaybiosciences<small>Open science • Evidence • Discovery</small></div>
      <nav><Link href="/">Home</Link><Link href="/dictionary">Bio Dictionary</Link><Link href="/science-assistant">Science assistant</Link><Link href="/lab">Open Lab</Link><Link href="/community">Community</Link><Link href="/members">Members</Link><Link href="/messages">Messages</Link><Link href="/login">Sign in</Link></nav>
    </header>{children}
    <footer><strong>CDMackaybiosciences</strong><br/>Open science, careful interpretation and responsible research.<br/>Educational platform — not a clinical or laboratory service.</footer>
  </body></html>;
}

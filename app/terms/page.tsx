import Link from "next/link";

export const metadata = { title: "Terms and community rules | CDMackaybiosciences", description: "Rules for using the CDMackaybiosciences learning and member community site.", alternates: { canonical: "/terms" } };
const updated = "8 December 2026";

export default function TermsPage() {
  return <main className="policy-page">
    <div className="eyebrow">SITE INFORMATION</div>
    <h1>Terms and community rules</h1>
    <p className="muted">Last updated {updated}</p>
    <p>These terms describe the basic rules for using CDMackaybiosciences. By creating an account, you agree to follow them. If you do not agree, do not create or use a member account.</p>
    <section><h2>Educational use</h2><p>The dictionary, Open Lab and science assistant are educational resources. They are not medical advice, clinical services, laboratory services, or a substitute for qualified professional guidance. AI answers can be wrong or incomplete; independently verify important information with reliable sources.</p></section>
    <section><h2>Member conduct</h2><ul>
      <li>Use a respectful, evidence-led tone and do not harass, threaten or impersonate others.</li>
      <li>Only share data and files you have the right and permission to share. Do not upload personal, patient-identifiable, confidential, or unlawfully obtained information.</li>
      <li>Do not use the site to request or share actionable instructions for harm, dangerous substances, or operational handling, engineering or release of pathogens.</li>
      <li>Do not attempt to access another member’s account, messages, files or data, or interfere with the site’s security or availability.</li>
      <li>Follow applicable laws and respect third-party rights.</li>
    </ul></section>
    <section><h2>Posts, messages and files</h2><p>Community posts are available to signed-in members by default. If you select “Also show this update to visitors” for an individual post, anyone may view that post on the public website. Avoid including personal, patient-identifiable, confidential, or other sensitive information in public posts. Private messages and file transfers are intended only for the conversation participants. Administrators may review member content when needed to moderate the service or respond to a safety, security or legal concern.</p><p>You keep the rights you hold in content you submit. You give the site permission to store, display and transmit it as needed to provide the features you choose. Do not submit content unless you have the rights and permissions needed for that use.</p></section>
    <section><h2>Account and service</h2><p>Keep your sign-in details secure and contact the site owner if you believe your account has been accessed without permission. The site owner may remove content or restrict an account where necessary to protect members, enforce these rules, address security issues or comply with law. Features may change or be unavailable from time to time.</p></section>
    <section><h2>Limits and contact</h2><p>The site is provided for learning and community discussion. To the extent permitted by law, the site owner does not guarantee that content, generated answers or service availability will be error-free or suitable for a particular purpose. Nothing in these terms limits rights that cannot legally be limited.</p><p>Questions about these terms or a moderation decision: <a href="mailto:charliemackay99@outlook.com">charliemackay99@outlook.com</a>.</p></section>
    <p className="policy-related"><Link href="/privacy">Read the Privacy notice</Link></p>
  </main>;
}

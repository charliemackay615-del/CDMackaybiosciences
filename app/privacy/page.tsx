import Link from "next/link";

export const metadata = { title: "Privacy notice | CDMackaybiosciences", description: "How CDMackaybiosciences uses account, member, assistant and technical information.", alternates: { canonical: "/privacy" } };
const updated = "8 December 2026";

export default function PrivacyPage() {
  return <main className="policy-page">
    <div className="eyebrow">SITE INFORMATION</div>
    <h1>Privacy notice</h1>
    <p className="muted">Last updated {updated}</p>
    <div className="notice safe"><strong>In brief:</strong> We use account details to run member features, keep posts and messages available to their intended audience, and send science-assistant questions to Vercel AI Gateway and its selected model provider. Individual posts are public only when the author chooses to make them public. Do not submit confidential or sensitive information to the assistant.</div>

    <section><h2>Who operates the site</h2><p>CDMackaybiosciences is operated by Charlie Mackay. For privacy questions, access or deletion requests, email <a href="mailto:charliemackay99@outlook.com">charliemackay99@outlook.com</a>.</p></section>
    <section><h2>Information the site uses</h2><ul>
      <li><strong>Account information:</strong> your email address, display name, account identifier and sign-in/session information. Supabase provides account authentication; the site does not display or store your password as readable text.</li>
      <li><strong>Member content:</strong> community posts, private messages, files you choose to send in a one-to-one conversation, and any optional profile photo, job title, grades or qualifications, organisation, biography, research interests, location, or website you choose to add.</li>
      <li><strong>Assistant questions:</strong> the text in the current conversation is sent to our server to produce an answer. The assistant conversation is held in your browser session and is not saved by this site as a member record.</li>
      <li><strong>Technical information:</strong> hosting and membership providers may process network, device, authentication, error and security information needed to run and protect their services.</li>
    </ul></section>
    <section><h2>Why we use it</h2><p>We use account and member information to provide the account and community features you request. We process a question when you choose to submit it so the assistant can generate a reply. We also use necessary technical information to protect the service, prevent misuse and meet legal obligations.</p>
      <p>For account and member features, we rely on the need to provide the service you request. For site security and moderation, we rely on our legitimate interest in operating a safe service and protecting members. We use assistant questions only to provide the answer requested.</p></section>
    <section><h2>How information is used and shared</h2><p>We use account information to provide sign-in and member features; member content to deliver the discussion, messaging and file-sharing features you choose; and technical information to operate, secure and troubleshoot the site.</p>
      <p>Community posts and profile details you choose to add are visible to signed-in members. A post is private to signed-in members unless its author selects “Also show this update to visitors”. That choice makes the individual post publicly accessible on the website; public posts are shown without the author’s profile name or photo to signed-out visitors, but the post text itself may still identify its author. Existing posts remain private unless their author chooses to make them public. Profile photos are stored in private storage and displayed to signed-in members. Private messages and shared files are intended for the two members in that conversation. Site administrators may access member records to operate or moderate the service. Every profile detail other than the existing display name is optional; leave any field blank or remove your photo if you prefer.</p>
      <p>The site is hosted by Vercel and uses Supabase for accounts, database and file storage. The science assistant routes questions to Vercel AI Gateway and the configured model provider (currently DeepSeek). Vercel says its gateway does not retain prompt or response content after a request completes, but the model provider has its own handling rules. See <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noreferrer">Vercel’s privacy notice</a> and <a href="https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html" target="_blank" rel="noreferrer">DeepSeek’s privacy policy</a>. Requests may be processed outside the UK by these service providers.</p>
      <p>The site also loads its DM Sans and Manrope fonts from Google Fonts. Your browser connects to Google to retrieve those font files; see <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google’s privacy policy</a>.</p>
      <p>Please do not submit personal, patient-identifiable, confidential, or other sensitive information to the assistant. Only share files or member content that you have permission to share.</p>
    </section>
    <section><h2>Retention and deletion</h2><p>Account-linked information and member content are kept while your account is active. You can request account and associated data deletion by emailing <a href="mailto:charliemackay99@outlook.com?subject=Account%20and%20data%20deletion%20request">charliemackay99@outlook.com</a> from your registered address. The site owner will review and process the request. Data held in provider backups or security logs may remain until those providers’ normal deletion cycles, or longer where law requires.</p>
      <p>Removing a post from view does not by itself delete the underlying account or message history. If you need a particular item removed, identify it in your request.</p>
    </section>
    <section><h2>Cookies and similar storage</h2><p>Sign-in uses essential session cookies so the site can recognise an authenticated member. The site code does not add advertising or analytics cookies. Hosting or service providers may use technical storage or logs for security and service operation; their own notices explain those practices.</p></section>
    <section><h2>Your choices and rights</h2><p>You can ask to access, correct or delete information linked to your account, or raise a concern, using the contact email above. Depending on the law that applies, you may also have rights to restrict or object to some processing, or to receive a copy of information. You may complain to the UK Information Commissioner’s Office if you are in the UK: <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noreferrer">make a complaint to the ICO</a>.</p></section>
    <section><h2>Changes</h2><p>This notice will be updated when the site’s data practices change. Please check the date at the top for the latest version. For questions, contact <a href="mailto:charliemackay99@outlook.com">the site owner</a>.</p></section>
    <p className="policy-related"><Link href="/terms">Read the Terms and community rules</Link></p>
  </main>;
}

# CDMackaybiosciences

Public science learning site with registered-member features, built with Next.js and Supabase.

## Included features

- Responsive public homepage and searchable biology and disease dictionary with category filters, linked taxonomy, dated source checks and original schematic illustrations
- AI science assistant for chemistry equations, bonds and general science explanations (uses Vercel AI Gateway; no OpenAI account or production secret required)
- Live member homepage feed with real-time updates, member-controlled public sharing, and private member-to-member science data file transfers
- Supabase email/password registration and login
- Member dashboard with optional private profile photos, job titles, qualifications, research interests, bios, and other profile details
- Member Open Lab with RNA-seq workflow explanations and a synthetic sequence-composition calculator
- Authenticated community posts with Supabase Realtime refresh
- Private one-to-one inbox with participant-based row-level security and a trusted conversation-creation function
- Post deletion permissions for the author and administrators
- Public privacy notice and terms with registration acknowledgement
- Admin-only Supabase Edge Function for deleting auth users
- Admin-only account directory with email, role and account creation date
- Vercel Web Analytics integration for aggregate site usage statistics
- SQL schema and environment-variable template

## Live website

- Website: https://cd-mackaybiosciences.vercel.app/
- Source: https://github.com/charliemackay615-del/CDMackaybiosciences
- Hosting: Vercel
- Membership database and sign-in: Supabase

The existing Supabase project already has the base schema. Apply `supabase/migrations/20261208_private_inbox.sql` in the Supabase SQL Editor before using the private inbox, then apply `supabase/migrations/20261209_member_data_sharing.sql` to enable private file transfers, `supabase/migrations/20261210_optional_member_profiles.sql` for optional member profiles and private profile photos, and `supabase/migrations/20261211_public_member_feed.sql` to enable opt-in public feed posts. No credentials are included here. Never share a Supabase service-role key in chat or browser code.

## Local development

1. Copy `.env.example` to `.env.local` and add the Supabase project URL and browser-safe publishable key. Local AI assistant use also needs a private Vercel AI Gateway key; the deployed Vercel site uses its OIDC token automatically.
2. Install dependencies with `npm install`.
3. Run locally with `npm run dev`.
4. Vercel deploys website changes from the connected GitHub branch.

For a fresh Supabase project, run `supabase/schema.sql` in the SQL Editor. For the existing project, run the private inbox migration once. Check Supabase Authentication settings for email confirmation and the website redirect URL.

## Remaining production work

- Configure rate limiting, CAPTCHA/bot controls, abuse reporting, audit logs, backup/restore tests and a security review.
- Deploy `supabase/functions/admin-list-users` to the connected Supabase project with `supabase functions deploy admin-list-users`. It uses the project's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` Edge Function secrets; the service-role key must never be placed in client code.
- Enable Web Analytics in the Vercel project's Analytics settings. The SDK is included in the site layout; Vercel will show aggregate traffic after a deployment with Analytics enabled. It does not identify anonymous visitors by name.
- Arrange formal subject-expert review of the current dictionary and establish an editorial workflow for ongoing content, taxonomy and source updates. The current collection is a starter set; it has not received independent expert review.
- Review the published privacy notice and terms against the operator's legal identity, documented lawful bases, provider-region/transfer details and UK GDPR requirements. The current notice describes the implemented features and gives a privacy contact and deletion-request route.
- The Open Lab is educational and does not provide operational pathogen handling, culturing or modification instructions.
- The deployed science assistant uses the `deepseek/deepseek-v4.1-flash-1017` model through Vercel AI Gateway. Vercel documents a monthly free credit for eligible use; additional credits are optional purchases. If the free allowance or model limit is reached, the assistant may pause until later. Questions are sent to the AI provider, so users should not enter personal or confidential information.
- Member data transfers are private files limited to conversation participants. The interface allows CSV, TSV, JSON, TXT, XLSX, FASTA, FASTQ and VCF files up to 10 MB. The data-sharing migration must be applied to the existing Supabase project.
- Member feed posts are private by default. Individual posts appear publicly only when the author selects the public sharing option; posts created before this migration stay private.

## Security notes

- Supabase Row Level Security is enabled on all member tables.
- Public visitors cannot read member records.
- The inbox allows one-to-one conversations. A trusted database function creates each conversation and clients cannot add themselves to existing conversations.
- Service-role credentials must only be configured as server-side Edge Function secrets.
- The admin-delete function checks the caller's verified Supabase user and admin role before deleting another user.
- The admin-list-users function independently verifies the caller and admin role before returning account emails and profile details; only the admin account sees the link to `/admin`.

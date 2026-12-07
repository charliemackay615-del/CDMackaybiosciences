# CDMackaybiosciences — full-stack platform foundation

This project is a Next.js + Supabase foundation for the requested public science site and registered-member platform.

## Included in this source project
- Responsive public homepage and public starter dictionary
- Supabase email/password registration and login
- Member dashboard and profile records
- Member-only Open Lab page with RNA-seq workflow explanations and a synthetic sequence-composition calculator
- Authenticated community posts with Supabase Realtime refresh
- Post deletion permissions for the author and administrators
- Private-message database schema with participant-based row-level security
- Admin-only Supabase Edge Function for deleting auth users
- SQL schema and environment-variable template

## Important: not yet a live deployed service
The project cannot be made live until an owner creates/connects a Supabase project and hosting account, supplies the public project URL/anon key, runs the SQL schema, deploys the Edge Function, configures email confirmation and deploys the Next.js app. No credentials are included in this ZIP. Never share a Supabase service-role key in chat or browser code.

## Setup overview
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Authentication settings, configure email confirmation, password policy, redirect URLs and SMTP for production.
4. Copy `.env.example` to `.env.local`, then add the Supabase project URL and anon key.
5. Install dependencies with `npm install`; run locally with `npm run dev`.
6. Deploy to a Next.js host such as Vercel and configure the same environment variables.
7. Deploy `supabase/functions/admin-delete-user` with the Supabase CLI and set its secrets securely.
8. Register your owner account, verify your email, then promote your profile to admin using its Auth user UUID in the SQL editor.
9. Enable Realtime for `posts` and `private_messages` in the Supabase dashboard if needed.

## Important remaining production work
- Build the full private inbox UI and secure conversation-creation RPC/Edge Function. The schema and participant RLS policies are included, but this UI is not yet implemented.
- Build the admin dashboard UI for member search, role management, post moderation and invoking the delete-user Edge Function.
- Add rate limiting, CAPTCHA/bot controls, abuse reporting, audit logs, backup/restore tests and security review.
- Add scientific content editorial workflow, source citations, taxonomy updates and properly licensed images.
- Add privacy notice, terms, community rules, cookie policy, retention/deletion process and UK GDPR review.
- The Open Lab is intentionally educational and does not provide operational pathogen handling/culturing instructions.

## Security notes
- Supabase Row Level Security is enabled on all member tables.
- Public pages do not expose member records to anonymous visitors.
- Service-role credentials must only be configured as server-side Edge Function secrets.
- The included admin-delete function checks the caller's verified Supabase user and admin role before deleting another user.
- Before public launch, have the policies and code independently security-reviewed.

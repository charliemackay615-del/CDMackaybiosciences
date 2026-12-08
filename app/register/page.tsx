"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (creating) return;
    if (!isSupabaseConfigured()) { setMessage("Membership registration is temporarily unavailable. Please try again later."); return; }
    setCreating(true);
    setMessage("");
    try {
      const { error } = await createClient().auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: name.trim() } }
      });
      setMessage(error?.message || "Registration received. Check your email for a confirmation link, then sign in.");
    } catch {
      setMessage("We couldn’t create your account just now. Please check your connection and try again.");
    } finally {
      setCreating(false);
    }
  }

  return <main>
    <section className="panel stack auth-card">
      <div className="eyebrow">JOIN THE COMMUNITY</div><h2>Create your membership</h2>
      <p className="muted">Meet biology students and early career researchers. Join discussions, share research updates, and exchange files privately with other members.</p>
      <p className="field-hint">No grades, job title, or academic profile details are required. You can add those later if you choose.</p>
      <form onSubmit={submit}>
        <label htmlFor="register-name">Display name</label>
        <input id="register-name" autoComplete="name" maxLength={60} required value={name} onChange={(event) => setName(event.target.value)} />
        <label htmlFor="register-email">Email address</label>
        <input id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="register-password">Password <span className="field-hint">(at least 12 characters)</span></label>
        <input id="register-password" type="password" autoComplete="new-password" minLength={12} required value={password} onChange={(event) => setPassword(event.target.value)} />
        <label className="terms-consent"><input type="checkbox" required checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} />
          <span>I agree to the <Link href="/terms" target="_blank">Terms and community rules</Link> and have read the <Link href="/privacy" target="_blank">Privacy notice</Link>.</span>
        </label>
        <button type="submit" disabled={creating || !acceptedTerms}>{creating ? "Creating account…" : "Create account"}</button>
      </form>
      {message && <p className="auth-message" role="status" aria-live="polite">{message}</p>}
      <p className="auth-switch">Already a member? <Link href="/login">Sign in</Link></p>
    </section>
  </main>;
}

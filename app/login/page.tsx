"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (signingIn) return;
    if (!isSupabaseConfigured()) { setMessage("Member sign-in is temporarily unavailable. Please try again later."); return; }
    setSigningIn(true);
    setMessage("");
    try {
      const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setMessage(/invalid login credentials/i.test(error.message)
          ? "That email and password combination doesn’t match. Check your details and try again."
          : "We couldn’t sign you in just now. Please try again.");
        return;
      }
      location.href = "/members";
    } catch {
      setMessage("We couldn’t sign you in just now. Please check your connection and try again.");
    } finally {
      setSigningIn(false);
    }
  }

  return <main>
    <section className="panel stack auth-card">
      <div className="eyebrow">MEMBER SPACE</div><h2>Welcome back</h2>
      <p className="muted">Sign in to access member updates, discussions, and private file sharing.</p>
      <form onSubmit={submit}>
        <label htmlFor="login-email">Email address</label>
        <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit" disabled={signingIn}>{signingIn ? "Signing in…" : "Sign in"}</button>
      </form>
      {message && <p className="auth-message" role="status" aria-live="polite">{message}</p>}
      <p className="auth-switch">New to the community? <Link href="/register">Create an account</Link></p>
    </section>
  </main>;
}

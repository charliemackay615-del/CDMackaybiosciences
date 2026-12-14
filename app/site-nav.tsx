"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function SiteNav() {
  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);
  const [signedIn, setSignedIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      setMessage("");
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  async function signOut() {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage("We couldn’t sign you out. Please try again.");
      setSigningOut(false);
      return;
    }
    window.location.assign("/");
  }

  return <>
    <div className="site-navigation">
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/">Home</Link><Link href="/guides">Student guides</Link><Link href="/dictionary">Bio Dictionary</Link><Link href="/science-assistant">Science assistant</Link><Link href="/lab">Open Lab</Link><Link href="/community">Community discussions</Link><Link href="/messages">Private messages</Link>
      </nav>
      <nav className="account-bar" aria-label="Account">
        <span className="account-bar-label">ACCOUNT</span>
        {signedIn ? <><Link href="/members">My account</Link><button type="button" onClick={() => void signOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button></> : <><Link href="/login">Sign in</Link><Link href="/register">Create account</Link></>}
      </nav>
    </div>
    {message && <span className="site-nav-message" role="status">{message}</span>}
  </>;
}

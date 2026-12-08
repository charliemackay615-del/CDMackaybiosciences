"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Profile = { display_name: string | null; role: string; created_at: string };

export default function Members() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!isSupabaseConfigured()) {
        if (active) { setMessage("Membership is temporarily unavailable. Please try again later."); setLoading(false); }
        return;
      }
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) { location.replace("/login"); return; }
        const { data, error } = await supabase.from("profiles")
          .select("display_name,role,created_at").eq("id", user.id).maybeSingle();
        if (error) throw error;
        if (!data) throw new Error("profile missing");
        if (active) setProfile(data as Profile);
      } catch {
        if (active) setMessage("Your account details couldn’t be loaded. Please refresh the page or sign in again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, []);

  async function signOut() {
    try {
      await createClient().auth.signOut();
      location.href = "/";
    } catch {
      setMessage("We couldn’t sign you out just now. Please try again.");
    }
  }

  return <main>
    <div className="page-heading"><div><div className="eyebrow">MEMBER SPACE</div><h2>Your dashboard</h2></div></div>
    {loading && <section className="panel">Loading your account…</section>}
    {!loading && message && <p className="notice" role="alert">{message}</p>}
    {!loading && profile && <section className="panel member-dashboard">
      <div className="member-welcome"><span className="eyebrow">WELCOME BACK</span><h3>{profile.display_name || "Member"}</h3>
        <p className="muted">Your account is active. Member since {new Date(profile.created_at).toLocaleDateString()}.</p></div>
      {profile.role === "admin" && <p className="admin-badge">Administrator</p>}
      <p>Stay connected with science updates, discussions, and private member-to-member data sharing.</p>
      <div className="member-actions">
        <Link className="btn" href="/">View member updates</Link>
        <Link className="btn alt" href="/messages">Open private messages</Link>
        <Link className="btn alt" href="/community">Visit the community</Link>
        <button type="button" onClick={() => void signOut()}>Sign out</button>
      </div>
    </section>}
  </main>;
}

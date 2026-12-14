"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AdminAccount = { id: string; email: string; display_name: string; role: string; created_at: string };

export default function AdminPage() {
  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Checking administrator access…");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadAccounts() {
      if (!supabase) { setStatus("Account administration is temporarily unavailable."); setLoading(false); return; }
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) { location.replace("/login"); return; }
        const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (profileError) throw profileError;
        if (profile?.role !== "admin") { setStatus("Administrator access is required."); setLoading(false); return; }
        const { data, error } = await supabase.functions.invoke("admin-list-users", { method: "POST", body: {} });
        if (error) throw error;
        const list = data?.users;
        if (!Array.isArray(list)) throw new Error("Invalid account list");
        if (!active) return;
        setAccounts(list as AdminAccount[]);
        setStatus(`${list.length} account${list.length === 1 ? "" : "s"} found.`);
      } catch {
        if (active) setStatus("The account list could not be loaded. Confirm the admin-list-users function is deployed, then try again.");
      } finally { if (active) setLoading(false); }
    }
    void loadAccounts();
    return () => { active = false; };
  }, [supabase]);

  const filtered = accounts.filter((account) => `${account.display_name} ${account.email} ${account.role}`.toLowerCase().includes(query.trim().toLowerCase()));

  function updateQuery(event: FormEvent<HTMLInputElement>) { setQuery(event.currentTarget.value); }

  return <main className="admin-page">
    <div className="page-heading"><div><div className="eyebrow">ADMINISTRATION</div><h1>Member accounts</h1><p className="muted">Account details for site administration. Treat member email addresses as private.</p></div><Link className="text-link" href="/members">Back to members</Link></div>
    <section className="panel" aria-labelledby="account-list-title">
      <div className="admin-list-heading"><div><h2 id="account-list-title">All accounts</h2><p className="muted" role="status" aria-live="polite">{loading ? "Loading accounts…" : status}</p></div>
        <label className="admin-search">Search accounts<input type="search" value={query} onInput={updateQuery} placeholder="Name, email, or role" maxLength={150} /></label>
      </div>
      {!loading && accounts.length > 0 && <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Joined</th></tr></thead><tbody>
        {filtered.map((account) => <tr key={account.id}><td>{account.display_name || "Member"}</td><td><a href={`mailto:${encodeURIComponent(account.email)}`}>{account.email || "—"}</a></td><td>{account.role}</td><td>{new Date(account.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td></tr>)}
      </tbody></table>{filtered.length === 0 && <p className="muted">No accounts match that search.</p>}</div>}
    </section>
  </main>;
}

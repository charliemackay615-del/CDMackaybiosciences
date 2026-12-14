"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const PROFILE_BUCKET = "member-profile-images";
const IMAGE_LIMIT = 2 * 1024 * 1024;

type ProfileFields = {
  display_name: string;
  job_title: string;
  grades: string;
  institution: string;
  biography: string;
  research_interests: string;
  location: string;
  website: string;
};
type Profile = ProfileFields & { role: string; created_at: string; avatar_path: string | null };
type MemberSearchResult = { id: string; display_name: string; job_title: string | null; institution: string | null; avatar_path: string | null };
const blankProfile: ProfileFields = {
  display_name: "", job_title: "", grades: "", institution: "", biography: "",
  research_interests: "", location: "", website: "",
};

export default function Members() {
  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<ProfileFields>(blankProfile);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [removePhoto, setRemovePhoto] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MemberSearchResult[]>([]);
  const [searchAvatarUrls, setSearchAvatarUrls] = useState<Record<string, string>>({});
  const [searchMessage, setSearchMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!supabase) {
        if (active) { setMessage("Membership is temporarily unavailable. Please try again later."); setLoading(false); }
        return;
      }
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (!user) { location.replace("/login"); return; }
        if (authError) throw authError;
        const { data, error } = await supabase.from("profiles")
          .select("display_name,role,created_at,avatar_path,job_title,grades,institution,biography,research_interests,location,website")
          .eq("id", user.id).maybeSingle();
        if (error || !data) throw error || new Error("Profile unavailable");
        if (!active) return;
        const loaded = data as Profile;
        setProfile(loaded);
        setForm({
          display_name: loaded.display_name || "", job_title: loaded.job_title || "", grades: loaded.grades || "",
          institution: loaded.institution || "", biography: loaded.biography || "", research_interests: loaded.research_interests || "",
          location: loaded.location || "", website: loaded.website || "",
        });
        if (loaded.avatar_path) {
          const { data: signed } = await supabase.storage.from(PROFILE_BUCKET).createSignedUrl(loaded.avatar_path, 3600);
          if (active && signed?.signedUrl) setAvatarUrl(signed.signedUrl);
        }
      } catch {
        if (active) setMessage("Your account details couldn’t be loaded. Please refresh the page or sign in again.");
      } finally { if (active) setLoading(false); }
    }
    void loadProfile();
    return () => { active = false; };
  }, [supabase]);

  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);

  function updateField(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Choose a JPG, PNG, or WebP image."); event.target.value = ""; return;
    }
    if (file.size > IMAGE_LIMIT) {
      setMessage("Your profile image must be 2 MB or smaller."); event.target.value = ""; return;
    }
    setMessage(""); setPhoto(file); setRemovePhoto(false); setPhotoPreview(URL.createObjectURL(file));
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !profile || saving) return;
    const displayName = form.display_name.trim();
    if (!displayName) { setMessage("Please enter a display name."); return; }
    let website: string | null = form.website.trim() || null;
    if (website) {
      try {
        const parsed = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid website");
        website = parsed.toString();
      } catch { setMessage("Enter a valid website address, such as example.org."); return; }
    }
    setSaving(true); setMessage("");
    let uploadedPath: string | null = null;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw authError || new Error("Please sign in again.");
      let avatarPath = profile.avatar_path;
      if (photo) {
        const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
        uploadedPath = `${user.id}/${Date.now()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from(PROFILE_BUCKET).upload(uploadedPath, photo, {
          cacheControl: "3600", contentType: photo.type, upsert: false,
        });
        if (uploadError) throw uploadError;
        avatarPath = uploadedPath;
      } else if (removePhoto) avatarPath = null;

      const updates = {
        display_name: displayName,
        job_title: form.job_title.trim() || null,
        grades: form.grades.trim() || null,
        institution: form.institution.trim() || null,
        biography: form.biography.trim() || null,
        research_interests: form.research_interests.trim() || null,
        location: form.location.trim() || null,
        website,
        avatar_path: avatarPath,
      };
      const { error: updateError } = await supabase.from("profiles").update(updates).eq("id", user.id);
      if (updateError) throw updateError;
      if (profile.avatar_path && profile.avatar_path !== avatarPath) {
        await supabase.storage.from(PROFILE_BUCKET).remove([profile.avatar_path]);
      }
      let nextAvatarUrl = "";
      if (avatarPath) {
        const { data: signed } = await supabase.storage.from(PROFILE_BUCKET).createSignedUrl(avatarPath, 3600);
        nextAvatarUrl = signed?.signedUrl || "";
      }
      setProfile({ ...profile, display_name: displayName, job_title: updates.job_title || "", grades: updates.grades || "",
        institution: updates.institution || "", biography: updates.biography || "", research_interests: updates.research_interests || "",
        location: updates.location || "", website: website || "", avatar_path: avatarPath });
      setAvatarUrl(nextAvatarUrl); setPhoto(null); setPhotoPreview(""); setRemovePhoto(false);
      setMessage("Your profile has been saved.");
    } catch {
      if (uploadedPath) await supabase.storage.from(PROFILE_BUCKET).remove([uploadedPath]);
      setMessage("Your profile couldn’t be saved. Please try again.");
    } finally { setSaving(false); }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setMessage("We couldn’t sign you out just now. Please try again.");
    else location.href = "/";
  }

  async function searchMembers(event: FormEvent) {
    event.preventDefault();
    const term = searchTerm.trim();
    if (!supabase) return;
    if (term.length < 2) { setSearchResults([]); setSearchAvatarUrls({}); setSearchMessage("Enter at least two characters to search."); return; }
    setSearching(true); setSearchMessage(""); setSearchResults([]); setSearchAvatarUrls({});
    try {
      const columns = "id,display_name,job_title,institution,avatar_path";
      const pattern = `%${term}%`;
      const [byName, byJob, byInstitution] = await Promise.all([
        supabase.from("profiles").select(columns).ilike("display_name", pattern).limit(30),
        supabase.from("profiles").select(columns).ilike("job_title", pattern).limit(30),
        supabase.from("profiles").select(columns).ilike("institution", pattern).limit(30),
      ]);
      if (byName.error || byJob.error || byInstitution.error) throw new Error("Search unavailable");
      const unique = new Map<string, MemberSearchResult>();
      for (const item of [...(byName.data || []), ...(byJob.data || []), ...(byInstitution.data || [])]) unique.set(item.id, item as MemberSearchResult);
      const results = [...unique.values()].sort((a, b) => a.display_name.localeCompare(b.display_name)).slice(0, 30);
      setSearchResults(results);
      if (results.length) {
        const paths = results.map((item) => item.avatar_path).filter((path): path is string => Boolean(path));
        if (paths.length) {
          const { data: signed } = await supabase.storage.from(PROFILE_BUCKET).createSignedUrls(paths, 3600);
          setSearchAvatarUrls(Object.fromEntries((signed || []).filter((item) => item.path && item.signedUrl).map((item) => [item.path, item.signedUrl] as const)));
        }
      }
      setSearchMessage(results.length ? `${results.length} member${results.length === 1 ? "" : "s"} found.` : "No members found. Try a different name or term.");
    } catch {
      setSearchMessage("Member search is temporarily unavailable. Please try again.");
    } finally { setSearching(false); }
  }

  const shownAvatar = photoPreview || (removePhoto ? "" : avatarUrl);
  return <main className="member-page">
    {loading && <section className="panel">Loading your account…</section>}
    {!loading && message && <p className="notice" role="status" aria-live="polite">{message}</p>}
    {!loading && profile && <div className="members-layout">
      <aside className="members-sidebar" aria-label="Member navigation">
        <div className="eyebrow">MEMBER SPACE</div>
        <nav className="members-sidebar-links">
          <a className="active" href="#community-directory">Community directory</a>
          <a href="#your-profile">Your profile</a>
          <Link href="/">Member updates</Link>
          <Link href="/messages">Private messages</Link>
          <Link href="/community">Community</Link>
        </nav>
        <button type="button" className="members-signout" onClick={() => void signOut()}>Sign out</button>
      </aside>
      <div className="members-content">
      <div className="page-heading"><div><div className="eyebrow">COMMUNITY DIRECTORY</div><h2>Members &amp; your profile</h2><p className="muted">Find people in the community or update the profile members can see.</p></div></div>
      <section className="panel member-search" id="community-directory" aria-labelledby="member-search-title">
        <div><div className="eyebrow">COMMUNITY DIRECTORY</div><h3 id="member-search-title">Find members</h3><p className="muted">Search by display name, job title, or organisation.</p></div>
        <form className="member-search-form" onSubmit={searchMembers} role="search">
          <label className="visually-hidden" htmlFor="member-search-input">Search members</label>
          <input id="member-search-input" type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Name, role, or organisation" maxLength={100} />
          <button type="submit" disabled={searching}>{searching ? "Searching…" : "Search members"}</button>
        </form>
        {searchMessage && <p className="member-search-message" role="status" aria-live="polite">{searchMessage}</p>}
        {searchResults.length > 0 && <ul className="member-search-results" aria-label="Member search results">
          {searchResults.map((item) => <li key={item.id}><Link href={`/members/${item.id}`}>
            <span className="member-search-avatar" aria-hidden="true">{item.avatar_path && searchAvatarUrls[item.avatar_path] ? <img src={searchAvatarUrls[item.avatar_path]} alt="" /> : (item.display_name || "M").slice(0, 1).toUpperCase()}</span>
            <span className="member-search-result-copy"><strong>{item.display_name}</strong>{item.job_title && <small>{item.job_title}</small>}{item.institution && <small>{item.institution}</small>}</span><span className="member-search-arrow" aria-hidden="true">→</span>
          </Link></li>)}
        </ul>}
        <p className="member-search-privacy">Only members’ public profile details appear here. Email addresses and private contact details aren’t shown.</p>
      </section>
      {profile.role === "admin" && <p className="admin-badge">Administrator</p>}
      <section id="your-profile" aria-labelledby="your-profile-title">
      <div className="member-section-heading"><div className="eyebrow">YOUR ACCOUNT</div><h3 id="your-profile-title">Your profile</h3><p className="muted">Add as much or as little as you like. Profile details are optional.</p></div>
      <form className="panel profile-editor" onSubmit={saveProfile}>
        <section className="profile-photo-section" aria-labelledby="profile-photo-title">
          <div className="profile-photo" aria-hidden="true">{shownAvatar ? <img src={shownAvatar} alt="" /> : <span>{(form.display_name || "M").slice(0, 1).toUpperCase()}</span>}</div>
          <div className="profile-photo-copy"><h3 id="profile-photo-title">Profile photo <span>Optional</span></h3>
            <p>Use a clear photo so other members can recognise you. JPG, PNG, or WebP, up to 2 MB.</p>
            <label className="profile-file-button">Choose an image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} /></label>
            {(profile.avatar_path || photo) && !removePhoto && <button type="button" className="profile-remove-photo" onClick={() => { setPhoto(null); setPhotoPreview(""); setRemovePhoto(true); }}>Remove photo</button>}
            {removePhoto && <button type="button" className="profile-remove-photo" onClick={() => setRemovePhoto(false)}>Keep current photo</button>}
          </div>
        </section>
        <div className="profile-fields">
          <label>Display name <span>Required</span><input name="display_name" value={form.display_name} onChange={updateField} maxLength={60} required /></label>
          <label>Job title <span>Optional</span><input name="job_title" value={form.job_title} onChange={updateField} maxLength={100} placeholder="e.g. Research scientist" /></label>
          <label>Grades and qualifications <span>Optional</span><input name="grades" value={form.grades} onChange={updateField} maxLength={160} placeholder="e.g. PhD, MSc, professional registration" /></label>
          <label>Organisation or institution <span>Optional</span><input name="institution" value={form.institution} onChange={updateField} maxLength={120} placeholder="University, laboratory, or organisation" /></label>
          <label>Location <span>Optional</span><input name="location" value={form.location} onChange={updateField} maxLength={100} placeholder="City or region" /></label>
          <label>Website <span>Optional</span><input name="website" type="text" inputMode="url" value={form.website} onChange={updateField} maxLength={200} placeholder="https://example.org" /></label>
          <label className="profile-wide">Research interests <span>Optional</span><input name="research_interests" value={form.research_interests} onChange={updateField} maxLength={240} placeholder="Topics, methods, or fields you follow" /></label>
          <label className="profile-wide">About you <span>Optional</span><textarea name="biography" value={form.biography} onChange={updateField} maxLength={600} rows={4} placeholder="A short introduction for other members" /><small>{form.biography.length}/600</small></label>
        </div>
        <p className="profile-visibility-note">Your profile is visible to signed-in members. Please leave out private contact details and sensitive personal information.</p>
        <div className="profile-save-row"><span>Member since {new Date(profile.created_at).toLocaleDateString("en-GB")}.</span><button disabled={saving}>{saving ? "Saving…" : "Save profile"}</button></div>
      </form>
      </section>
      </div>
    </div>}
  </main>;
}

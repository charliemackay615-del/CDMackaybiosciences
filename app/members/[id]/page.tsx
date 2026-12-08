"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type PublicProfile = {
  id: string; display_name: string; avatar_path: string | null; job_title: string | null; grades: string | null;
  institution: string | null; biography: string | null; research_interests: string | null; location: string | null;
  website: string | null; created_at: string;
};

export default function MemberProfilePage() {
  const params = useParams<{ id: string }>();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [ownProfile, setOwnProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isSupabaseConfigured()) { setError("Member profiles are temporarily unavailable."); setLoading(false); return; }
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { location.replace("/login"); return; }
      const { data, error: profileError } = await supabase.from("profiles")
        .select("id,display_name,avatar_path,job_title,grades,institution,biography,research_interests,location,website,created_at")
        .eq("id", params.id).maybeSingle();
      if (!active) return;
      if (profileError || !data) setError("This member profile couldn’t be found.");
      else {
        setProfile(data as PublicProfile); setOwnProfile(user.id === data.id);
        if (data.avatar_path) {
          const { data: signed } = await supabase.storage.from("member-profile-images").createSignedUrl(data.avatar_path, 3600);
          if (active && signed?.signedUrl) setAvatarUrl(signed.signedUrl);
        }
      }
      setLoading(false);
    }
    void load(); return () => { active = false; };
  }, [params.id]);

  return <main className="member-page">
    <div className="page-heading"><div><div className="eyebrow">MEMBER SPACE</div><h2>Member profile</h2></div><Link className="text-link" href="/community">Back to community</Link></div>
    {loading && <section className="panel">Loading profile…</section>}
    {error && <div className="notice" role="status">{error}</div>}
    {profile && <article className="panel public-profile">
      <div className="public-profile-heading">
        <div className="public-profile-photo" aria-hidden="true">{avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{profile.display_name.slice(0, 1).toUpperCase()}</span>}</div>
        <div><div className="eyebrow">COMMUNITY MEMBER</div><h1>{profile.display_name}</h1>
          {profile.job_title && <p className="public-profile-title">{profile.job_title}{profile.institution ? ` · ${profile.institution}` : ""}</p>}
          {!profile.job_title && profile.institution && <p className="public-profile-title">{profile.institution}</p>}
          {profile.location && <p className="public-profile-location">{profile.location}</p>}
        </div>
        {ownProfile && <Link className="btn alt" href="/members">Edit profile</Link>}
      </div>
      {profile.biography && <section className="public-profile-section"><h2>About</h2><p>{profile.biography}</p></section>}
      <div className="public-profile-details">
        {profile.grades && <section><h2>Grades and qualifications</h2><p>{profile.grades}</p></section>}
        {profile.research_interests && <section><h2>Research interests</h2><p>{profile.research_interests}</p></section>}
        {profile.website && <section><h2>Website</h2><p><a href={profile.website} target="_blank" rel="noopener noreferrer">{profile.website}<span className="visually-hidden"> (opens in a new tab)</span></a></p></section>}
      </div>
      <p className="public-profile-since">Member since {new Date(profile.created_at).toLocaleDateString("en-GB")}.</p>
    </article>}
  </main>;
}

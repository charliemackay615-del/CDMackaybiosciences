"use client";

import Link from "next/link";
import ScienceNews from "./ScienceNews";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type FeedPost = {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
  is_public: boolean;
  author: { display_name: string; avatar_path: string | null; job_title: string | null } | { display_name: string; avatar_path: string | null; job_title: string | null }[] | null;
};

function postAuthor(post: FeedPost) {
  return (Array.isArray(post.author) ? post.author[0] : post.author) || { display_name: "Member", avatar_path: null, job_title: null };
}

export default function Home() {
  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);
  const [userId, setUserId] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [avatarUrls, setAvatarUrls] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState("");
  const [sharePublicly, setSharePublicly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState("");
  const [shareNotice, setShareNotice] = useState("");

  const loadFeed = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || "");
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      setIsAdmin(profile?.role === "admin");
    } else setIsAdmin(false);
    let query = user
      ? supabase.from("posts").select("id,author_id,body,created_at,is_public,author:profiles(display_name,avatar_path,job_title)")
      : supabase.from("posts").select("id,author_id,body,created_at,is_public").eq("is_public", true);
    const { data, error } = await query.eq("is_deleted", false).order("created_at", { ascending: false }).limit(50);
    if (error) setNotice("The member feed couldn’t be loaded. Please refresh the page.");
    else {
      const loaded = (data || []) as FeedPost[];
      setPosts(loaded);
      const paths = user ? [...new Set(loaded.map((post) => postAuthor(post).avatar_path).filter((path): path is string => Boolean(path)))] : [];
      if (paths.length) {
        const { data: signed } = await supabase.storage.from("member-profile-images").createSignedUrls(paths, 3600);
        setAvatarUrls(Object.fromEntries((signed || []).filter((item) => item.path && item.signedUrl).map((item) => [item.path, item.signedUrl] as const)));
      } else setAvatarUrls({});
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadFeed();
    if (!supabase) return;
    const channel = supabase.channel("home-member-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => { void loadFeed(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadFeed, supabase]);

  async function publish(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!supabase || !userId || !body || posting) return;
    setPosting(true);
    setNotice("");
    const { error } = await supabase.from("posts").insert({ author_id: userId, body, is_public: sharePublicly });
    if (error) setNotice("Your update couldn’t be posted. Please try again.");
    else { setDraft(""); setSharePublicly(false); await loadFeed(); }
    setPosting(false);
  }

  async function removePost(postId: string) {
    if (!supabase) return;
    const { error } = await supabase.from("posts").update({ is_deleted: true }).eq("id", postId);
    if (error) setNotice("This update couldn’t be removed.");
    else setPosts((current) => current.filter((post) => post.id !== postId));
  }

  async function shareSite() {
    const shareData = {
      title: "CDMackaybiosciences",
      text: "A biology learning and peer community for students and early career researchers.",
      url: "https://cd-mackaybiosciences.vercel.app/",
    };
    if (navigator.share) {
      try { await navigator.share(shareData); setShareNotice("Thanks for sharing the site."); }
      catch (error) { if (error instanceof Error && error.name !== "AbortError") setShareNotice("The share option isn’t available right now."); }
      return;
    }
    try { await navigator.clipboard.writeText(shareData.url); setShareNotice("Site link copied. Share it with a biology student or research colleague."); }
    catch { setShareNotice("Copy this link to share the site: " + shareData.url); }
  }

  return <main className="home-page">
    <section className="home-banner">
      <div><div className="eyebrow">FOR BIOLOGY STUDENTS &amp; EARLY CAREER RESEARCHERS</div><h1>Find your next step<br />in biology.</h1>
        <p>Build your knowledge, follow new discoveries, ask better questions, and connect with a science-minded community—from your studies into your research career.</p></div>
      <div className="home-banner-actions">{!userId && <><Link className="btn" href="/register">Join the community</Link><Link className="btn alt" href="/login">Sign in</Link></>}<button className="btn alt home-share-button" type="button" onClick={() => void shareSite()}>Share site</button></div>
    </section>
    {shareNotice && <p className="home-share-notice" role="status" aria-live="polite">{shareNotice}</p>}

    {!userId && <div className="notice safe">You’re viewing updates members chose to share publicly. Sign in to post and see the full member feed.</div>}
    {notice && <div className="notice" role="status">{notice}</div>}

    <div className="home-columns">
      <section className="feed-column" aria-label="Member updates">
        <div className="feed-heading"><div><div className="eyebrow">THE COMMUNITY</div><h2>Member updates</h2></div><span className="feed-live"><i /> Live feed</span></div>
        {userId && <form className="feed-composer panel" onSubmit={publish}>
          <label htmlFor="feed-update">Share an update with members</label>
          <textarea id="feed-update" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={4000}
            placeholder="What are you exploring, reading, or curious about?" />
          <label className="public-post-toggle"><input type="checkbox" checked={sharePublicly} onChange={(event) => setSharePublicly(event.target.checked)} /> Also show this update to visitors</label>
          <p className="public-post-hint">Off by default. Existing updates stay private. Public updates are visible to anyone, so leave out personal, patient-identifiable, or confidential information.</p>
          <div><span>{draft.length}/4000 · Please don’t include personal or patient-identifiable information.</span><button disabled={!draft.trim() || posting}>{posting ? "Posting…" : "Share update"}</button></div>
        </form>}
        <div className="feed-list">
          {loading && <div className="panel feed-empty">Loading member updates…</div>}
          {!loading && posts.length === 0 && <div className="panel feed-empty"><span className="feed-empty-mark">✳</span><h3>{userId ? "Start the conversation" : "No public updates yet"}</h3><p>{userId ? "Be the first to share an observation or question with members." : "Members can choose to share a science update with visitors. Sign in to join the conversation."}</p>{!userId && <Link className="btn" href="/register">Join the community</Link>}</div>}
          {!loading && posts.map((post) => { const author = postAuthor(post); return <article className="feed-post panel" key={post.id}>
            <div className="feed-avatar" aria-hidden="true">{userId && author.avatar_path && avatarUrls[author.avatar_path] ? <img src={avatarUrls[author.avatar_path]} alt="" /> : (userId ? author.display_name : "C").slice(0, 1).toUpperCase()}</div>
            <div className="feed-post-content"><div className="feed-post-meta"><span className="feed-author-label">{userId ? <><Link href={`/members/${post.author_id}`}><strong>{author.display_name}</strong></Link>{author.job_title && <small>{author.job_title}</small>}</> : <strong>Community member</strong>}{post.is_public && <small className="public-post-badge">Public update</small>}</span><time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString()}</time></div>
              <p>{post.body}</p>
              {userId && (post.author_id === userId || isAdmin) && <button type="button" className="feed-remove" onClick={() => void removePost(post.id)}>Remove update</button>}
            </div>
          </article>; })}
        </div>
      </section>

      <aside className="home-sidebar">
        <section className="share-card panel"><div className="share-card-icon" aria-hidden="true">⇄</div><div className="eyebrow">MEMBER TO MEMBER</div><h3>Share a data file</h3><p>Send datasets privately in a one-to-one conversation. The file is visible only to the two members.</p>
          <Link className="btn" href={userId ? "/messages" : "/login"}>{userId ? "Open private messages" : "Sign in to share data"}</Link>
          <small>CSV, TSV, JSON, XLSX, FASTA, FASTQ and VCF files up to 10 MB.</small>
        </section>
        <section className="home-tools panel"><div className="eyebrow">EXPLORE</div><Link href="/guides"><span>01</span><div><strong>Biology guides</strong><small>Build practical research skills</small></div><b>→</b></Link><Link href="/dictionary"><span>02</span><div><strong>Biology dictionary</strong><small>Browse the reference library</small></div><b>→</b></Link><Link href="/science-assistant"><span>03</span><div><strong>Science assistant</strong><small>Ask a science question</small></div><b>→</b></Link><Link href="/lab"><span>04</span><div><strong>Open Lab</strong><small>Explore the learning tools</small></div><b>→</b></Link>
        </section>
        <p className="home-guidelines">Keep discussions respectful and evidence-led. Share only data you have permission to share; don’t upload personal, patient-identifiable, or confidential information.</p>
      </aside>
    </div>

    <section className="audience-pathways" aria-labelledby="pathways-title">
      <div className="audience-pathways-heading"><div className="eyebrow">LEARN · EXPLORE · CONNECT</div><h2 id="pathways-title">Made for your next step in science</h2><p>Whether you’re revising a concept or starting your research journey, find a useful place to begin.</p></div>
      <div className="audience-pathways-grid">
        <Link className="audience-pathway panel" href="/dictionary"><span>01 · LEARN</span><h3>Make difficult concepts clearer</h3><p>Explore biology terms and use the science assistant to work through questions and ideas.</p><b>Explore learning tools <i aria-hidden="true">→</i></b></Link>
        <a className="audience-pathway panel" href="#science-news-title"><span>02 · DISCOVER</span><h3>Keep up with new research</h3><p>Scan a daily selection of science headlines and follow links back to the original sources.</p><b>See science news <i aria-hidden="true">→</i></b></a>
        <Link className="audience-pathway panel" href="/community"><span>03 · CONNECT</span><h3>Learn alongside your peers</h3><p>Join discussions, share questions, and exchange research updates with members.</p><b>Visit the community <i aria-hidden="true">→</i></b></Link>
        <Link className="audience-pathway panel" href="/guides"><span>04 · BUILD SKILLS</span><h3>Get started with research</h3><p>Learn to read papers, understand common methods, and plan a first data project.</p><b>Browse biology guides <i aria-hidden="true">→</i></b></Link>
      </div>
      <p className="audience-pathways-note">A learning and peer-exchange space. Check scientific claims against original sources and seek guidance from your educators or research supervisors.</p>
    </section>

    <ScienceNews />
  </main>;
}

"use client";

import Link from "next/link";
import ScienceNews from "./ScienceNews";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [avatarUrls, setAvatarUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [shareNotice, setShareNotice] = useState("");

  const loadFeed = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || "");
    let query = user
      ? supabase.from("posts").select("id,author_id,body,created_at,is_public,author:profiles(display_name,avatar_path,job_title)")
      : supabase.from("posts").select("id,author_id,body,created_at,is_public").eq("is_public", true);
    const { data, error } = await query.eq("is_public", true).eq("is_deleted", false).order("created_at", { ascending: false }).limit(50);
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
      <div className="home-banner-actions"><button className="btn alt home-share-button" type="button" onClick={() => void shareSite()}>Share site</button></div>
    </section>
    {shareNotice && <p className="home-share-notice" role="status" aria-live="polite">{shareNotice}</p>}

    {!userId && <div className="notice safe">You’re viewing updates members chose to share publicly. Sign in from the account bar to join Community discussions.</div>}
    {notice && <div className="notice" role="status">{notice}</div>}

    <div className="home-columns">
      <section className="feed-column" aria-label="Public member updates">
        <div className="feed-heading"><div><div className="eyebrow">PUBLIC UPDATES</div><h2>Member updates</h2></div><span className="feed-live"><i /> Live feed</span></div>
        <div className="feed-list">
          {loading && <div className="panel feed-empty">Loading member updates…</div>}
          {!loading && posts.length === 0 && <div className="panel feed-empty"><span className="feed-empty-mark">✳</span><h3>No public updates yet</h3><p>Updates members choose to share with visitors appear here. Use Community discussions to post an update.</p></div>}
          {!loading && posts.map((post) => { const author = postAuthor(post); return <article className="feed-post panel" key={post.id}>
            <div className="feed-avatar" aria-hidden="true">{userId && author.avatar_path && avatarUrls[author.avatar_path] ? <img src={avatarUrls[author.avatar_path]} alt="" /> : (userId ? author.display_name : "C").slice(0, 1).toUpperCase()}</div>
            <div className="feed-post-content"><div className="feed-post-meta"><span className="feed-author-label">{userId ? <><Link href={`/members/${post.author_id}`}><strong>{author.display_name}</strong></Link>{author.job_title && <small>{author.job_title}</small>}</> : <strong>Community member</strong>}{post.is_public && <small className="public-post-badge">Public update</small>}</span><time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString()}</time></div>
              <p>{post.body}</p>
            </div>
          </article>; })}
        </div>
      </section>

    </div>

    <ScienceNews />
  </main>;
}

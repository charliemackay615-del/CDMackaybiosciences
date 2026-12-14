"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthorProfile = { display_name: string; avatar_path: string | null; job_title: string | null };
type Author = AuthorProfile | AuthorProfile[] | null;
type CommunityPost = {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
  author: Author;
};

function getAuthorName(author: Author) {
  return (Array.isArray(author) ? author[0]?.display_name : author?.display_name) || "Member";
}
function getAuthor(author: Author): AuthorProfile {
  return (Array.isArray(author) ? author[0] : author) || { display_name: "Member", avatar_path: null, job_title: null };
}

export default function Community() {
  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [avatarUrls, setAvatarUrls] = useState<Record<string, string>>({});
  const [body, setBody] = useState("");
  const [userId, setUserId] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    let authenticated = false;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) { setNeedsSignIn(true); return; }
      authenticated = true;
      setUserId(user.id);

      const { data: profile, error: profileError } = await supabase.from("profiles")
        .select("role").eq("id", user.id).maybeSingle();
      if (profileError) throw profileError;
      setIsAdmin(profile?.role === "admin");

      const { data, error: postsError } = await supabase.from("posts")
        .select("id,author_id,body,created_at,author:profiles(display_name,avatar_path,job_title)")
        .eq("is_deleted", false).order("created_at", { ascending: false }).limit(100);
      if (postsError) throw postsError;
      const loaded = (data || []) as CommunityPost[];
      setPosts(loaded);
      const paths = [...new Set(loaded.map((post) => getAuthor(post.author).avatar_path).filter((path): path is string => Boolean(path)))];
      if (paths.length) {
        const { data: signed } = await supabase.storage.from("member-profile-images").createSignedUrls(paths, 3600);
        setAvatarUrls(Object.fromEntries((signed || []).filter((item) => item.path && item.signedUrl).map((item) => [item.path, item.signedUrl] as const)));
      } else setAvatarUrls({});
      setError("");
    } catch {
      if (!authenticated) setNeedsSignIn(true);
      else setError("The community couldn’t be loaded. Please refresh the page and try again.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadPosts();
    if (!supabase) return;
    const channel = supabase.channel("member-community-posts")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => { void loadPosts(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadPosts, supabase]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const cleanBody = body.trim();
    if (!supabase || !userId || !cleanBody || posting) return;
    setPosting(true);
    setError("");
    const { error: postError } = await supabase.from("posts").insert({ author_id: userId, body: cleanBody });
    if (postError) setError("Your update couldn’t be posted. Please try again.");
    else { setBody(""); await loadPosts(); }
    setPosting(false);
  }

  async function remove(post: CommunityPost) {
    if (!supabase || (post.author_id !== userId && !isAdmin)) return;
    const { error: removeError } = await supabase.from("posts").update({ is_deleted: true }).eq("id", post.id);
    if (removeError) setError("This update couldn’t be removed.");
    else setPosts((current) => current.filter((item) => item.id !== post.id));
  }

  return <main className="community-page">
    <div className="page-heading">
      <div><div className="eyebrow">MEMBER SPACE</div><h2>Community updates</h2>
        <p className="muted">Share a question, observation, or research update with fellow members.</p></div>
      <Link className="text-link" href="/">Back to home feed</Link>
    </div>
    {error && <div className="notice" role="alert">{error}</div>}
    {!supabase && <div className="notice">Member discussions aren’t available right now. Please try again later.</div>}
    {!loading && needsSignIn && <div className="panel feed-empty"><h3>Sign in to join the conversation</h3><p>Community updates are available to registered members.</p><p><Link className="text-link" href="/login">Sign in</Link> · <Link className="text-link" href="/register">Create an account</Link></p></div>}
    {userId && <form className="feed-composer panel community-composer" onSubmit={send}>
      <label htmlFor="community-update">Share an update with members</label>
      <textarea id="community-update" value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000}
        placeholder="What are you exploring, reading, or curious about?" />
      <div><span>{body.length}/4000 · Don’t include personal or patient-identifiable information.</span>
        <button disabled={!body.trim() || posting}>{posting ? "Posting…" : "Share update"}</button></div>
    </form>}
    <section className="community-posts" aria-label="Member posts" aria-live="polite">
      {loading && <div className="panel feed-empty">Loading community updates…</div>}
      {!loading && userId && posts.length === 0 && <div className="panel feed-empty"><h3>Start the conversation</h3><p>Be the first to share an observation or question with members.</p></div>}
      {!loading && userId && posts.map((post) => { const author = getAuthor(post.author); return <article className="feed-post panel" key={post.id}>
        <div className="feed-avatar" aria-hidden="true">{author.avatar_path && avatarUrls[author.avatar_path] ? <img src={avatarUrls[author.avatar_path]} alt="" /> : getAuthorName(post.author).slice(0, 1).toUpperCase()}</div>
        <div className="feed-post-content"><div className="feed-post-meta"><span className="feed-author-label"><Link href={`/members/${post.author_id}`}><strong>{getAuthorName(post.author)}</strong></Link>{author.job_title && <small>{author.job_title}</small>}</span>
          <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString()}</time></div>
          <p>{post.body}</p>
          {(post.author_id === userId || isAdmin) && <button type="button" className="feed-remove" onClick={() => void remove(post)}>Remove update</button>}
        </div>
      </article>; })}
    </section>
    <div className="notice safe">Community guidelines: keep discussions respectful and evidence-led. Share only data you have permission to share; don’t post personal, patient-identifiable, or confidential information.</div>
  </main>;
}

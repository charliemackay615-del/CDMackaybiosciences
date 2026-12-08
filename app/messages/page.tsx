"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Member = { id: string; display_name: string };
type Message = { id: string; conversation_id: string; sender_id: string; body: string; created_at: string };
type Conversation = { id: string; member: Member; latest?: Message };

export default function Messages() {
  const [userId, setUserId] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [recipientId, setRecipientId] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState("");

  const supabase = useMemo(() => isSupabaseConfigured() ? createClient() : null, []);

  const loadInbox = useCallback(async (currentUserId: string) => {
    if (!supabase) return;
    const { data: membershipRows, error: membershipError } = await supabase
      .from("conversation_members").select("conversation_id").eq("user_id", currentUserId);
    if (membershipError) throw membershipError;
    const ids = Array.from(new Set((membershipRows || []).map((row: { conversation_id: string }) => row.conversation_id)));
    if (!ids.length) {
      setConversations([]);
      setMessages([]);
      setActiveId("");
      return;
    }

    const [peopleResult, messagesResult] = await Promise.all([
      supabase.from("conversation_members").select("conversation_id,user_id").in("conversation_id", ids),
      supabase.from("private_messages").select("id,conversation_id,sender_id,body,created_at")
        .in("conversation_id", ids).order("created_at", { ascending: false })
    ]);
    if (peopleResult.error) throw peopleResult.error;
    if (messagesResult.error) throw messagesResult.error;

    const otherIds = Array.from(new Set((peopleResult.data || [])
      .map((row: { user_id: string }) => row.user_id).filter((id: string) => id !== currentUserId)));
    const profilesResult = otherIds.length
      ? await supabase.from("profiles").select("id,display_name").in("id", otherIds)
      : { data: [], error: null };
    if (profilesResult.error) throw profilesResult.error;

    const profiles = new Map((profilesResult.data || []).map((person: Member) => [person.id, person]));
    const latestByConversation = new Map<string, Message>();
    for (const message of (messagesResult.data || []) as Message[]) {
      if (!latestByConversation.has(message.conversation_id)) latestByConversation.set(message.conversation_id, message);
    }

    const nextConversations: Conversation[] = (peopleResult.data || [])
      .filter((row: { conversation_id: string; user_id: string }) => row.user_id !== currentUserId)
      .map((row: { conversation_id: string; user_id: string }) => ({
        id: row.conversation_id,
        member: profiles.get(row.user_id) || { id: row.user_id, display_name: "Member" },
        latest: latestByConversation.get(row.conversation_id)
      }))
      .filter((conversation: Conversation, index: number, all: Conversation[]) =>
        all.findIndex((candidate) => candidate.id === conversation.id) === index)
      .sort((a: Conversation, b: Conversation) =>
        (b.latest?.created_at || "").localeCompare(a.latest?.created_at || ""));

    setConversations(nextConversations);
    setActiveId((currentId) => nextConversations.some((conversation) => conversation.id === currentId)
      ? currentId : nextConversations[0]?.id || "");
  }, [supabase]);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!supabase || !conversationId) {
      setMessages([]);
      return;
    }
    const { data, error } = await supabase.from("private_messages")
      .select("id,conversation_id,sender_id,body,created_at")
      .eq("conversation_id", conversationId).order("created_at", { ascending: true }).limit(200);
    if (error) throw error;
    setMessages((data || []) as Message[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;
    async function start() {
      if (!supabase) {
        setNotice("Private messaging needs the membership service to be connected.");
        setLoading(false);
        return;
      }
      const { data: { user }, error } = await supabase.auth.getUser();
      if (!user) {
        location.replace("/login");
        return;
      }
      if (error) throw error;
      if (!active) return;
      setUserId(user.id);
      const [membersResult] = await Promise.all([
        supabase.from("profiles").select("id,display_name").neq("id", user.id)
          .order("display_name", { ascending: true })
      ]);
      if (membersResult.error) throw membersResult.error;
      if (!active) return;
      setMembers((membersResult.data || []) as Member[]);
      await loadInbox(user.id);
      if (active) setLoading(false);
    }
    start().catch((error: Error) => {
      if (active) { setNotice(error.message || "Your inbox could not be loaded."); setLoading(false); }
    });
    return () => { active = false; };
  }, [loadInbox, supabase]);

  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    loadMessages(activeId).catch((error: Error) => setNotice(error.message || "Messages could not be loaded."));
  }, [activeId, loadMessages]);

  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`private-inbox-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "private_messages" }, () => {
        loadInbox(userId).catch((error: Error) => setNotice(error.message));
        if (activeId) loadMessages(activeId).catch((error: Error) => setNotice(error.message));
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeId, loadInbox, loadMessages, supabase, userId]);

  async function startConversation(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !recipientId || starting) return;
    setStarting(true);
    setNotice("");
    try {
      const { data, error } = await supabase.rpc("start_private_conversation", { recipient_id: recipientId });
      if (error) throw error;
      const id = data as string;
      await loadInbox(userId);
      setActiveId(id);
      setRecipientId("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The conversation could not be opened.");
    } finally {
      setStarting(false);
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const cleanBody = body.trim();
    if (!supabase || !activeId || !cleanBody || sending) return;
    setSending(true);
    setNotice("");
    const { error } = await supabase.from("private_messages").insert({
      conversation_id: activeId,
      sender_id: userId,
      body: cleanBody
    });
    try {
      if (error) throw error;
      setBody("");
      await loadMessages(activeId);
      await loadInbox(userId);
    } catch (sendError) {
      setNotice(sendError instanceof Error ? sendError.message : "Your message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  const activeConversation = conversations.find((conversation) => conversation.id === activeId);

  return <main>
    <div className="page-heading">
      <div><div className="eyebrow">MEMBER SPACE</div><h2>Private messages</h2>
        <p className="muted">One-to-one conversations between registered members.</p></div>
      <Link className="text-link" href="/members">Back to your dashboard</Link>
    </div>
    {notice && <p className="notice">{notice}</p>}
    {loading ? <section className="panel">Loading your inbox…</section> : !supabase ? null : <section className="inbox panel">
      <aside className="inbox-sidebar">
        <form className="new-message" onSubmit={startConversation}>
          <label htmlFor="recipient">Start a conversation</label>
          <select id="recipient" value={recipientId} onChange={(event) => setRecipientId(event.target.value)} required>
            <option value="">{members.length ? "Choose a member…" : "No other members yet"}</option>
            {members.map((member) => <option value={member.id} key={member.id}>{member.display_name}</option>)}
          </select>
          <button type="submit" disabled={!recipientId || starting}>{starting ? "Opening…" : "Open conversation"}</button>
        </form>
        <div className="inbox-list-heading">Your conversations</div>
        {conversations.length ? conversations.map((conversation) => <button
          type="button" className={`conversation-link${conversation.id === activeId ? " selected" : ""}`}
          key={conversation.id} onClick={() => setActiveId(conversation.id)}>
          <strong>{conversation.member.display_name}</strong>
          <span>{conversation.latest?.body || "No messages yet"}</span>
          {conversation.latest && <small>{new Date(conversation.latest.created_at).toLocaleDateString()}</small>}
        </button>) : <p className="muted empty-inbox">Your inbox is ready when you are. Choose a member above to begin.</p>}
      </aside>
      <section className="message-panel" aria-label="Conversation">
        {activeConversation ? <>
          <div className="message-heading"><div className="avatar">{activeConversation.member.display_name.slice(0, 1).toUpperCase()}</div>
            <div><strong>{activeConversation.member.display_name}</strong><span>Private conversation</span></div></div>
          <div className="message-history" aria-live="polite">
            {messages.length ? messages.map((message) => <article className={`message-bubble${message.sender_id === userId ? " own" : ""}`} key={message.id}>
              <p>{message.body}</p><time>{new Date(message.created_at).toLocaleString()}</time>
            </article>) : <p className="muted conversation-empty">This conversation is private between you and {activeConversation.member.display_name}. Say hello when you’re ready.</p>}
          </div>
          <form className="message-composer" onSubmit={sendMessage}>
            <label className="visually-hidden" htmlFor="message-body">Write a private message</label>
            <textarea id="message-body" value={body} onChange={(event) => setBody(event.target.value)}
              maxLength={5000} placeholder="Write a message…" required />
            <div><span>{body.length}/5000</span><button disabled={!body.trim() || sending}>{sending ? "Sending…" : "Send message"}</button></div>
          </form>
        </> : <div className="conversation-placeholder"><div className="message-mark">✉</div>
          <h3>Your private inbox</h3><p className="muted">Choose a conversation or start a new one with another member.</p></div>}
      </section>
    </section>}
    <p className="privacy-note">Messages are visible only to the people in the conversation. Please keep personal health information and sensitive data out of messages.</p>
  </main>;
}

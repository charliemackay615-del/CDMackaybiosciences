"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Member = { id: string; display_name: string };
type Message = { id: string; conversation_id: string; sender_id: string; body: string; created_at: string };
type Conversation = { id: string; member: Member; latest?: Message };
type DataTransfer = { path: string; fileName: string; size: number; contentType: string };

const TRANSFER_PREFIX = "[DATA_TRANSFER_V1]";
const TRANSFER_BUCKET = "member-data-transfers";
const MAX_TRANSFER_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["csv", "tsv", "json", "txt", "xlsx", "fasta", "fastq", "fa", "fq", "vcf"]);

function getDataTransfer(body: string): DataTransfer | null {
  if (!body.startsWith(TRANSFER_PREFIX)) return null;
  try {
    const item = JSON.parse(body.slice(TRANSFER_PREFIX.length));
    if (typeof item.path !== "string" || typeof item.fileName !== "string" || typeof item.size !== "number" || typeof item.contentType !== "string") return null;
    return item as DataTransfer;
  } catch { return null; }
}

function contentTypeFor(fileName: string, browserType: string) {
  const extension = fileName.split(".").pop()?.toLowerCase() || "";
  if (extension === "csv") return "text/csv";
  if (extension === "tsv") return "text/tab-separated-values";
  if (extension === "json") return "application/json";
  if (extension === "xlsx") return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  if (["txt", "fasta", "fastq", "fa", "fq", "vcf"].includes(extension)) return "text/plain";
  return browserType || "application/octet-stream";
}

export default function Messages() {
  const [userId, setUserId] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [recipientId, setRecipientId] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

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
      .eq("conversation_id", conversationId).order("created_at", { ascending: false }).limit(200);
    if (error) throw error;
    setMessages(((data || []) as Message[]).reverse());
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
      if (active) { setNotice("Your inbox couldn’t be loaded. Please refresh the page and try again."); setLoading(false); }
    });
    return () => { active = false; };
  }, [loadInbox, supabase]);

  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    loadMessages(activeId).catch(() => setNotice("Messages couldn’t be loaded. Please refresh the page and try again."));
  }, [activeId, loadMessages]);

  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`private-inbox-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "private_messages" }, () => {
        loadInbox(userId).catch(() => setNotice("Your inbox couldn’t be refreshed. Please reload the page."));
        if (activeId) loadMessages(activeId).catch(() => setNotice("Messages couldn’t be refreshed. Please reload the page."));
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
      setNotice("The conversation couldn’t be opened. Please try again.");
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
      setNotice("Your message couldn’t be sent. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function selectDataFile(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] || null;
    setFile(chosen);
    if (!chosen) return;
    const extension = chosen.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      setFile(null);
      event.target.value = "";
      setNotice("Choose a supported science data file: CSV, TSV, JSON, TXT, XLSX, FASTA, FASTQ, or VCF.");
    } else if (chosen.size > MAX_TRANSFER_SIZE) {
      setFile(null);
      event.target.value = "";
      setNotice("That file is over 10 MB. Choose a smaller data file.");
    } else {
      setNotice("");
    }
  }

  async function sendDataFile(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !activeId || !file || !userId || transferring) return;
    setTransferring(true);
    setNotice("");
    const safeName = file.name.replace(/[^\w.-]+/g, "_").replace(/^\.+/, "").slice(0, 100) || "dataset";
    const path = `${activeId}/${userId}/${crypto.randomUUID()}/${safeName}`;
    let uploaded = false;
    try {
      const { error: uploadError } = await supabase.storage.from(TRANSFER_BUCKET).upload(path, file, {
        contentType: contentTypeFor(file.name, file.type),
        cacheControl: "60",
        upsert: false
      });
      if (uploadError) throw uploadError;
      uploaded = true;
      const transfer: DataTransfer = { path, fileName: safeName, size: file.size, contentType: contentTypeFor(file.name, file.type) };
      const { error } = await supabase.from("private_messages").insert({
        conversation_id: activeId,
        sender_id: userId,
        body: TRANSFER_PREFIX + JSON.stringify(transfer)
      });
      if (error) throw error;
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      await loadMessages(activeId);
      await loadInbox(userId);
    } catch (error) {
      if (uploaded) await supabase.storage.from(TRANSFER_BUCKET).remove([path]);
      setNotice(error instanceof Error && /bucket|storage|policy|object/i.test(error.message)
        ? "File sharing needs a one-time database setup. Please ask the site owner to apply the member data-sharing migration."
        : "The file couldn’t be shared. Please try again or choose a smaller file.");
    } finally {
      setTransferring(false);
    }
  }

  async function downloadDataFile(transfer: DataTransfer) {
    if (!supabase) return;
    setNotice("");
    const { data, error } = await supabase.storage.from(TRANSFER_BUCKET).createSignedUrl(transfer.path, 60);
    if (error || !data?.signedUrl) { setNotice("This file is unavailable or you don’t have access to it."); return; }
    window.location.assign(data.signedUrl);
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
          <span>{conversation.latest ? (getDataTransfer(conversation.latest.body) ? "Shared a data file" : conversation.latest.body) : "No messages yet"}</span>
          {conversation.latest && <small>{new Date(conversation.latest.created_at).toLocaleDateString()}</small>}
        </button>) : <p className="muted empty-inbox">Your inbox is ready when you are. Choose a member above to begin.</p>}
      </aside>
      <section className="message-panel" aria-label="Conversation">
        {activeConversation ? <>
          <div className="message-heading"><div className="avatar">{activeConversation.member.display_name.slice(0, 1).toUpperCase()}</div>
            <div><strong>{activeConversation.member.display_name}</strong><span>Private conversation</span></div></div>
          <div className="message-history" aria-live="polite">
            {messages.length ? messages.map((message) => {
              const transfer = getDataTransfer(message.body);
              return <article className={`message-bubble${message.sender_id === userId ? " own" : ""}`} key={message.id}>
                {transfer ? <div className="data-file-card"><span className="data-file-mark" aria-hidden="true">⇩</span><div><strong>{transfer.fileName}</strong><small>{(transfer.size / (1024 * 1024)).toFixed(2)} MB · Private member transfer</small></div><button type="button" onClick={() => void downloadDataFile(transfer)}>Download</button></div>
                  : <p>{message.body}</p>}
                <time>{new Date(message.created_at).toLocaleString()}</time>
              </article>;
            }) : <p className="muted conversation-empty">This conversation is private between you and {activeConversation.member.display_name}. Say hello when you’re ready.</p>}
          </div>
          <form className="message-composer" onSubmit={sendMessage}>
            <label className="visually-hidden" htmlFor="message-body">Write a private message</label>
            <textarea id="message-body" value={body} onChange={(event) => setBody(event.target.value)}
              maxLength={5000} placeholder="Write a message…" required />
            <div><span>{body.length}/5000</span><button disabled={!body.trim() || sending}>{sending ? "Sending…" : "Send message"}</button></div>
          </form>
          <form className="data-transfer-composer" onSubmit={sendDataFile}>
            <div><strong>Share a science data file</strong><span>CSV, TSV, JSON, TXT, XLSX, FASTA, FASTQ or VCF · up to 10 MB</span></div>
            <label htmlFor="data-file">Choose a file</label>
            <input ref={fileInput} id="data-file" type="file" accept=".csv,.tsv,.json,.txt,.xlsx,.fasta,.fastq,.fa,.fq,.vcf" onChange={selectDataFile} disabled={transferring} />
            <button type="submit" disabled={!file || transferring}>{transferring ? "Sharing…" : "Send file privately"}</button>
          </form>
        </> : <div className="conversation-placeholder"><div className="message-mark">✉</div>
          <h3>Your private inbox</h3><p className="muted">Choose a conversation or start a new one with another member.</p></div>}
      </section>
    </section>}
    <p className="privacy-note">Messages and shared files are private to the conversation participants. Share only data you have permission to share; don’t send personal, patient-identifiable, or confidential information.</p>
  </main>;
}

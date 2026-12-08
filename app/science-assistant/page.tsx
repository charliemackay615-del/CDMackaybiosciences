"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
const starters = [
  "Balance: H₂ + O₂ → H₂O",
  "How are ionic and covalent bonds different?",
  "Explain pH in simple terms",
  "What does conservation of mass mean?"
];

export default function ScienceAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const history = useRef<HTMLDivElement>(null);

  useEffect(() => { history.current?.scrollTo({ top: history.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);

  async function send(event?: FormEvent, prompt?: string) {
    event?.preventDefault();
    const question = (prompt ?? draft).trim();
    if (!question || busy) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/science-assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant couldn’t answer just now.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The assistant couldn’t answer just now.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="science-page">
    <section className="science-hero">
      <div className="eyebrow">YOUR FRIENDLY SCIENCE TUTOR</div>
      <h1>Ask a science question.</h1>
      <p className="muted">Get a clear, step-by-step explanation of chemical equations, bonds, and science topics from across the curriculum.</p>
    </section>
    <section className="science-chat panel" aria-label="Science assistant chat">
      <div className="science-chat-top"><div><strong>Science assistant</strong><span>Educational answers, explained clearly</span></div><button className="science-reset" type="button" onClick={() => { setMessages([]); setError(""); }}>New chat</button></div>
      <div className="science-history" ref={history} aria-live="polite">
        {messages.length === 0 && <div className="science-welcome"><div className="science-orbit" aria-hidden="true">✳</div><h2>What are you curious about?</h2><p>Choose a starter question or type your own below.</p><div className="science-starters">{starters.map((item) => <button key={item} type="button" onClick={() => send(undefined, item)} disabled={busy}>{item}</button>)}</div></div>}
        {messages.map((message, index) => <div className={`science-message ${message.role}`} key={`${index}-${message.role}`}><span className="science-speaker">{message.role === "user" ? "You" : "Science assistant"}</span><p>{message.content}</p></div>)}
        {busy && <div className="science-message assistant"><span className="science-speaker">Science assistant</span><p className="science-thinking">Thinking through your question…</p></div>}
      </div>
      {error && <div className="science-error" role="alert">{error}</div>}
      <form className="science-composer" onSubmit={(event) => send(event)}><label className="visually-hidden" htmlFor="science-question">Your science question</label><textarea id="science-question" rows={2} maxLength={3000} placeholder="Ask about a bond, equation, or anything in science…" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} disabled={busy} /><div><span>Enter to send · Shift + Enter for a new line</span><button type="submit" disabled={busy || !draft.trim()}>{busy ? "Working…" : "Ask assistant"}</button></div></form>
    </section>
    <div className="notice safe science-safety"><strong>Learn safely.</strong> Answers are for education and can make mistakes. Questions are sent to an external AI provider, so don’t include personal or confidential information. Free usage and model limits may sometimes make the assistant unavailable. It won’t provide instructions for making harmful substances or handling dangerous pathogens. For emergencies or possible exposure, contact local emergency services or poison control.</div>
  </main>;
}

import { NextResponse } from "next/server";

export const runtime = "nodejs";

const instructions = `You are the CDMackaybiosciences Science Assistant, a careful educational tutor. Explain ideas clearly to learners, define specialist terms, show workings for chemistry equations and calculations, and distinguish established facts from uncertainty. You can help with chemistry, biology, physics, earth science, mathematics and the scientific method. For equation balancing, verify that each element and total charge are conserved and show the smallest whole-number coefficients. Never claim to have performed an experiment, checked a live source, or formally reviewed content when you have not. For scientific claims that may vary by context, say what assumptions you are making.

Safety: Keep chemistry and biology educational and non-operational. Do not provide actionable instructions, recipes, quantities, conditions, procurement, purification, optimization, or troubleshooting for making or concentrating poisons, toxins, explosives, incendiaries, illegal drugs, or other harmful substances; do not provide operational pathogen culturing, engineering, enhancement, or release guidance. For such requests, briefly decline the dangerous procedural part and offer safe alternatives such as high-level concepts, hazard recognition, benign classroom demonstrations, or emergency advice to contact local emergency services or poison control. Do not diagnose medical conditions or replace a qualified professional. Keep answers concise unless the learner asks for detail.`;

type Turn = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  const gatewayToken = request.headers.get("x-vercel-oidc-token") || process.env.AI_GATEWAY_API_KEY;
  if (!gatewayToken) {
    return NextResponse.json({ error: "The science assistant is available on the live website. For local development, add an AI Gateway key to your private environment settings." }, { status: 503 });
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 24_000) return NextResponse.json({ error: "That conversation is too long. Start a new chat and ask a shorter question." }, { status: 413 });

  let body: { messages?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 24_000) return NextResponse.json({ error: "That conversation is too long. Start a new chat and ask a shorter question." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Please send a valid question." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
    return NextResponse.json({ error: "Please start a new chat and send up to 12 messages at a time." }, { status: 400 });
  }
  const messages = body.messages as Turn[];
  if (messages.some((m) => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || !m.content.trim() || m.content.length > 3_000)) {
    return NextResponse.json({ error: "One of those messages is empty or too long. Please shorten it and try again." }, { status: 400 });
  }
  if (messages[messages.length - 1].role !== "user") return NextResponse.json({ error: "Please send a question to continue." }, { status: 400 });

  try {
    const response = await fetch("https://ai-gateway.vercel.sh/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${gatewayToken}` },
      body: JSON.stringify({
        model: "deepseek/deepseek-v4.1-flash-1017",
        instructions,
        input: messages.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 900,
        store: false
      }),
      signal: AbortSignal.timeout(45_000)
    });
    if (!response.ok) {
      console.error("Science assistant gateway returned status", response.status);
      return NextResponse.json({ error: response.status === 429 ? "The assistant has reached its current free usage limit. Please try again later." : "The assistant couldn’t answer just now. Please try again in a moment." }, { status: response.status === 429 ? 429 : 502 });
    }
    const data = await response.json();
    const answer = typeof data.output_text === "string" ? data.output_text.trim() : "";
    if (!answer) return NextResponse.json({ error: "The assistant returned an empty answer. Please try again." }, { status: 502 });
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: "The assistant couldn’t connect just now. Please try again in a moment." }, { status: 502 });
  }
}

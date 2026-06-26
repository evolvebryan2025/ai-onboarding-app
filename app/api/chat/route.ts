import { NextResponse } from "next/server";
import {
  DEFAULT_PERSONA,
  DEFAULT_AGENT_PROMPT,
  buildSystemPrompt,
  resolveEndpoint,
  defaultModel,
  type Provider,
} from "@/lib/agent";

type Msg = { role: "user" | "assistant" | "system"; content: string };

// Conversational onboarding endpoint. Uses the client's stored key when provided,
// otherwise falls back to the server key for the public "try the agent" flow.
export async function POST(request: Request) {
  let body: {
    messages?: Msg[];
    provider?: Provider;
    persona?: string;
    agentPrompt?: string;
    apiKey?: string;
    model?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  const provider: Provider = body.provider === "openrouter" ? "openrouter" : "openai";
  const apiKey =
    body.apiKey ||
    (provider === "openrouter"
      ? process.env.OPENROUTER_API_KEY
      : process.env.OPENAI_API_KEY);

  if (!apiKey) {
    return NextResponse.json(
      { error: "No API key configured for this provider." },
      { status: 400 },
    );
  }

  const system = buildSystemPrompt(
    body.persona || DEFAULT_PERSONA,
    body.agentPrompt || DEFAULT_AGENT_PROMPT,
  );

  try {
    const res = await fetch(resolveEndpoint(provider), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: body.model || defaultModel(provider),
        messages: [{ role: "system", content: system }, ...messages],
        temperature: 0.6,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return NextResponse.json(
        { error: "Provider error", detail: detail.slice(0, 500) },
        { status: 502 },
      );
    }

    const data = await res.json();
    const reply: string = data.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Request failed" },
      { status: 500 },
    );
  }
}

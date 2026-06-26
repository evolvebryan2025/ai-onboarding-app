import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  resolveEndpoint,
  defaultModel,
  type Provider,
} from "@/lib/agent";

// Two actions:
//  - action "rewrite": take a plain-English instruction + current prompt, return an updated prompt.
//  - action "save": persist persona + agent_prompt (and optional provider/key) for the client.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!client) {
    return NextResponse.json({ error: "No client record" }, { status: 400 });
  }

  let body: {
    action?: "rewrite" | "save";
    instruction?: string;
    currentPrompt?: string;
    persona?: string;
    agentPrompt?: string;
    provider?: Provider;
    providerKey?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.action === "save") {
    await supabase
      .from("agent_prompts")
      .update({
        persona: body.persona ?? "",
        agent_prompt: body.agentPrompt ?? "",
        updated_at: new Date().toISOString(),
      })
      .eq("client_id", client.id);

    if (body.provider || body.providerKey) {
      await supabase
        .from("clients")
        .update({
          provider: body.provider ?? client.provider,
          provider_key: body.providerKey ?? client.provider_key,
        })
        .eq("id", client.id);
    }
    return NextResponse.json({ ok: true });
  }

  // action: rewrite — non-techie clients describe what they want in plain English.
  const provider: Provider =
    (client.provider as Provider) === "openrouter" ? "openrouter" : "openai";
  const apiKey =
    client.provider_key ||
    (provider === "openrouter"
      ? process.env.OPENROUTER_API_KEY
      : process.env.OPENAI_API_KEY);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Add your provider API key first." },
      { status: 400 },
    );
  }

  const system = `You rewrite an AI agent's instruction prompt. The user will give you their
CURRENT prompt and a plain-English change. Return ONLY the full updated prompt, nothing else.
Keep it clear and well-structured. Do not add commentary.`;

  try {
    const res = await fetch(resolveEndpoint(provider), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: defaultModel(provider),
        temperature: 0.3,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `CURRENT PROMPT:\n${body.currentPrompt ?? ""}\n\nCHANGE I WANT:\n${body.instruction ?? ""}`,
          },
        ],
      }),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Provider error" }, { status: 502 });
    }
    const data = await res.json();
    const updated: string = data.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Request failed" },
      { status: 500 },
    );
  }
}

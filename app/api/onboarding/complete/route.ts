import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveEndpoint, defaultModel, type Provider } from "@/lib/agent";

type Msg = { role: "user" | "assistant" | "system"; content: string };

type BuildResult = {
  collected?: Record<string, unknown>;
  breakdown?: string;
  assets?: { ad_copy?: string; email?: string; landing_prompt?: string };
};

// Takes a finished onboarding conversation, extracts the structured breakdown,
// generates starter assets, and persists everything for the client's dashboard.
const BUILD_SYSTEM = `You process a finished onboarding conversation for a marketing-systems company.
Return ONLY valid JSON, no markdown, with this exact shape:
{
  "collected": { "business": "", "offer": "", "location": "", "icp": "", "services": [], "use_case": "" },
  "breakdown": "a clean plain-text summary the client receives",
  "assets": {
    "ad_copy": "one short Facebook/ad primary text",
    "email": "one short outreach email (subject line on first line)",
    "landing_prompt": "a prompt to generate their landing page"
  }
}
Base every field strictly on what the conversation actually says. If something was not
covered, use an empty string (or empty array for services). Do not invent specifics.`;

function extractJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Log in to save and build your breakdown." },
      { status: 401 },
    );
  }

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!client) {
    return NextResponse.json({ error: "No client record" }, { status: 400 });
  }

  let body: { messages?: Msg[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length < 2) {
    return NextResponse.json({ error: "Conversation too short" }, { status: 400 });
  }

  const provider: Provider =
    (client.provider as Provider) === "openrouter" ? "openrouter" : "openai";
  const apiKey =
    client.provider_key ||
    (provider === "openrouter"
      ? process.env.OPENROUTER_API_KEY
      : process.env.OPENAI_API_KEY);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Add your provider API key in the playground first." },
      { status: 400 },
    );
  }

  const transcript = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  let result: BuildResult | null = null;

  try {
    const res = await fetch(resolveEndpoint(provider), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: defaultModel(provider),
        temperature: 0.4,
        messages: [
          { role: "system", content: BUILD_SYSTEM },
          { role: "user", content: `CONVERSATION:\n${transcript}` },
        ],
      }),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Provider error" }, { status: 502 });
    }
    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? "";
    result = extractJson(content) as BuildResult | null;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Request failed" },
      { status: 500 },
    );
  }

  if (!result || !result.collected) {
    return NextResponse.json(
      { error: "Could not parse the breakdown. Try finishing again." },
      { status: 502 },
    );
  }

  const collected = result.collected;
  const useCase = String(collected.use_case ?? "") || client.use_case || null;
  const business = String(collected.business ?? "") || client.business_name || null;

  // Persist: conversation, client profile, assets.
  await supabase.from("conversations").insert({
    client_id: client.id,
    messages,
    collected,
    status: "complete",
  });

  await supabase
    .from("clients")
    .update({ business_name: business, use_case: useCase })
    .eq("id", client.id);

  const assetRows = [
    { kind: "breakdown", title: "Your breakdown", body: result.breakdown ?? "" },
    { kind: "ad_copy", title: "Ad copy", body: result.assets?.ad_copy ?? "" },
    { kind: "email", title: "Outreach email", body: result.assets?.email ?? "" },
    {
      kind: "landing_prompt",
      title: "Landing page prompt",
      body: result.assets?.landing_prompt ?? "",
    },
  ]
    .filter((a) => a.body.trim())
    .map((a) => ({ ...a, client_id: client.id }));

  if (assetRows.length > 0) {
    await supabase.from("assets").insert(assetRows);
  }

  return NextResponse.json({ ok: true, collected, generated: assetRows.length });
}

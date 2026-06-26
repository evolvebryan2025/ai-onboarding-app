import { getOrCreateClient } from "@/lib/client";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_PERSONA,
  DEFAULT_AGENT_PROMPT,
} from "@/lib/agent";
import Playground from "./Playground";

export const dynamic = "force-dynamic";

export default async function PlaygroundPage() {
  const client = await getOrCreateClient();
  const supabase = createClient();

  const { data: prompt } = await supabase
    .from("agent_prompts")
    .select("*")
    .eq("client_id", client?.id ?? "")
    .maybeSingle();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Prompt playground</h1>
      <p className="mt-1 text-sm text-muted">
        Change how your onboarding agent behaves. Describe what you want in plain
        English and it rewrites the prompt for you — no need to touch the system
        prompt.
      </p>
      <Playground
        initialPersona={prompt?.persona || DEFAULT_PERSONA}
        initialAgentPrompt={prompt?.agent_prompt || DEFAULT_AGENT_PROMPT}
        initialProvider={(client?.provider as "openai" | "openrouter") || "openai"}
        hasKey={Boolean(client?.provider_key)}
      />
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";

// Returns the current user's client row, creating it (and a default prompt) on
// first visit. Returns null when not authenticated.
export async function getOrCreateClient() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) return existing;

  const { data: created } = await supabase
    .from("clients")
    .insert({ user_id: user.id })
    .select("*")
    .single();

  if (created) {
    await supabase.from("agent_prompts").insert({ client_id: created.id });
  }
  return created;
}

import Link from "next/link";
import { getOrCreateClient } from "@/lib/client";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default async function Dashboard() {
  const client = await getOrCreateClient();
  const supabase = createClient();

  const [{ count: convoCount }, { count: assetCount }, { data: assets }] =
    await Promise.all([
      supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .eq("client_id", client?.id ?? ""),
      supabase
        .from("assets")
        .select("*", { count: "exact", head: true })
        .eq("client_id", client?.id ?? ""),
      supabase
        .from("assets")
        .select("*")
        .eq("client_id", client?.id ?? "")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">
        {client?.business_name || "Your dashboard"}
      </h1>
      <p className="mt-1 text-sm text-muted">
        Everything your onboarding agent has collected and built, in one place.
        No GHL required.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Onboarding sessions" value={convoCount ?? 0} />
        <Stat label="Assets generated" value={assetCount ?? 0} />
        <Stat label="Use case" value={client?.use_case || "Not set"} />
        <Stat label="Provider" value={client?.provider || "openai"} />
      </div>

      <h2 className="mt-10 text-lg font-bold text-white">Generated assets</h2>
      {assets && assets.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {assets.map((a) => (
            <Link
              key={a.id}
              href={`/app/assets/${a.id}`}
              className="card transition hover:border-brand"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-panel2 px-2.5 py-1 text-xs font-semibold text-muted">
                  {a.kind}
                </span>
                <span className="text-xs text-muted">View →</span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-white">
                {a.title || a.kind}
              </h3>
              <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-muted">
                {a.body}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-4 card text-sm text-muted">
          Nothing built yet. Run the onboarding agent and your ad copy, emails,
          landing-page prompt, and breakdown will appear here.
        </div>
      )}
    </div>
  );
}

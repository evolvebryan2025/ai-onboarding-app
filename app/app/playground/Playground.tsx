"use client";

import { useState } from "react";

type Provider = "openai" | "openrouter";

export default function Playground({
  initialPersona,
  initialAgentPrompt,
  initialProvider,
  hasKey,
}: {
  initialPersona: string;
  initialAgentPrompt: string;
  initialProvider: Provider;
  hasKey: boolean;
}) {
  const [persona, setPersona] = useState(initialPersona);
  const [agentPrompt, setAgentPrompt] = useState(initialAgentPrompt);
  const [provider, setProvider] = useState<Provider>(initialProvider);
  const [providerKey, setProviderKey] = useState("");
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState<"" | "rewrite" | "save">("");
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function rewrite() {
    if (!instruction.trim()) return;
    setBusy("rewrite");
    setError(null);
    setNote(null);
    try {
      const res = await fetch("/api/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rewrite",
          instruction,
          currentPrompt: agentPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Rewrite failed.");
      setAgentPrompt(data.updated);
      setInstruction("");
      setNote("Prompt updated. Review it, then Save.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  async function save() {
    setBusy("save");
    setError(null);
    setNote(null);
    try {
      const res = await fetch("/api/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          persona,
          agentPrompt,
          provider,
          providerKey: providerKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      setProviderKey("");
      setNote("Saved. Your agent and knowledge base are updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      {/* Left: plain-English control + provider */}
      <div className="space-y-6">
        <div className="card">
          <h2 className="text-base font-bold text-white">
            Tell it what to change
          </h2>
          <p className="mt-1 text-sm text-muted">
            Plain English. Example: &quot;Make this an AI interviewer that screens
            sales candidates and asks about their closing experience.&quot;
          </p>
          <textarea
            className="input mt-3 h-28 resize-none"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Describe the change..."
          />
          <button
            onClick={rewrite}
            className="btn-primary mt-3"
            disabled={busy !== "" || !instruction.trim()}
          >
            {busy === "rewrite" ? "Updating..." : "Update prompt"}
          </button>
        </div>

        <div className="card">
          <h2 className="text-base font-bold text-white">Model provider</h2>
          <p className="mt-1 text-sm text-muted">
            Use your own key so usage is billed to you.
          </p>
          <div className="mt-3">
            <label className="label">Provider</label>
            <div className="flex gap-2">
              {(["openai", "openrouter"] as Provider[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={
                    provider === p
                      ? "btn-primary capitalize"
                      : "btn-ghost capitalize"
                  }
                  type="button"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <label className="label">
              API key {hasKey && <span className="text-muted">(saved — leave blank to keep)</span>}
            </label>
            <input
              className="input"
              type="password"
              value={providerKey}
              onChange={(e) => setProviderKey(e.target.value)}
              placeholder={hasKey ? "••••••••" : "Paste your key"}
            />
          </div>
        </div>
      </div>

      {/* Right: the actual prompts */}
      <div className="space-y-6">
        <div className="card">
          <label className="label">Persona (company background)</label>
          <textarea
            className="input h-28 resize-none"
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
          />
        </div>
        <div className="card">
          <label className="label">Onboarding agent prompt</label>
          <textarea
            className="input h-64 resize-none font-mono text-xs"
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-brand">{error}</p>}
        {note && <p className="text-sm text-white">{note}</p>}

        <button onClick={save} className="btn-primary w-full" disabled={busy !== ""}>
          {busy === "save" ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

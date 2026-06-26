"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hey, I'm your onboarding agent. Quick first question: what do you want to use me for — onboarding your own clients, interviewing and hiring, or something else?",
};

export default function Chat() {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Show the finish action once the client has answered a few questions.
  const canFinish = messages.filter((m) => m.role === "user").length >= 3;

  async function finish() {
    setFinishing(true);
    setError(null);
    setNeedLogin(false);
    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setNeedLogin(true);
        return;
      }
      if (!res.ok) throw new Error(data.error || "Could not build.");
      router.push("/app");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setFinishing(false);
    }
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setError(null);

    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Agent unavailable.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[70vh] flex-col rounded-2xl border border-line bg-panel">
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                m.role === "user"
                  ? "max-w-[80%] rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-sm text-white"
                  : "max-w-[80%] rounded-2xl rounded-bl-sm bg-panel2 px-4 py-2.5 text-sm text-white"
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-panel2 px-4 py-2.5 text-sm text-muted">
              typing...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {error && (
        <p className="border-t border-line px-5 py-2 text-sm text-brand">{error}</p>
      )}

      {needLogin && (
        <div className="flex items-center justify-between gap-3 border-t border-line bg-panel2 px-5 py-3 text-sm">
          <span className="text-muted">Log in to save and build your breakdown.</span>
          <a href="/login" className="btn-primary px-4 py-2">
            Log in
          </a>
        </div>
      )}

      {canFinish && (
        <div className="border-t border-line px-3 pt-3">
          <button
            onClick={finish}
            className="btn-ghost w-full"
            disabled={finishing || loading}
          >
            {finishing ? "Building your breakdown..." : "Finish & build my breakdown"}
          </button>
        </div>
      )}

      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your answer..."
          disabled={loading}
        />
        <button type="submit" className="btn-primary" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

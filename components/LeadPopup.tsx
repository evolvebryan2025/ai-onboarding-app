"use client";

import { useEffect, useState } from "react";

// Shows a lead-capture form partway through the BSL.
// Per Juan: collect the visitor's info ~30-60s in so they can keep watching.
const REVEAL_AFTER_SECONDS = 45;

export default function LeadPopup() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem("att_lead_captured")) return;
    const t = setTimeout(() => setOpen(true), REVEAL_AFTER_SECONDS * 1000);
    return () => clearTimeout(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.includes("@")) {
      setError("Enter a valid email.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      if (!res.ok) throw new Error("Could not save. Try again.");
      window.localStorage.setItem("att_lead_captured", "1");
      setSubmitted(true);
      setTimeout(() => setOpen(false), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 sm:p-8">
        {submitted ? (
          <p className="py-6 text-center text-lg font-semibold text-white">
            You are in. Enjoy the rest.
          </p>
        ) : (
          <>
            <h2 className="text-xl font-bold text-white">
              Want to see the rest?
            </h2>
            <p className="mt-2 text-sm text-muted">
              Drop your details to keep watching and try the onboarding agent
              for your business.
            </p>
            <form onSubmit={submit} className="mt-5 space-y-3">
              <div>
                <label className="label" htmlFor="lead-name">
                  Name
                </label>
                <input
                  id="lead-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="label" htmlFor="lead-email">
                  Email
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                />
              </div>
              {error && <p className="text-sm text-brand">{error}</p>}
              <button type="submit" className="btn-primary w-full" disabled={saving}>
                {saving ? "Saving..." : "Keep watching"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

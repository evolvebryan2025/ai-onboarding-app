import Link from "next/link";
import LeadPopup from "@/components/LeadPopup";

export default function LandingPage() {
  return (
    <main className="relative">
      {/* Top bar */}
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="text-sm font-bold tracking-tight text-white">
            AI<span className="text-brand">Tech</span>
          </span>
          <Link href="/login" className="btn-ghost px-4 py-2">
            Client login
          </Link>
        </div>
      </header>

      {/* Hero + BSL */}
      <section className="mx-auto max-w-4xl px-5 pt-14 text-center sm:pt-20">
        <span className="inline-block rounded-full border border-line bg-panel px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted">
          The onboarding agent
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          Build a client&apos;s entire marketing system in{" "}
          <span className="text-brand">one conversation</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted sm:text-lg">
          Tell the agent what you do and what you need. It collects your offer,
          your ICP, and your goals, then builds only what is relevant to you.
        </p>

        {/* BSL video — swap src with the rendered Higgsfield VSL */}
        <div className="mx-auto mt-9 aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-black">
          <video
            className="h-full w-full"
            autoPlay
            muted
            playsInline
            controls
            poster="/bsl-poster.jpg"
          >
            <source src="/bsl.mp4" type="video/mp4" />
            Your browser does not support video.
          </video>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/onboarding" className="btn-primary w-full sm:w-auto">
            Try the onboarding agent
          </Link>
          <Link href="/login" className="btn-ghost w-full sm:w-auto">
            I already have an account
          </Link>
        </div>
      </section>

      {/* What it builds */}
      <section className="mx-auto mt-20 max-w-5xl px-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              t: "It listens",
              d: "A real conversation, not a form. The agent asks what you need and collects everything that matters.",
            },
            {
              t: "It scopes",
              d: "Only what is relevant to you. Onboarding, interviews, or your own use case — you choose.",
            },
            {
              t: "It builds",
              d: "Ad copy, email campaigns, funnels, landing pages, and graphics. The work of a week, in minutes.",
            },
          ].map((c) => (
            <div key={c.t} className="card">
              <h3 className="text-base font-bold text-white">{c.t}</h3>
              <p className="mt-2 text-sm text-muted">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto mt-24 max-w-6xl px-5 py-10 text-center text-xs text-muted">
        AI Tech Solutions — Onboarding Agent
      </footer>

      <LeadPopup />
    </main>
  );
}

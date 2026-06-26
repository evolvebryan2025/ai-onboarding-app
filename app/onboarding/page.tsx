import Link from "next/link";
import Chat from "@/components/Chat";

export default function OnboardingPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm font-bold tracking-tight text-white">
          AI<span className="text-brand">Tech</span>
        </Link>
        <Link href="/login" className="btn-ghost px-4 py-2">
          Save my results
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-white sm:text-3xl">
        Talk to the onboarding agent
      </h1>
      <p className="mt-2 text-sm text-muted">
        No forms. Just answer its questions. It figures out what you need and
        builds the breakdown for your business.
      </p>

      <div className="mt-6">
        <Chat />
      </div>
    </main>
  );
}

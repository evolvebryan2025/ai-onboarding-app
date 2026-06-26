import Link from "next/link";

const NAV = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/playground", label: "Playground" },
  { href: "/onboarding", label: "Onboarding agent" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-6">
            <Link href="/app" className="text-sm font-bold tracking-tight text-white">
              AI<span className="text-brand">Tech</span>
            </Link>
            <nav className="hidden gap-4 sm:flex">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="text-sm text-muted transition hover:text-white"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <form action="/auth/signout" method="post">
            <button className="btn-ghost px-4 py-2" type="submit">
              Sign out
            </button>
          </form>
        </div>
        <nav className="flex gap-4 border-t border-line px-5 py-2 sm:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm text-muted">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}

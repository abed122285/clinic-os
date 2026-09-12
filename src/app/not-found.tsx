import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-svh place-items-center bg-background px-5">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted" dir="ltr">
          404
        </p>
        <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink md:text-4xl">
          This page doesn’t exist.
        </h1>
        <p className="mt-3 text-muted">The link may be outdated — let’s get you back.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center rounded-sm bg-navy px-6 font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift"
          >
            Back to home
          </Link>
          <Link
            href="/demo"
            className="inline-flex h-12 items-center rounded-sm border border-line px-6 font-semibold text-ink transition-colors hover:bg-surface"
          >
            Try the demo
          </Link>
        </div>
      </div>
    </main>
  );
}

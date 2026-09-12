"use client";

import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60svh] place-items-center">
      <div className="max-w-md rounded-md border border-line bg-surface p-8 text-center shadow-float">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-navy/5 text-navy">
          !
        </span>
        <h1 className="mt-4 text-lg font-semibold text-ink">Something went wrong.</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          The workspace hit an unexpected error. Your data was not affected.
        </p>
        {error.digest ? (
          <p className="mt-3 text-xs text-muted/70" dir="ltr">
            Reference: {error.digest}
          </p>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex h-11 items-center rounded-sm bg-navy px-5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

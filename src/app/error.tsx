"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MdErrorOutline } from "react-icons/md";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("SportNest route error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-base-100 px-4 py-16 text-base-content">
      <div className="w-full max-w-md rounded-box border border-base-300 bg-base-100 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-base-200 text-error">
          <MdErrorOutline className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Something went wrong</h1>
        <p className="mt-2 text-sm text-base-content/70">
          An unexpected error occurred while loading this page. Try again or
          head back to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn btn-primary btn-sm"
          >
            Try Again
          </button>
          <Link href="/" className="btn btn-outline btn-sm border-base-300">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

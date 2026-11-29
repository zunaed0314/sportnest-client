import Link from "next/link";
import { MdSportsSoccer } from "react-icons/md";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-base-100 px-4 py-16 text-base-content">
      <div className="w-full max-w-md rounded-box border border-base-300 bg-base-100 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-base-200 text-primary">
          <MdSportsSoccer className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-primary">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-sm text-base-content/70">
          The page or venue you&apos;re looking for doesn&apos;t exist or may
          have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary btn-sm">
            Back to Home
          </Link>
          <Link
            href="/facilities"
            className="btn btn-outline btn-sm border-base-300"
          >
            Browse Facilities
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { FACILITY_TYPES } from "@/types/api";

const CORE_PAGES = [
  { label: "Home", href: "/" },
  { label: "Browse Facilities", href: "/facilities" },
  { label: "My Booking Dashboard", href: "/dashboard" },
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
  { label: "Contact & Partnerships", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export default function SitemapPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-14 text-base-content">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Sitemap</h1>
        <p className="mt-1 text-sm text-base-content/70">
          Quick directory of all public pages and sport categories on SportNest.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-base font-bold">Core Pages</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {CORE_PAGES.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link link-primary link-hover">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-base font-bold">Browse by Sport</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {FACILITY_TYPES.map((type) => (
              <li key={type}>
                <Link
                  href={`/facilities?facility_type=${encodeURIComponent(type)}`}
                  className="link link-primary link-hover"
                >
                  {type}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";
import {
  MdAccessTime,
  MdArrowOutward,
  MdEmail,
  MdLocationOn,
  MdPhone,
  MdSportsSoccer,
} from "react-icons/md";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa6";
import { FACILITY_TYPES } from "@/types/api";

const POPULAR_AREAS = ["Dhanmondi", "Banani", "Uttara", "Gulshan", "Mirpur"];

const PLATFORM_LINKS = [
  { label: "Browse Facilities", href: "/facilities" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Booking Dashboard", href: "/dashboard" },
  { label: "Partner With Us", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: FaLinkedinIn },
  { label: "YouTube", href: "https://youtube.com", Icon: FaYoutube },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-base-300 bg-base-200 text-base-content">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-bold"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-content">
              <MdSportsSoccer className="h-5 w-5" />
            </span>
            <span>
              Sport<span className="text-primary">Nest</span>
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-relaxed text-base-content/75">
            Real-time sports venue booking across Dhaka. Compare hourly rates,
            inspect live slot schedules, and reserve turfs, courts, pools, and
            arenas without phone-call delays.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {POPULAR_AREAS.map((area) => (
              <Link
                key={area}
                href={`/facilities?search=${encodeURIComponent(area)}`}
                className="badge badge-sm border border-base-300 bg-base-100 py-2.5 text-xs text-base-content/80 hover:border-primary hover:text-primary"
              >
                {area}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-base-300 bg-base-100 text-base-content/70 transition-colors hover:border-primary hover:text-primary"
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-base-content/60">
            Platform
          </h3>
          <ul className="space-y-2.5 text-sm">
            {PLATFORM_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link link-hover">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-base-content/60">
            Sports Categories
          </h3>
          <ul className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
            {FACILITY_TYPES.slice(0, 6).map((type) => (
              <li key={type}>
                <Link
                  href={`/facilities?facility_type=${encodeURIComponent(type)}`}
                  className="link link-hover"
                >
                  {type}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-base-content/60">
            Support &amp; Operations
          </h3>
          <ul className="space-y-3 text-sm text-base-content/80">
            <li className="flex items-start gap-2.5">
              <MdLocationOn className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>Road 11, Banani, Dhaka 1213, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MdPhone className="h-4 w-4 shrink-0 text-primary" />
              <a href="tel:+8801700000000" className="link link-hover">
                +880 1700-000000
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MdEmail className="h-4 w-4 shrink-0 text-primary" />
              <a
                href="mailto:support@sportnest.app"
                className="link link-hover"
              >
                support@sportnest.app
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MdAccessTime className="h-4 w-4 shrink-0 text-primary" />
              <span>Daily Support: 06:00 AM – 11:00 PM</span>
            </li>
          </ul>

          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Contact our team
            <MdArrowOutward className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="border-t border-base-300 bg-base-100/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-base-content/65 sm:flex-row">
          <p>© {year} SportNest. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="link link-hover">
              Privacy
            </Link>
            <Link href="/terms" className="link link-hover">
              Terms
            </Link>
            <Link href="/sitemap" className="link link-hover">
              Sitemap
            </Link>
            <Link href="/contact" className="link link-hover">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

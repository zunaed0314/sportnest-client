import Link from "next/link";
import { MdAccessTime, MdEmail, MdLocationOn, MdPhone } from "react-icons/md";

export default function ContactPage() {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
            Contact SportNest
          </h1>
          <p className="mt-1 text-sm text-hero-content1">
            Questions about a booking or want to list your sports facility on
            SportNest? Reach out to our Dhaka operations team.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 px-4 py-12 md:grid-cols-2">
        <div className="space-y-4 rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-bold">Support &amp; Partnerships</h2>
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
        </div>

        <div className="space-y-4 rounded-box border border-base-300 bg-base-200 p-6">
          <h2 className="text-lg font-bold">Venue Onboarding</h2>
          <p className="text-sm leading-relaxed text-base-content/75">
            All venues on SportNest are verified by our admin team before going
            live. Send your venue name, location, hourly rates, and daily slot
            schedule to{" "}
            <a
              href="mailto:support@sportnest.app"
              className="link link-primary font-medium"
            >
              support@sportnest.app
            </a>{" "}
            and we&apos;ll publish your listing within 24 hours.
          </p>
          <Link href="/facilities" className="btn btn-primary btn-sm">
            Browse Active Venues
          </Link>
        </div>
      </section>
    </main>
  );
}

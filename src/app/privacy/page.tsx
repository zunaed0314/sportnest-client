export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-14 text-base-content">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Last updated: November 2026
        </p>
      </div>

      <section className="space-y-2 rounded-box border border-base-300 bg-base-100 p-6 text-sm leading-relaxed text-base-content/80">
        <h2 className="text-base font-bold text-base-content">
          1. Information We Collect
        </h2>
        <p>
          SportNest stores only the account details required to authenticate you
          (name, email address, and session credentials) and your facility
          booking records (venue, date, time slot, and status).
        </p>

        <h2 className="pt-3 text-base font-bold text-base-content">
          2. How We Use Your Data
        </h2>
        <p>
          Your information is used strictly to confirm slot availability,
          prevent double bookings, display your booking history, and let
          platform admins manage reservations. We do not sell user data.
        </p>

        <h2 className="pt-3 text-base font-bold text-base-content">
          3. Cookies &amp; Security
        </h2>
        <p>
          Authentication sessions use secure, HttpOnly cookies. To request
          account or booking data removal, contact{" "}
          <a href="mailto:support@sportnest.app" className="link link-primary">
            support@sportnest.app
          </a>
          .
        </p>
      </section>
    </main>
  );
}

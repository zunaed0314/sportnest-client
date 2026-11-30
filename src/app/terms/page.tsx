export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-14 text-base-content">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Terms of Service
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Last updated: November 2026
        </p>
      </div>

      <section className="space-y-2 rounded-box border border-base-300 bg-base-100 p-6 text-sm leading-relaxed text-base-content/80">
        <h2 className="text-base font-bold text-base-content">
          1. Bookings, Holds &amp; Advance Payments
        </h2>
        <p>
          Selecting a time slot places a temporary 15-minute hold while you
          complete a 30% advance deposit through SSLCommerz. Once verified, your
          booking is confirmed immediately and the remaining 70% balance is paid
          at the venue. Unpaid holds expire automatically after 15 minutes and
          release the slot to other players.
        </p>

        <h2 className="pt-3 text-base font-bold text-base-content">
          2. Pricing &amp; Cancellations
        </h2>
        <p>
          All hourly rates displayed on SportNest are fixed per slot duration.
          Players may cancel active bookings directly from their dashboard prior
          to match time, which unlocks the slot immediately.
        </p>

        <h2 className="pt-3 text-base font-bold text-base-content">
          3. Venue Conduct
        </h2>
        <p>
          Players must respect facility capacity limits, scheduled slot times,
          and on-site rules. Repeated no-shows may result in booking
          restrictions.
        </p>
      </section>
    </main>
  );
}

import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default function DashboardPage() {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
            My Booking Dashboard
          </h1>
          <p className="mt-1 text-sm text-hero-content1">
            Track your upcoming matches, booking status, and monthly playing
            activity.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <DashboardClient />
      </section>
    </main>
  );
}

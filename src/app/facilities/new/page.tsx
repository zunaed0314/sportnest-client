import Link from "next/link";
import { MdArrowBack } from "react-icons/md";
import { FacilityForm } from "@/components/facilities/FacilityForm";
import { AdminOnlyGate } from "@/components/facilities/AdminOnlyGate";

export default function NewFacilityPage() {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <Link
            href="/facilities"
            className="btn btn-ghost btn-xs mb-3 gap-1 px-0 text-hero-content1 hover:bg-transparent hover:text-hero-content2"
          >
            <MdArrowBack className="h-4 w-4" />
            Back to facilities
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
            List a Sports Facility
          </h1>
          <p className="mt-1 text-sm text-hero-content1">
            Set your hourly price, player capacity, and daily open slots so
            players can book immediately.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8">
        <AdminOnlyGate>
          <FacilityForm mode="create" />
        </AdminOnlyGate>
      </section>
    </main>
  );
}

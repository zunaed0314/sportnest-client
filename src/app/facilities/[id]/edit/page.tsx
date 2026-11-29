import { Suspense } from "react";
import Link from "next/link";
import { MdArrowBack } from "react-icons/md";
import { ApiError, facilitiesApi } from "@/lib/api";
import { FacilityForm } from "@/components/facilities/FacilityForm";
import { AdminOnlyGate } from "@/components/facilities/AdminOnlyGate";
import type { Facility } from "@/types/api";

type EditFacilityPageProps = {
  params: Promise<{ id: string }>;
};

function EditFacilitySkeleton() {
  return (
    <div className="space-y-4 rounded-box border border-base-300 bg-base-100 p-6">
      <div className="skeleton h-8 w-56" />
      <div className="skeleton h-12 w-full" />
      <div className="skeleton h-12 w-full" />
      <div className="skeleton h-32 w-full" />
    </div>
  );
}

async function EditFacilityContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let facility: Facility | null = null;
  let errorState: "not_found" | "server_error" | null = null;

  try {
    const response = await facilitiesApi.getById(id);
    facility = response.data;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      errorState = "not_found";
    } else {
      errorState = "server_error";
    }
  }

  if (errorState === "not_found" || (!facility && !errorState)) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-10 text-center">
        <h2 className="text-xl font-bold">Facility Not Found</h2>
        <p className="mt-2 text-sm text-base-content/70">
          This listing no longer exists or the ID is invalid.
        </p>
        <Link href="/admin" className="btn btn-primary btn-sm mt-5">
          Back to Admin
        </Link>
      </div>
    );
  }

  if (errorState === "server_error" || !facility) {
    return (
      <div role="alert" className="alert alert-warning">
        <span>
          Unable to load facility details right now. Check that the SportNest
          API server is running on port 5006.
        </span>
      </div>
    );
  }

  return (
    <AdminOnlyGate>
      <FacilityForm mode="edit" initialFacility={facility} />
    </AdminOnlyGate>
  );
}

export default function EditFacilityPage({ params }: EditFacilityPageProps) {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <Link
            href="/admin"
            className="btn btn-ghost btn-xs mb-3 gap-1 px-0 text-hero-content1 hover:bg-transparent hover:text-hero-content2"
          >
            <MdArrowBack className="h-4 w-4" />
            Back to admin
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
            Edit Facility
          </h1>
          <p className="mt-1 text-sm text-hero-content1">
            Update pricing, capacity, description, or daily slot schedule.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8">
        <Suspense fallback={<EditFacilitySkeleton />}>
          <EditFacilityContent params={params} />
        </Suspense>
      </section>
    </main>
  );
}

import Link from "next/link";
import { facilitiesApi } from "@/lib/api";
import { FacilityCard } from "@/components/facilities/FacilityCard";
import type { Facility } from "@/types/api";

export function FeaturedFacilitiesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="card overflow-hidden border border-base-300 bg-base-100"
        >
          <div className="skeleton aspect-16/10 w-full rounded-none" />
          <div className="card-body gap-3 p-5">
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-10 w-full" />
            <div className="flex items-center justify-between pt-2">
              <div className="skeleton h-6 w-24" />
              <div className="skeleton h-8 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export async function FeaturedFacilities() {
  let facilities: Facility[] | null = null;

  try {
    const response = await facilitiesApi.list({ sort: "popular", limit: 6 });
    facilities = response.data;
  } catch {
    facilities = null;
  }

  if (facilities === null) {
    return (
      <div role="alert" className="alert alert-warning">
        <span>
          Could not load live facilities right now. Make sure the SportNest API
          server is running on port 5006.
        </span>
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className="rounded-box border border-base-300 bg-base-200/40 p-10 text-center">
        <p className="font-medium">No facilities listed yet.</p>
        <Link href="/contact" className="btn btn-primary btn-sm mt-4">
          Contact Us to List a Venue
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {facilities.map((facility) => (
        <FacilityCard key={facility._id} facility={facility} />
      ))}
    </div>
  );
}

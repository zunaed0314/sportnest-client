import { Suspense } from "react";
import { FacilityFilters } from "@/components/facilities/FacilityFilters";
import { ListVenueCta } from "@/components/facilities/ListVenueCta";
import {
  FacilitiesList,
  FacilitiesListSkeleton,
  type FacilitiesSearchParams,
} from "@/components/facilities/FacilitiesList";

type FacilitiesPageProps = {
  searchParams: FacilitiesSearchParams;
};

export default function FacilitiesPage({ searchParams }: FacilitiesPageProps) {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
              Explore Sports Facilities
            </h1>
            <p className="mt-1 text-sm text-hero-content1">
              Compare hourly pricing, player capacity, and daily slots across
              verified venues
            </p>
          </div>

          <ListVenueCta />
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <Suspense
          fallback={<div className="skeleton h-32 w-full rounded-box" />}
        >
          <FacilityFilters />
        </Suspense>

        <Suspense fallback={<FacilitiesListSkeleton />}>
          <FacilitiesList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

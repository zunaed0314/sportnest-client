import { Suspense } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, Persons } from "@gravity-ui/icons";
import {
  MdAcUnit,
  MdArrowBack,
  MdCheckroom,
  MdEventAvailable,
  MdEventSeat,
  MdLightbulbOutline,
  MdLocalDrink,
  MdLocalParking,
  MdMedicalServices,
  MdSportsHandball,
  MdWc,
  MdWifi,
} from "react-icons/md";
import type { IconType } from "react-icons";
import { ApiError, facilitiesApi } from "@/lib/api";
import { BookingPanel } from "@/components/facilities/BookingPanel";
import { FacilityGallery } from "@/components/facilities/FacilityGallery";
import type { Facility, FacilityAmenity } from "@/types/api";

type FacilityDetailPageProps = {
  params: Promise<{ id: string }>;
};

const AMENITY_ICONS: Record<FacilityAmenity, IconType> = {
  Floodlights: MdLightbulbOutline,
  Parking: MdLocalParking,
  "Locker Room": MdCheckroom,
  "Drinking Water": MdLocalDrink,
  Washroom: MdWc,
  "First Aid": MdMedicalServices,
  "Air Conditioning": MdAcUnit,
  "Equipment Rental": MdSportsHandball,
  "Spectator Seating": MdEventSeat,
  "Wi-Fi": MdWifi,
};

function FacilityDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="skeleton mb-6 h-5 w-40" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="skeleton aspect-16/9 w-full rounded-box" />
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-24 w-full rounded-box" />
        </div>
        <div className="lg:col-span-4">
          <div className="skeleton h-96 w-full rounded-box" />
        </div>
      </div>
    </div>
  );
}

async function FacilityDetailContent({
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
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Facility Not Found</h1>
        <p className="mt-2 text-sm text-base-content/70">
          This venue may have been removed or the link is invalid.
        </p>
        <Link href="/facilities" className="btn btn-primary btn-sm mt-6">
          Browse All Facilities
        </Link>
      </div>
    );
  }

  if (errorState === "server_error" || !facility) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div role="alert" className="alert alert-warning">
          <span>
            Unable to load venue details right now. Make sure the SportNest API
            server is running on port 5006.
          </span>
        </div>
      </div>
    );
  }

  const amenities = facility.amenities ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link
        href="/facilities"
        className="btn btn-ghost btn-sm mb-6 gap-1.5 px-2 text-base-content/75"
      >
        <MdArrowBack className="h-4 w-4" />
        Back to all facilities
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Venue Details */}
        <div className="space-y-6 lg:col-span-8">
          <FacilityGallery
            name={facility.name}
            facilityType={facility.facility_type}
            coverImage={facility.image}
            images={facility.images}
          />

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight">
              {facility.name}
            </h1>
            <p className="flex items-center gap-2 text-base text-base-content/75">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              <span>{facility.location}</span>
            </p>
          </div>

          {/* Key Facts Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-box border border-base-300 bg-base-200 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/60">
                <Persons className="h-4 w-4 text-primary" />
                Capacity
              </p>
              <p className="mt-1 text-lg font-bold">
                Up to {facility.capacity} players
              </p>
            </div>

            <div className="rounded-box border border-base-300 bg-base-200 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/60">
                <Calendar className="h-4 w-4 text-primary" />
                Daily Schedule
              </p>
              <p className="mt-1 text-lg font-bold">
                {facility.available_slots.length} time slots
              </p>
            </div>

            <div className="col-span-2 rounded-box border border-base-300 bg-base-200 p-4 sm:col-span-1">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/60">
                <MdEventAvailable className="h-4 w-4 text-primary" />
                Total Bookings
              </p>
              <p className="mt-1 text-lg font-bold">
                {facility.booking_count} completed
              </p>
            </div>
          </div>

          {/* Description */}
          <section className="rounded-box border border-base-300 bg-base-100 p-6">
            <h2 className="text-lg font-bold">About this facility</h2>
            <p className="mt-2 leading-relaxed text-base-content/80">
              {facility.description}
            </p>
          </section>

          {/* Amenities */}
          {amenities.length > 0 && (
            <section className="rounded-box border border-base-300 bg-base-100 p-6">
              <h2 className="text-lg font-bold">Venue Amenities</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenities.map((amenity) => {
                  const Icon = AMENITY_ICONS[amenity];
                  return (
                    <div
                      key={amenity}
                      className="flex items-center gap-2.5 rounded-lg border border-base-300 bg-base-200 px-3 py-2.5 text-sm font-medium"
                    >
                      {Icon && (
                        <Icon className="h-4 w-4 shrink-0 text-primary" />
                      )}
                      <span className="truncate">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Daily Slots Reference */}
          <section className="rounded-box border border-base-300 bg-base-100 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Clock className="h-5 w-5 text-primary" />
              Standard Daily Slots
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {facility.available_slots.map((slot) => (
                <span
                  key={slot}
                  className="badge badge-lg border border-base-300 bg-base-200 text-base-content"
                >
                  {slot}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs text-base-content/60">
              Listed by:{" "}
              <span className="font-medium">{facility.owner_email}</span>
            </p>
          </section>
        </div>

        {/* Right: Sticky Live Slot Booking Panel */}
        <div className="lg:col-span-4">
          <BookingPanel facility={facility} />
        </div>
      </div>
    </div>
  );
}

export default function FacilityDetailPage({
  params,
}: FacilityDetailPageProps) {
  return (
    <main className="bg-base-100 text-base-content">
      <Suspense fallback={<FacilityDetailSkeleton />}>
        <FacilityDetailContent params={params} />
      </Suspense>
    </main>
  );
}

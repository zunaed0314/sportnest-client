import { Suspense } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  CircleCheck,
  Clock,
  Magnifier,
  MapPin,
} from "@gravity-ui/icons";
import {
  MdFitnessCenter,
  MdPool,
  MdSportsBasketball,
  MdSportsCricket,
  MdSportsSoccer,
  MdSportsTennis,
  MdStadium,
  MdVerifiedUser,
} from "react-icons/md";
import { GiShuttlecock } from "react-icons/gi";
import type { IconType } from "react-icons";
import { FACILITY_TYPES, type FacilityType } from "@/types/api";
import { HeroSearchBar } from "@/components/home/HeroSearchBar";
import { SportsMarquee } from "@/components/home/SportsMarquee";
import {
  FeaturedFacilities,
  FeaturedFacilitiesSkeleton,
} from "@/components/home/FeaturedFacilities";

const POPULAR_AREAS = [
  "Dhanmondi",
  "Banani",
  "Uttara",
  "Gulshan",
  "Mirpur",
  "Bashundhara",
];

const SPORT_CARDS: Record<FacilityType, { icon: IconType; subtitle: string }> =
  {
    "Football Turf": {
      icon: MdSportsSoccer,
      subtitle: "5-a-side & 7-a-side turfs",
    },
    "Cricket Pitch": {
      icon: MdSportsCricket,
      subtitle: "Turf & astro practice nets",
    },
    "Badminton Court": {
      icon: GiShuttlecock,
      subtitle: "Indoor wooden & PVC mats",
    },
    "Basketball Court": {
      icon: MdSportsBasketball,
      subtitle: "Full & half-court games",
    },
    "Tennis Court": {
      icon: MdSportsTennis,
      subtitle: "Clay & hard singles/doubles",
    },
    "Swimming Pool": {
      icon: MdPool,
      subtitle: "Lap pools & hourly lanes",
    },
    "Indoor Arena": {
      icon: MdStadium,
      subtitle: "All-weather multi-sport domes",
    },
    "Gym & Fitness": {
      icon: MdFitnessCenter,
      subtitle: "Strength & conditioning studios",
    },
  };

const BOOKING_STEPS = [
  {
    step: "01",
    icon: Magnifier,
    title: "Find a Venue",
    description:
      "Filter by sport, neighborhood, and hourly rate to find a space that fits your group size.",
  },
  {
    step: "02",
    icon: Calendar,
    title: "Choose Date & Time Slot",
    description:
      "Check live slot availability for any date. Already-booked slots are locked automatically.",
  },
  {
    step: "03",
    icon: CircleCheck,
    title: "Confirm & Track",
    description:
      "Lock in your booking with transparent hourly pricing and manage upcoming games from your dashboard.",
  },
];

export default function HomePage() {
  return (
    <main className="bg-base-100 text-base-content">
      {/* 1. Split Booking-First Hero */}
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-border-custom bg-base-100 px-3 py-1 text-xs font-semibold text-base-content">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Real-Time Sports Venue Booking
            </p>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-hero-content2 sm:text-5xl">
              Find and book sports venues without the back-and-forth
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-hero-content1">
              Browse verified football turfs, cricket nets, badminton courts,
              swimming pools, and indoor arenas. Compare transparent hourly
              rates and reserve open time slots directly.
            </p>

            <HeroSearchBar />

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-hero-content1">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                Live slot locking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MdVerifiedUser className="h-4 w-4 text-primary" />
                Fixed hourly pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CircleCheck className="h-4 w-4 text-primary" />
                No double bookings
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-box border border-border-custom bg-base-100 p-6 text-base-content shadow-sm">
              <div className="flex items-center justify-between border-b border-base-300 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
                    Quick Browse
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold">
                    Popular Locations in Dhaka
                  </h2>
                </div>
                <MapPin className="h-5 w-5 text-primary" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {POPULAR_AREAS.map((area) => (
                  <Link
                    key={area}
                    href={`/facilities?search=${encodeURIComponent(area)}`}
                    className="btn btn-sm border border-base-300 bg-base-200 font-medium text-base-content hover:border-primary hover:bg-primary hover:text-primary-content"
                  >
                    {area}
                  </Link>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-base-300 pt-5 text-center">
                <div className="rounded-lg bg-base-200 p-3">
                  <p className="text-xl font-bold text-primary">8</p>
                  <p className="mt-0.5 text-xs text-base-content/70">
                    Sport Types
                  </p>
                </div>
                <div className="rounded-lg bg-base-200 p-3">
                  <p className="text-xl font-bold text-primary">24h</p>
                  <p className="mt-0.5 text-xs text-base-content/70">
                    Online Slots
                  </p>
                </div>
                <div className="rounded-lg bg-base-200 p-3">
                  <p className="text-xl font-bold text-primary">0%</p>
                  <p className="mt-0.5 text-xs text-base-content/70">
                    Hidden Fees
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/facilities"
                  className="btn btn-primary btn-sm flex-1 gap-1"
                >
                  Browse All Venues
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="btn btn-sm flex-1 border-0 bg-button-special text-button-special-content hover:opacity-90"
                >
                  My Bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sports Marquee Strip */}
      <SportsMarquee />

      {/* 3. Live Featured Facilities */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Available Venues</h2>
            <p className="mt-1 text-sm text-base-content/70">
              Popular sports facilities with live slot schedules
            </p>
          </div>
          <Link
            href="/facilities"
            className="btn btn-outline btn-sm gap-1 border-base-300"
          >
            View all venues
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<FeaturedFacilitiesSkeleton />}>
          <FeaturedFacilities />
        </Suspense>
      </section>

      {/* 4. Browse by Sport Grid */}
      <section className="border-y border-base-300 bg-base-200 py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8">
            <h2 className="text-2xl font-bold sm:text-3xl">Browse by Sport</h2>
            <p className="mt-1 text-sm text-base-content/70">
              Jump straight to the courts, pitches, or pools you want to play on
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FACILITY_TYPES.map((type) => {
              const { icon: Icon, subtitle } = SPORT_CARDS[type];
              return (
                <Link
                  key={type}
                  href={`/facilities?facility_type=${encodeURIComponent(type)}`}
                  className="group flex items-start gap-4 rounded-box border border-base-300 bg-base-100 p-4 transition-colors hover:border-primary"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-base-200 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-content">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-base-content group-hover:text-primary">
                      {type}
                    </h3>
                    <p className="mt-0.5 text-xs text-base-content/70">
                      {subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. How Booking Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold sm:text-3xl">How Booking Works</h2>
          <p className="mt-1 text-sm text-base-content/70">
            Three straightforward steps from searching to stepping onto the
            pitch
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {BOOKING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-box border border-base-300 bg-base-100 p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-base-200 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-base-content/40">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/70">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Venue Partnership CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-box border border-border-custom bg-hero p-8 text-hero-content1 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-hero-content2">
              Manage a turf, court, or sports arena?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-hero-content1">
              Partner with SportNest to showcase your venue, publish verified
              hourly rates, and fill off-peak time slots across Dhaka.
            </p>
          </div>
          <Link
            href="/contact"
            className="btn shrink-0 border-0 bg-button-special text-button-special-content hover:opacity-90"
          >
            Partner With Us
          </Link>
        </div>
      </section>
    </main>
  );
}

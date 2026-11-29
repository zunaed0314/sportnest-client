"use client";

import Link from "next/link";
import Marquee from "react-fast-marquee";
import {
  MdFitnessCenter,
  MdPool,
  MdSportsBasketball,
  MdSportsCricket,
  MdSportsSoccer,
  MdSportsTennis,
  MdStadium,
} from "react-icons/md";
import { GiShuttlecock } from "react-icons/gi";
import type { IconType } from "react-icons";
import { FACILITY_TYPES, type FacilityType } from "@/types/api";

const SPORT_ICONS: Record<FacilityType, IconType> = {
  "Football Turf": MdSportsSoccer,
  "Cricket Pitch": MdSportsCricket,
  "Badminton Court": GiShuttlecock,
  "Basketball Court": MdSportsBasketball,
  "Tennis Court": MdSportsTennis,
  "Swimming Pool": MdPool,
  "Indoor Arena": MdStadium,
  "Gym & Fitness": MdFitnessCenter,
};

export function SportsMarquee() {
  return (
    <section className="border-y border-base-300 bg-base-200/60 py-5">
      <Marquee pauseOnHover speed={42} autoFill>
        {FACILITY_TYPES.map((type) => {
          const Icon = SPORT_ICONS[type];
          return (
            <Link
              key={type}
              href={`/facilities?facility_type=${encodeURIComponent(type)}`}
              className="mx-3 flex items-center gap-2.5 rounded-full border border-base-300 bg-base-100 px-5 py-2.5 text-sm font-medium shadow-xs transition-colors hover:border-primary hover:text-primary"
            >
              <Icon className="h-5 w-5 text-primary" />
              <span>{type}</span>
            </Link>
          );
        })}
      </Marquee>
    </section>
  );
}

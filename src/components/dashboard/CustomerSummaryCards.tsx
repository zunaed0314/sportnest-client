"use client";

import {
  MdAttachMoney,
  MdEventAvailable,
  MdSportsSoccer,
} from "react-icons/md";
import type { CustomerStats } from "@/types/api";
import { KpiCard } from "@/components/admin/KpiCard";

type CustomerSummaryCardsProps = {
  kpis: CustomerStats["kpis"] | null;
  loading: boolean;
};

export function CustomerSummaryCards({
  kpis,
  loading,
}: CustomerSummaryCardsProps) {
  if (loading || !kpis) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-box" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard
        label="Upcoming Matches"
        value={kpis.upcomingMatches.toLocaleString()}
        hint="Confirmed, today or later"
        Icon={MdEventAvailable}
        accent="primary"
      />
      <KpiCard
        label="Hours Played"
        value={`${kpis.totalHoursPlayed} hr`}
        hint="Confirmed sessions"
        Icon={MdSportsSoccer}
        accent="success"
      />
      <KpiCard
        label="Total Spent"
        value={`৳${kpis.totalSpent.toLocaleString()}`}
        hint={`${kpis.totalBookings} booking(s) total`}
        Icon={MdAttachMoney}
        accent="warning"
      />
    </div>
  );
}

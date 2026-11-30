"use client";

import {
  MdAccountBalanceWallet,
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-box" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        label="Advance Paid"
        value={`৳${kpis.totalSpent.toLocaleString()}`}
        hint={`${kpis.totalBookings} booking(s) total`}
        Icon={MdAttachMoney}
        accent="warning"
      />
      <KpiCard
        label="Due at Venue"
        value={`৳${(kpis.dueAtVenue ?? 0).toLocaleString()}`}
        hint="Remaining balance on arrival"
        Icon={MdAccountBalanceWallet}
        accent="neutral"
      />
    </div>
  );
}

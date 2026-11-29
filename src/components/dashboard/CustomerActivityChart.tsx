"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CustomerStats } from "@/types/api";

type CustomerActivityChartProps = {
  data: CustomerStats["monthlyActivity"] | null;
  loading: boolean;
};

export function CustomerActivityChart({
  data,
  loading,
}: CustomerActivityChartProps) {
  if (loading || !data) {
    return <div className="skeleton h-56 w-full rounded-box" />;
  }

  if (data.length === 0) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-6 text-sm text-base-content/70">
        Your booking activity will appear here once you book a venue slot.
      </div>
    );
  }

  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold">Your Monthly Activity</h3>
      <p className="mt-1 text-xs text-base-content/60">
        Active bookings over the last {data.length} month(s)
      </p>
      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value) => {
                const num = typeof value === "number" ? value : Number(value);
                return [num, "bookings"];
              }}
            />
            <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

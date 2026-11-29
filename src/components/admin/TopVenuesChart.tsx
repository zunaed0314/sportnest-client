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
import type { AdminStats } from "@/types/api";

type Props = { data: AdminStats["topVenues"] };

export function TopVenuesChart({ data }: Props) {
  const chartData = data.map((v) => ({
    name: v.name.length > 18 ? `${v.name.slice(0, 18)}…` : v.name,
    bookings: v.bookings,
  }));

  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold">Top 5 Venues</h3>
      <p className="mt-1 text-xs text-base-content/60">By booking volume</p>
      <div className="mt-4 h-64">
        {chartData.length === 0 ? (
          <p className="pt-12 text-center text-sm text-base-content/60">
            No venue activity yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 11 }}
                width={120}
              />
              <Tooltip
                formatter={(value) => {
                  const num = typeof value === "number" ? value : Number(value);
                  return [num, "bookings"];
                }}
              />
              <Bar dataKey="bookings" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

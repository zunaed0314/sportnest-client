"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminStats } from "@/types/api";

type Props = { data: AdminStats["trend"] };

const fmtDay = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

export function BookingsTrendChart({ data }: Props) {
  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold">Bookings &amp; Revenue Trend</h3>
      <p className="mt-1 text-xs text-base-content/60">
        Last {data.length} days
      </p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis
              dataKey="date"
              tickFormatter={(v: string) => fmtDay(v)}
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              labelFormatter={(label) =>
                typeof label === "string" ? fmtDay(label) : label
              }
              formatter={(value, name) => {
                const num = typeof value === "number" ? value : Number(value);
                return name === "revenue"
                  ? [`৳${num.toLocaleString()}`, "revenue"]
                  : [num, name];
              }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="bookings"
              stroke="#22c55e"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

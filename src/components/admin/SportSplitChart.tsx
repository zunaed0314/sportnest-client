"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { AdminStats } from "@/types/api";

type Props = { data: AdminStats["bySport"] };

const COLORS = [
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#06b6d4",
  "#eab308",
  "#f97316",
];

export function SportSplitChart({ data }: Props) {
  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold">Bookings by Sport Type</h3>
      <p className="mt-1 text-xs text-base-content/60">
        Demand distribution in window
      </p>
      <div className="mt-4 h-64">
        {data.length === 0 ? (
          <p className="pt-12 text-center text-sm text-base-content/60">
            No bookings in this window yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="sport"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {data.map((entry, idx) => (
                  <Cell key={entry.sport} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => {
                  const num = typeof value === "number" ? value : Number(value);
                  return [num, "bookings"];
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: 12 }}
                iconSize={10}
                layout="vertical"
                align="right"
                verticalAlign="middle"
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORIES, CATEGORY_META } from "../lib/categories";

export default function TimelineChart({ timeline }) {
  return (
    <div className="rounded-lg border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Volume over time
      </h3>
      <div style={{ width: "100%", height: 260 }} className="mt-2">
        <ResponsiveContainer>
          <BarChart data={timeline} margin={{ top: 4, right: 8, bottom: 4, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--gridline)" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={{ stroke: "var(--baseline)" }}
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "var(--gridline)" }}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                fontSize: 12,
                color: "var(--text-primary)",
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
            {CATEGORIES.map((key, i) => (
              <Bar
                key={key}
                dataKey={key}
                name={CATEGORY_META[key].label}
                stackId="a"
                fill={CATEGORY_META[key].color}
                stroke="var(--surface)"
                strokeWidth={2}
                radius={i === CATEGORIES.length - 1 ? [3, 3, 0, 0] : undefined}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

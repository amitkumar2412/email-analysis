"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORIES, CATEGORY_META } from "../lib/categories";

export default function CategoryBarChart({ byCategory }) {
  const data = CATEGORIES.map((key) => ({
    key,
    label: CATEGORY_META[key].label,
    count: byCategory?.[key] || 0,
    color: CATEGORY_META[key].color,
  }));

  return (
    <div className="rounded-lg border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Emails by category
      </h3>
      <div style={{ width: "100%", height: 240 }} className="mt-2">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="label"
              width={90}
              axisLine={{ stroke: "var(--baseline)" }}
              tickLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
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
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
              <LabelList dataKey="count" position="right" style={{ fill: "var(--text-secondary)", fontSize: 12 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

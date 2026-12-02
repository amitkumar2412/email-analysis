import { CATEGORY_META } from "../lib/categories";

export default function CategoryBadge({ category }) {
  if (!category) {
    return <span className="text-sm" style={{ color: "var(--text-muted)" }}>—</span>;
  }
  const meta = CATEGORY_META[category] || { label: category, color: "#8b8983" };
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: "var(--text-primary)" }}>
      <span
        className="inline-block h-2 w-2 rounded-full shrink-0"
        style={{ background: meta.color }}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}

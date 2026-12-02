const STYLES = {
  low: "border-[var(--border)] text-[var(--text-secondary)]",
  medium: "border-[var(--border)] text-[var(--text-secondary)]",
  high: "border-[#ec835a] text-[#ec835a]",
  urgent: "border-[#d03b3b] text-[#d03b3b]",
};

export default function PriorityBadge({ priority }) {
  if (!priority) return <span style={{ color: "var(--text-muted)" }}>—</span>;
  const cls = STYLES[priority] || STYLES.low;
  return (
    <span className={`inline-block rounded border px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${cls}`}>
      {priority}
    </span>
  );
}

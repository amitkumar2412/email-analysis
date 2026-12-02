export const CATEGORIES = ["positive", "moderate", "negative", "bogus", "avoiding", "other"];

// Plain hex (not CSS vars) so recharts can use them directly as SVG fills.
// These are the status-role steps from the palette, shared across light/dark.
export const CATEGORY_META = {
  positive: { label: "Positive", color: "#0ca30c" },
  moderate: { label: "Moderate", color: "#8b8983" },
  negative: { label: "Negative", color: "#ec835a" },
  bogus: { label: "Bogus", color: "#d03b3b" },
  avoiding: { label: "Avoiding", color: "#fab219" },
  other: { label: "Other", color: "#b3b2aa" },
};

export const PRIORITIES = ["low", "medium", "high", "urgent"];

export const PRIORITY_META = {
  low: { label: "Low" },
  medium: { label: "Medium" },
  high: { label: "High" },
  urgent: { label: "Urgent" },
};

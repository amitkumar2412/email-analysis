"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import CategoryBadge from "../../components/CategoryBadge";
import PriorityBadge from "../../components/PriorityBadge";
import { listEmails } from "../../lib/api";
import { CATEGORIES, PRIORITIES } from "../../lib/categories";

export default function EmailList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get("category") || "";
  const priority = searchParams.get("priority") || "";
  const userId = searchParams.get("user_id") || "";

  useEffect(() => {
    setLoading(true);
    listEmails({
      category: category || undefined,
      priority: priority || undefined,
      user_id: userId || undefined,
      limit: 100,
    })
      .then(setEmails)
      .finally(() => setLoading(false));
  }, [category, priority, userId]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`${pathname}?${next.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
          Emails
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {userId && (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2 py-1"
              style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
            >
              user: {userId}
              <button onClick={() => updateFilter("user_id", "")} aria-label="Clear user filter">
                ×
              </button>
            </span>
          )}
          <select
            value={category}
            onChange={(e) => updateFilter("category", e.target.value)}
            className="rounded-md border px-2 py-1"
            style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-primary)" }}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => updateFilter("priority", e.target.value)}
            className="rounded-md border px-2 py-1"
            style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-primary)" }}
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left" style={{ color: "var(--text-muted)" }}>
              <th className="px-4 py-2 font-medium">Received</th>
              <th className="px-4 py-2 font-medium">User</th>
              <th className="px-4 py-2 font-medium">Subject</th>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody>
            {emails.map((e) => (
              <tr key={e.id} className="border-t" style={{ borderColor: "var(--gridline)" }}>
                <td className="px-4 py-2 whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
                  {new Date(e.received_at).toLocaleString()}
                </td>
                <td className="px-4 py-2" style={{ color: "var(--text-secondary)" }}>
                  {e.user_id}
                </td>
                <td className="px-4 py-2">
                  <Link href={`/emails/${e.id}`} className="hover:underline" style={{ color: "var(--text-primary)" }}>
                    {e.subject || "(no subject)"}
                  </Link>
                </td>
                <td className="px-4 py-2">
                  <CategoryBadge category={e.category} />
                </td>
                <td className="px-4 py-2">
                  <PriorityBadge priority={e.priority} />
                </td>
              </tr>
            ))}
            {!loading && emails.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center" style={{ color: "var(--text-muted)" }}>
                  No emails match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

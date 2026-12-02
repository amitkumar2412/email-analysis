"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CategoryBadge from "../../../components/CategoryBadge";
import PriorityBadge from "../../../components/PriorityBadge";
import { getEmail } from "../../../lib/api";

export default function EmailDetail() {
  const { id } = useParams();
  const [email, setEmail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setEmail(null);
    getEmail(id)
      .then(setEmail)
      .catch((err) => setError(err.response?.data?.detail || err.message));
  }, [id]);

  if (error) return <p style={{ color: "#d03b3b" }}>{error}</p>;
  if (!email) return <p style={{ color: "var(--text-secondary)" }}>Loading…</p>;

  const a = email.analysis;

  return (
    <div className="max-w-3xl space-y-4">
      <Link href="/emails" className="text-sm hover:underline" style={{ color: "var(--text-secondary)" }}>
        ← Back to emails
      </Link>

      <div className="rounded-lg border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              {email.subject || "(no subject)"}
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              From {email.sender || "unknown"} · user {email.user_id} ·{" "}
              {new Date(email.received_at).toLocaleString()}
            </p>
          </div>
          {a && (
            <div className="flex items-center gap-2">
              <CategoryBadge category={a.category} />
              <PriorityBadge priority={a.priority} />
            </div>
          )}
        </div>

        <pre
          className="mt-4 whitespace-pre-wrap rounded-md border p-3 text-sm"
          style={{ borderColor: "var(--gridline)", color: "var(--text-primary)", fontFamily: "inherit" }}
        >
          {email.body}
        </pre>
      </div>

      {a ? (
        <div
          className="rounded-lg border p-4 space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Analysis
          </h2>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div>
              <div style={{ color: "var(--text-muted)" }}>Confidence</div>
              <div style={{ color: "var(--text-primary)" }}>{Math.round(a.confidence * 100)}%</div>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              Summary
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--text-primary)" }}>
              {a.summary}
            </p>
          </div>
          <div>
            <div className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              Suggested action
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--text-primary)" }}>
              {a.suggested_action}
            </p>
          </div>
          <div>
            <div className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              Reasoning
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              {a.reasoning}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Not analyzed yet. Run analysis from the dashboard.
        </p>
      )}
    </div>
  );
}

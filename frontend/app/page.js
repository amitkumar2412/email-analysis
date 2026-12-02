"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CategoryBarChart from "../components/CategoryBarChart";
import StatTile from "../components/StatTile";
import TimelineChart from "../components/TimelineChart";
import UserTable from "../components/UserTable";
import { getAnalysisStatus, getByUser, getOverview, getTimeline, runAnalysis } from "../lib/api";

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  const loadAll = useCallback(async () => {
    try {
      const [ov, tl, us] = await Promise.all([getOverview(), getTimeline(), getByUser()]);
      setOverview(ov);
      setTimeline(tl);
      setUsers(us);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load stats");
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    return () => clearInterval(pollRef.current);
  }, []);

  const startPolling = () => {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const s = await getAnalysisStatus();
      setStatus(s);
      if (!s.running) {
        clearInterval(pollRef.current);
        loadAll();
      }
    }, 2000);
  };

  const handleRunAnalysis = async () => {
    setError(null);
    try {
      const result = await runAnalysis();
      if (result.status === "started") {
        startPolling();
      } else if (result.status === "nothing_pending") {
        setError("No pending emails to analyze — upload some first.");
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Failed to start analysis");
    }
  };

  if (!overview) {
    return <p style={{ color: "var(--text-secondary)" }}>Loading…</p>;
  }

  const pending = overview.pending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
          Overview
        </h1>
        <div className="flex items-center gap-3">
          {status?.running && (
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Analyzing {status.processed}/{status.total}…
            </span>
          )}
          <button
            onClick={handleRunAnalysis}
            disabled={status?.running || pending === 0}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
            style={{ background: "#2a78d6" }}
          >
            {pending > 0 ? `Analyze ${pending} pending` : "Nothing pending"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border px-3 py-2 text-sm" style={{ borderColor: "#d03b3b", color: "#d03b3b" }}>
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Total emails" value={overview.total_emails} />
        <StatTile label="Analyzed" value={overview.analyzed} />
        <StatTile label="Pending" value={overview.pending} />
        <StatTile label="Avg sentiment" value={overview.avg_sentiment.toFixed(2)} sub="-1 to 1" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CategoryBarChart byCategory={overview.by_category} />
        <TimelineChart timeline={timeline} />
      </div>

      <UserTable users={users} />
    </div>
  );
}

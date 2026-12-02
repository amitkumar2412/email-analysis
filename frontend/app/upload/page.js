"use client";

import Link from "next/link";
import { useState } from "react";
import { uploadCsv, uploadEml } from "../../lib/api";

export default function Upload() {
  const [csvFile, setCsvFile] = useState(null);
  const [emlFiles, setEmlFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleCsvSubmit = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    setBusy(true);
    setError(null);
    try {
      const res = await uploadCsv(csvFile);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleEmlSubmit = async (e) => {
    e.preventDefault();
    if (emlFiles.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const res = await uploadEml(Array.from(emlFiles));
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
        Upload emails
      </h1>

      <section
        className="rounded-lg border p-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          CSV import
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Required columns: <code>user_id</code>, <code>body</code>. Optional:{" "}
          <code>sender</code>, <code>subject</code>, <code>received_at</code>,{" "}
          <code>message_id</code>.
        </p>
        <form onSubmit={handleCsvSubmit} className="mt-3 flex items-center gap-3">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
            className="text-sm"
            style={{ color: "var(--text-secondary)" }}
          />
          <button
            type="submit"
            disabled={!csvFile || busy}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
            style={{ background: "#2a78d6" }}
          >
            Upload CSV
          </button>
        </form>
      </section>

      <section
        className="rounded-lg border p-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          .eml import
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Upload one or more raw email (.eml) files exported from a mail client.
        </p>
        <form onSubmit={handleEmlSubmit} className="mt-3 flex items-center gap-3">
          <input
            type="file"
            accept=".eml"
            multiple
            onChange={(e) => setEmlFiles(e.target.files || [])}
            className="text-sm"
            style={{ color: "var(--text-secondary)" }}
          />
          <button
            type="submit"
            disabled={emlFiles.length === 0 || busy}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
            style={{ background: "#2a78d6" }}
          >
            Upload .eml
          </button>
        </form>
      </section>

      {error && (
        <div className="rounded-md border px-3 py-2 text-sm" style={{ borderColor: "#d03b3b", color: "#d03b3b" }}>
          {error}
        </div>
      )}

      {result && (
        <div
          className="rounded-lg border p-4 text-sm"
          style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
        >
          <p>
            Inserted <strong>{result.inserted}</strong>, skipped <strong>{result.skipped}</strong>.
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-2 list-disc pl-5" style={{ color: "var(--text-secondary)" }}>
              {result.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
          <p className="mt-3">
            <Link href="/" className="underline" style={{ color: "#2a78d6" }}>
              Go to dashboard to run analysis →
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}

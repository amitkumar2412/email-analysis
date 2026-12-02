"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const linkClass = (isActive) =>
  `px-3 py-1.5 rounded-md text-sm font-medium ${
    isActive
      ? "bg-[var(--text-primary)] text-[var(--page)]"
      : "text-[var(--text-secondary)] hover:bg-[var(--gridline)]"
  }`;

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="border-b" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
      <div className="mx-auto flex max-w-6xl items-center gap-1 px-6 py-3">
        <span className="mr-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Email Analyzer
        </span>
        <Link href="/" className={linkClass(pathname === "/")}>
          Dashboard
        </Link>
        <Link href="/emails" className={linkClass(pathname.startsWith("/emails"))}>
          Emails
        </Link>
        <Link href="/upload" className={linkClass(pathname.startsWith("/upload"))}>
          Upload
        </Link>
      </div>
    </header>
  );
}

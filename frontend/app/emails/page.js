import { Suspense } from "react";
import EmailListContent from "./EmailListContent";

export default function EmailListPage() {
  return (
    <Suspense fallback={<p style={{ color: "var(--text-secondary)" }}>Loading…</p>}>
      <EmailListContent />
    </Suspense>
  );
}

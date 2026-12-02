import Link from "next/link";
import CategoryBadge from "./CategoryBadge";

export default function UserTable({ users }) {
  return (
    <div className="rounded-lg border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <h3 className="p-4 pb-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        By user
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left" style={{ color: "var(--text-muted)" }}>
              <th className="px-4 py-2 font-medium">User</th>
              <th className="px-4 py-2 font-medium">Emails</th>
              <th className="px-4 py-2 font-medium">Dominant category</th>
              <th className="px-4 py-2 font-medium">Avg sentiment</th>
              <th className="px-4 py-2 font-medium">Last email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.user_id} className="border-t" style={{ borderColor: "var(--gridline)" }}>
                <td className="px-4 py-2">
                  <Link
                    href={`/emails?user_id=${encodeURIComponent(u.user_id)}`}
                    className="font-medium hover:underline"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {u.user_id}
                  </Link>
                </td>
                <td className="px-4 py-2" style={{ color: "var(--text-secondary)" }}>
                  {u.total_emails}
                </td>
                <td className="px-4 py-2">
                  <CategoryBadge category={u.dominant_category} />
                </td>
                <td className="px-4 py-2" style={{ color: "var(--text-secondary)" }}>
                  {u.avg_sentiment.toFixed(2)}
                </td>
                <td className="px-4 py-2" style={{ color: "var(--text-secondary)" }}>
                  {new Date(u.last_email_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center" style={{ color: "var(--text-muted)" }}>
                  No analyzed emails yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

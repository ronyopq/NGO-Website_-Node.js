import Link from "next/link";
import { requireUser } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

/** WordPress' "Sorry, you are not allowed to access this page." screen. */
export default async function NoAccessPage() {
  const user = await requireUser();
  return (
    <div style={{ maxWidth: 640 }}>
      <div className="notice notice-error" style={{ marginTop: 20 }}>
        <p>
          <strong>Sorry, you are not allowed to access this page.</strong>
        </p>
        <p>
          You are logged in as <strong>{user.username}</strong> with the role <strong>{user.roleName}</strong>. A Super Administrator
          can grant additional capabilities under Users → Roles &amp; Permissions. The check is enforced on the server, so direct
          URLs and API calls are blocked as well.
        </p>
        <p>
          <Link href="/admin" className="button button-primary">
            Back to the Dashboard
          </Link>{" "}
          <Link href="/admin/profile" className="button">
            My Profile
          </Link>
        </p>
      </div>
    </div>
  );
}

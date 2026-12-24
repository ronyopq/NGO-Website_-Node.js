import Link from "next/link";
import { requireUser } from "@/lib/admin/auth";
import { Alert } from "@/components/admin/kit";

export const dynamic = "force-dynamic";

export default async function NoAccessPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-2xl py-10">
      <Alert tone="warn" title="You do not have permission to open this module">
        You are signed in as <strong>{user.username}</strong> with the role <strong>{user.roleName}</strong>. A Super Administrator
        can grant additional permissions under Users &amp; Permissions → Roles. This check is enforced on the server, so direct URLs
        and API calls are blocked as well.
      </Alert>
      <div className="mt-5 flex gap-3">
        <Link href="/admin" className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white">Back to dashboard</Link>
        <Link href="/admin/profile" className="rounded-lg border border-brand-200 px-4 py-2.5 text-sm font-semibold text-brand-700">My permissions</Link>
      </div>
    </div>
  );
}

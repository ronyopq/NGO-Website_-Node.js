import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { deleteNotificationAction, markAllNotificationsAction, markNotificationAction } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Badge, Card, PageHeader, Pagination, Stat, Table, Td, btnPrimary, dt, readAdminPage } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notifications" };

const PER_PAGE = 25;

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const viewer = await requirePerm("dashboard", "view");
  const { page: pageParam } = await searchParams;
  const page = readAdminPage(pageParam);
  const allRows = await db
    .select()
    .from(notifications)
    .where(sql`(${notifications.userId} = ${viewer.id} or ${notifications.userId} is null) and (${notifications.roleSlug} is null or ${notifications.roleSlug} = ${viewer.roleSlug})`)
    .orderBy(desc(notifications.createdAt))
    .limit(500);
  const pages = Math.max(1, Math.ceil(allRows.length / PER_PAGE));
  const currentPage = Math.min(page, pages);
  const rows = allRows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const unread = allRows.filter((row) => !row.read).length;

  return (
    <>
      <PageHeader
        title="Notification Centre"
        description="Role and user targeted alerts. Delivery is in-dashboard; email alerts are sent when SMTP is configured under Integrations."
        crumbs={["Settings", "Notification Centre"]}
        actions={
          <form action={markAllNotificationsAction}>
            <button type="submit" className={btnPrimary}>Mark all as read</button>
          </form>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total notifications" value={allRows.length} />
        <Stat label="Unread" value={unread} tone={unread > 0 ? "warn" : "good"} />
        <Stat label="Alert types" value={new Set(allRows.map((r) => r.type)).size} />
      </div>

      <div className="mt-5">
        <Card title="Inbox" description="Newest first. Notifications are filtered by your account and role server-side.">
          <Table head={["When", "Type", "Title", "Body", "State", ""]} empty={rows.length === 0}>
            {rows.map((row) => (
              <tr key={row.id} className={row.read ? "opacity-70" : ""}>
                <Td>{dt(row.createdAt)}</Td>
                <Td><Badge tone={row.type === "security" ? "bad" : row.type === "backup" ? "info" : "neutral"}>{row.type}</Badge></Td>
                <Td>
                  {row.href ? <Link href={row.href} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">{row.title}</Link> : <span className="font-semibold">{row.title}</span>}
                  {row.roleSlug ? <span className="block text-xs text-brand-400">role: {row.roleSlug}</span> : null}
                </Td>
                <Td className="max-w-[280px]"><span className="line-clamp-2 text-xs">{row.body ?? "—"}</span></Td>
                <Td><Badge tone={row.read ? "neutral" : "good"}>{row.read ? "read" : "unread"}</Badge></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <form action={markNotificationAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <ConfirmButton message="Mark as read?">Read</ConfirmButton>
                    </form>
                    <form action={deleteNotificationAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <ConfirmButton danger message="Delete this notification?">Delete</ConfirmButton>
                    </form>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={currentPage} pages={pages} basePath="/admin/notifications" total={allRows.length} perPage={PER_PAGE} noun="notification" nounPlural="notifications" />
        </Card>
      </div>
    </>
  );
}

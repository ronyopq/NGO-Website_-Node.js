import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import fs from "node:fs";
import { db } from "@/db";
import { backups } from "@/db/schema";
import { currentUser } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { resolveBackupFile } from "@/lib/admin/backup";
import { audit } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  if (!can(user.permissions, "backups", "export")) {
    await audit({ user, action: "backup.download_denied", module: "backups", result: "denied", recordId: (await params).id });
    return NextResponse.json({ error: "Permission denied" }, { status: 403 });
  }
  const id = Number((await params).id);
  const rows = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
  const record = rows[0];
  if (!record) return NextResponse.json({ error: "Backup not found" }, { status: 404 });
  const file = resolveBackupFile(record.fileName);
  if (!file) return NextResponse.json({ error: "Archive missing on disk" }, { status: 404 });
  await audit({ user, action: "backup.downloaded", module: "backups", recordId: id });
  return new NextResponse(fs.readFileSync(file) as unknown as BodyInit, {
    headers: {
      "Content-Type": record.type === "content" || record.type === "configuration" || record.type === "media" ? "application/json" : "application/sql",
      "Content-Disposition": `attachment; filename="${record.fileName}"`,
      "X-Backup-Checksum": record.checksum ?? "",
    },
  });
}

import { PageHeader, Stat } from "@/components/admin/kit";
import { MediaLibrary, type MediaCard } from "@/components/admin/media/media-library";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listMedia, mediaStats } from "@/lib/admin/media";
import { humanSize, storageStatus } from "@/lib/admin/storage";

export const metadata = { title: "Media Library" };
export const dynamic = "force-dynamic";

/** WordPress "Media → Library": upload, edit, replace, copy and delete files. */
export default async function MediaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePerm("media", "view");
  const params = await searchParams;
  const str = (key: string) => (Array.isArray(params[key]) ? String((params[key] as string[])[0]) : String(params[key] ?? ""));

  const search = str("s");
  const kind = (["all", "image", "document"].includes(str("kind")) ? str("kind") : "all") as "all" | "image" | "document";
  const folder = str("folder") || "all";
  const view = str("view") === "list" ? "list" : "grid";
  const page = Math.max(1, Number(str("page") || 1) || 1);

  const [result, stats] = await Promise.all([
    listMedia({ search, kind, folder, page, perPage: 40 }),
    mediaStats(),
  ]);

  const items: MediaCard[] = result.rows.map((row) => ({
    id: row.id,
    url: row.url,
    filename: row.filename,
    mimeType: row.mimeType,
    size: row.size,
    width: row.width,
    height: row.height,
    alt: row.alt ?? "",
    title: row.title ?? "",
    caption: row.caption ?? "",
    folder: row.folder,
    provider: row.provider,
    uploadedByName: row.uploadedByName ?? "",
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
  }));

  const storage = storageStatus();

  return (
    <>
      <PageHeader
        title="Media Library"
        crumbs={["Media", "Library"]}
        description="Every image and document used on the website. Drag files anywhere on this screen to upload them."
      />

      <div className="wp-stat-grid">
        <Stat label="Total files" value={stats.total} hint={`${stats.images} images · ${stats.documents} documents`} />
        <Stat label="Storage used" value={humanSize(stats.bytes)} hint={storage.label} />
        <Stat label="Folders" value={stats.folders.length} hint={stats.folders.slice(0, 3).join(", ") || "uploads"} />
        <Stat label="Showing" value={`${items.length} of ${result.total}`} hint={search ? `matching “${search}”` : "on this page"} />
      </div>

      <MediaLibrary
        items={items}
        total={result.total}
        page={result.page}
        pages={result.pages}
        stats={stats}
        storage={storage}
        canCreate={can(user.permissions, "media", "create")}
        canEdit={can(user.permissions, "media", "edit")}
        canDelete={can(user.permissions, "media", "delete")}
        query={{ search, kind, folder, view }}
      />
    </>
  );
}

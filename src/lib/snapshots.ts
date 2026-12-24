import fs from "node:fs";
import path from "node:path";
import manifest from "@/content/snapshots/manifest.json";

export type Snapshot = { path: string; file: string; title: string };

export const snapshots = manifest as Snapshot[];

/**
 * Static page bodies (banner + sections) stored as HTML that uses the same
 * utility classes as the rest of the site. Read at build time only.
 */
export function getSnapshot(routePath: string): { title: string; html: string } | null {
  const entry = snapshots.find((s) => s.path === routePath);
  if (!entry) return null;
  const file = path.join(process.cwd(), "src", "content", "snapshots", entry.file);
  try {
    return { title: entry.title, html: fs.readFileSync(file, "utf8") };
  } catch {
    return null;
  }
}

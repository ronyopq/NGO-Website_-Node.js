import type { MetadataRoute } from "next";
import { thematic } from "@/content/ref";
import { snapshots } from "@/lib/snapshots";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = [
    "",
    ...snapshots.map((s) => `/${s.path}`),
    "/about-us/our-leadership",
    "/blogs-and-articles",
    "/faq",
    "/donation",
    ...thematic.areas.map((a) => `/thematic-areas/${a.slug}`),
  ];
  return Array.from(new Set(paths)).map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
}

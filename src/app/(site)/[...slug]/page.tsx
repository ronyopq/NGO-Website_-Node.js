import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SnapshotEnhancer } from "@/components/snapshot-enhancer";
import { CtaBand } from "@/components/site-blocks";
import { home } from "@/content/ref";
import { getSnapshot, snapshots } from "@/lib/snapshots";

export const dynamicParams = false;

const OWN_ROUTE = new Set(["contact-us"]);

export function generateStaticParams() {
  return snapshots
    .filter((s) => !OWN_ROUTE.has(s.path))
    .map((s) => ({ slug: s.path.split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = getSnapshot(slug.join("/"));
  return { title: snapshot?.title ?? "Page not found" };
}

export default async function StaticPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const snapshot = getSnapshot(slug.join("/"));
  if (!snapshot) notFound();

  const hasCta = /Let(&#x27;|')s Get Started|Join the SAF Team/.test(snapshot.html);

  return (
    <>
      <div data-snapshot dangerouslySetInnerHTML={{ __html: snapshot.html }} />
      <SnapshotEnhancer videos={home.videos} />
      {hasCta ? null : <CtaBand />}
    </>
  );
}

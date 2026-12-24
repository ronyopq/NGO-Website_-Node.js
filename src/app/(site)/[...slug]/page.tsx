import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SnapshotEnhancer } from "@/components/snapshot-enhancer";
import { CtaBand } from "@/components/site-blocks";
import { home } from "@/content/ref";
import { getSnapshot, snapshots } from "@/lib/snapshots";
import { getPageBody, getPageOverride } from "@/lib/admin/pages";

export const dynamicParams = false;

const OWN_ROUTE = new Set(["contact-us", "donors-and-partners"]);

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
  const path = `/${slug.join("/")}`;
  const snapshot = getSnapshot(slug.join("/"));
  const override = await getPageOverride(path);
  return { title: override.title || snapshot?.title || "Page not found" };
}

/** Replaces the banner title, image and intro line inside the shipped page HTML. */
function applyBannerOverrides(html: string, override: { title?: string; image?: string; intro?: string }): string {
  let out = html;
  if (override.title) {
    const escaped = override.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    out = out.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/i, `<h1$1>${escaped}</h1>`);
  }
  if (override.image) {
    out = out.replace(
      /(<img[^>]*alt="Primary banner"[^>]*src=")[^"]*(")/i,
      `$1${override.image}$2`,
    );
  }
  if (override.intro) {
    const escaped = override.intro.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    out = out.replace(/<\/h1>/i, `</h1><p class="mt-2 text-center text-sm leading-[22px] text-white/85 md:text-base">${escaped}</p>`);
  }
  return out;
}

export default async function StaticPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  const snapshot = getSnapshot(slug.join("/"));
  if (!snapshot) notFound();

  // Whatever an administrator saved in admin → Pages wins over the copy that
  // ships with the site; untouched pages render exactly as they always have.
  const [{ html, edited }, override] = await Promise.all([getPageBody(path), getPageOverride(path)]);
  // The banner lives inside the shipped HTML, so a saved title, image or intro
  // line is patched into it. Untouched pages are returned byte for byte.
  const rendered = applyBannerOverrides(html, override);

  const hasCta = /Let(&#x27;|')s Get Started|Join the SAF Team/.test(rendered);
  const showCta = override.ctaEnabled === false ? false : !hasCta;

  return (
    <>
      <div data-snapshot data-page-edited={edited ? "true" : undefined} dangerouslySetInnerHTML={{ __html: rendered }} />
      <SnapshotEnhancer videos={home.videos} />
      {showCta ? <CtaBand /> : null}
    </>
  );
}

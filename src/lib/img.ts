const OPTIMISED_HOSTS = ["dashboard.susagfoundation.org", "images.pexels.com"];

/** Media library base (headless WordPress uploads of the reference site). */
export const MEDIA = "https://dashboard.susagfoundation.org/wp-content/uploads";

type Width = 256 | 384 | 640 | 828 | 1080 | 1200 | 1920;

/**
 * Returns a resized/optimised URL (through the Next.js image optimiser) for
 * photos on allowed hosts. SVGs and unknown hosts are returned untouched.
 */
export function opt(src: string, width: Width = 1080): string {
  if (!src) return src;
  if (!/^https?:\/\//i.test(src)) return src;
  if (/\.svg(\?|$)/i.test(src)) return src;
  try {
    const host = new URL(src).hostname;
    if (!OPTIMISED_HOSTS.includes(host)) return src;
  } catch {
    return src;
  }
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}

export function formatDate(value: Date | string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

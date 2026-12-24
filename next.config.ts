import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "dashboard.susagfoundation.org" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async redirects() {
    const to = (source: string, destination: string) => ({
      source,
      destination,
      permanent: false,
    });
    return [
      // Addresses used by the first version of this site, kept alive so old
      // links and bookmarks still land somewhere sensible.
      to("/about", "/about-us/who-we-are"),
      to("/our-work/:slug", "/thematic-areas"),
      to("/where-we-work", "/global-presence"),
      to("/stories", "/blogs-and-articles"),
      to("/stories/:slug", "/blogs-and-articles/:slug"),
      to("/donate", "/donation"),
      to("/contact", "/contact-us"),
    ];
  },
};

export default nextConfig;

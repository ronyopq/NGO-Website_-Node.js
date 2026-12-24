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
      // Old routes from the first version of this site
      to("/about", "/about-us/who-we-are"),
      to("/our-work/:slug", "/thematic-areas"),
      to("/where-we-work", "/global-presence"),
      to("/stories", "/blogs-and-articles"),
      to("/stories/:slug", "/blogs-and-articles/:slug"),
      to("/donate", "/donation"),
      to("/contact", "/contact-us"),
      // Reference-site sections that are served by the closest page for now
      to("/projects-and-programs", "/thematic-areas"),
      to("/impact-stories", "/blogs-and-articles"),
      to("/reports-and-publications", "/our-impact"),
      to("/photo-gallery", "/our-impact"),
      to("/video-gallery", "/our-impact"),
      to("/eoi-and-tender", "/get-involved"),
      to("/bangladesh", "/global-presence"),
      to("/kenya", "/global-presence"),
      to("/:country(switzerland|bangladesh|kenya)/contact-us", "/contact-us"),
      to("/:country(bangladesh|kenya)/our-leadership", "/about-us/our-leadership"),
      to("/:country(bangladesh|kenya)/projects-and-programs", "/thematic-areas"),
    ];
  },
};

export default nextConfig;

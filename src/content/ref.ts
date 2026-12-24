import raw from "./ref.json";
import { MEDIA } from "@/lib/img";

export type NavChild = { title: string; href: string; children: { title: string; href: string }[] };
export type NavGroup = { title: string; href: string; banner: string; children: NavChild[] };
export type WorkCard = { title: string; image: string; text: string; href: string };
export type CounterItem = { number: number; suffix: string; details: string };
export type VideoItem = { youtube: string; thumb: string; title: string };
export type SdgItem = {
  number: string;
  title: string;
  text: string;
  icon: string;
  image: string;
  color: string;
};
export type Block =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] };
export type ThematicArea = { slug: string; title: string; image: string; blocks: Block[] };
export type Member = { name: string; slug: string; image: string; bio: string };

type Ref = {
  nav: NavGroup[];
  home: {
    ourWork: WorkCard[];
    counters: CounterItem[];
    videos: VideoItem[];
    sdgs: SdgItem[];
    partners: string[];
  };
  faqs: { q: string; a: string }[];
  thematic: { slides: string[]; areas: ThematicArea[] };
  members: Member[];
};

const ref = raw as unknown as Ref;

export const nav = ref.nav;
export const home = ref.home;
export const faqs = ref.faqs;
export const thematic = ref.thematic;
export const members = ref.members;

export const site = {
  name: "Sustainable Agriculture Foundation",
  url: "https://www.susagfoundation.org",
  logo: `${MEDIA}/2025/02/saf-logo.svg`,
  logoFooter: `${MEDIA}/2025/02/saf-logo-footer.svg`,
  heroVideo: `${MEDIA}/2025/02/hero-banner.mp4`,
  defaultBanner: `${MEDIA}/2025/02/who-we-are-scaled.jpg`,
  social: [
    {
      label: "Facebook",
      href: "https://www.facebook.com/p/Sustainable-Agriculture-Foundation-61568073779734",
    },
    {
      label: "LinkedIn",
      href: "https://in.linkedin.com/company/sustainable-agriculture-foundation-saf",
    },
    { label: "X", href: "https://x.com/Susagfoundation?" },
    { label: "YouTube", href: "https://www.youtube.com/@Susagfoundation" },
  ],
  countries: [
    { name: "Switzerland (HQ)", flag: `${MEDIA}/2025/02/switzerland.svg` },
    { name: "Bangladesh", flag: `${MEDIA}/2025/02/bangladesh.svg` },
    { name: "India", flag: `${MEDIA}/2025/02/india.svg` },
    { name: "Kenya", flag: `${MEDIA}/2025/02/kenya.svg` },
    { name: "Indonesia", flag: `${MEDIA}/2026/01/indonesian-flag-icon.jpg` },
  ],
};

/** Normalises menu links coming from the CMS ("our-impact" -> "/our-impact"). */
export function href(link: string): string {
  if (!link) return "#";
  if (/^(https?:|mailto:|tel:|#)/.test(link)) return link;
  return link.startsWith("/") ? link : `/${link}`;
}

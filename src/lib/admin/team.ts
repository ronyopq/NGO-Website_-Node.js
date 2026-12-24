import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, type ContentItem } from "@/db/schema";
import { members as refMembers } from "@/content/ref";
import { ensureSiteMaterialised, isMaterialised } from "@/lib/admin/materialise";
import { COUNTRY_LEADERSHIP, type CountrySlug } from "@/content/extra";

/**
 * The people shown on About us → Our Leadership.
 *
 * Stored in `content_items` with type = "team". Until an administrator adds or
 * imports anybody, the site renders the leadership that ships in ref.json, so
 * nothing changes on the public website by itself.
 */

export type TeamMember = {
  id: number;
  name: string;
  slug: string;
  role: string;
  bio: string;
  image: string;
  country: string;
  /** Leadership Team / Executive Board / Advisory Board … used by the country pages. */
  group: string;
  email: string;
  linkedin: string;
  /** Leader / board members are featured above the grid. */
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
};

type TeamData = {
  role?: string;
  group?: string;
  email?: string;
  linkedin?: string;
  featured?: boolean;
  enabled?: boolean;
  image?: string;
};

function toMember(row: ContentItem): TeamMember {
  const data = (row.data ?? {}) as TeamData;
  return {
    id: row.id,
    name: row.title,
    slug: row.slug ?? "",
    role: data.role ?? row.summary ?? "",
    bio: row.body ?? "",
    image: row.imageUrl ?? data.image ?? "",
    country: row.region ?? "",
    group: data.group ?? "",
    email: data.email ?? "",
    linkedin: data.linkedin ?? "",
    featured: Boolean(data.featured),
    enabled: data.enabled !== false && row.status !== "draft",
    sortOrder: row.sortOrder ?? 0,
  };
}

/** What the public leadership page renders. Cached per request. */
export const getTeam = cache(async (): Promise<TeamMember[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = await db
      .select()
      .from(contentItems)
      .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)))
      .orderBy(asc(contentItems.sortOrder), asc(contentItems.title));
    // Once the database owns the content, an empty list really means "nobody":
    // the website and the admin always agree.
    if (rows.length > 0 || (await isMaterialised())) return rows.map(toMember).filter((m) => m.enabled);
  } catch (error) {
    console.error("getTeam failed", error);
  }
  return referenceTeam();
});

/**
 * Roles for the leadership that ships with the site. ref.json only stores a
 * name, a photo and a biography, so the designation and the office of each
 * person were read out of their own biography and kept here.
 */
export const REFERENCE_ROLES: Record<string, { role: string; country: string; featured?: boolean }> = {
  "simon-winter": { role: "Executive Director – Sustainable Agriculture Foundation", country: "Switzerland", featured: true },
  "md-farhad-zamil": { role: "Executive Director – SAF Bangladesh", country: "Bangladesh", featured: true },
  "lucy-kioko-2": { role: "Former Executive Director – SAF Africa", country: "Kenya", featured: true },
  "yuan-zhou": { role: "Head of Policy Research & Advocacy", country: "Switzerland" },
  "robert-berlin-3": { role: "Former Head of Agri-services & Country Programmes", country: "Switzerland" },
  "olga-speckhardt-2": { role: "Former Head of Global Insurance Solutions", country: "Switzerland" },
  "anne-mbaabu": { role: "Board Member – Agricultural Development", country: "Kenya" },
  "mandla-nkomo": { role: "Board Member – Agri-food Sector", country: "Zimbabwe" },
  "dr-m-a-sattar-mandal": { role: "Board Member – Agricultural Economist", country: "Bangladesh" },
  "dr-khaleda-islam": { role: "Board Member – Nutrition & Food Sciences", country: "Bangladesh" },
  "professor-abu-noman-faruq-ahmmed": { role: "Board Member – Plant Pathology", country: "Bangladesh" },
  "md-adam-ali": { role: "Board Member – Agrochemical Industry", country: "Bangladesh" },
  "asif-kibria": { role: "Board Member – Supply Chain Management", country: "Bangladesh" },
  "ashraful-alam-pradhan-3": { role: "Board Member – Smallholder Agriculture", country: "Bangladesh" },
  "md-abdur-rouf": { role: "Director of Programme Development", country: "Bangladesh" },
  "krishno-gopal-sen": { role: "Director of Finance & Administration", country: "Bangladesh" },
  "md-moshiur-rahman": { role: "Head of Finance – Chartered Accountant", country: "Bangladesh" },
  "md-aminul-moven": { role: "Agricultural Economist – Programme Development", country: "Bangladesh" },
  "mahbub-rahman": { role: "Agricultural Researcher – Programmes", country: "Bangladesh" },
  "stephen-okeyo": { role: "Manager – Monitoring, Evaluation, Learning & Communications", country: "Kenya" },
  "syeda-hafsa-khan-ema": { role: "Assistant Manager – M&E and Communications", country: "Bangladesh" },
  "sharmin-bulbul": { role: "Programme Manager – M&E and Communications", country: "Bangladesh" },
};

/** The leadership that ships with the site, converted to the same shape. */
export function referenceTeam(): TeamMember[] {
  const leaderOrder = Object.entries(REFERENCE_ROLES)
    .filter(([, meta]) => meta.featured)
    .map(([slug]) => slug);
  const ordered = [
    ...leaderOrder.map((slug) => refMembers.find((m) => m.slug === slug)).filter((m): m is (typeof refMembers)[number] => Boolean(m)),
    ...refMembers.filter((m) => !leaderOrder.includes(m.slug)),
  ];

  return ordered
    .filter((member) => member.image)
    .map((member, index) => {
      const meta = REFERENCE_ROLES[member.slug] ?? { role: "", country: "" };
      return {
        id: -(index + 1),
        name: member.name,
        slug: member.slug,
        role: meta.role,
        bio: (member.bio ?? "").replace(/\s*\[…\]\s*$/, "…").replace(/\u200b/g, ""),
        image: member.image ?? "",
        country: meta.country,
        group: "",
        email: "",
        linkedin: "",
        featured: Boolean(meta.featured),
        enabled: true,
        sortOrder: index,
      };
    });
}

export async function listTeamForAdmin(): Promise<TeamMember[]> {
  await ensureSiteMaterialised();
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.title));
  return rows.map(toMember);
}

export async function getTeamMember(id: number): Promise<TeamMember | null> {
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const row = rows[0];
  if (!row || row.type !== "team") return null;
  return toMember(row);
}

/**
 * Everybody named on the country leadership pages, keyed by name, so the import
 * can also fill in their office, their role and the board they sit on.
 */
function directoryFromCountryPages(): Map<string, { role: string; country: string; group: string; image: string }> {
  const directory = new Map<string, { role: string; country: string; group: string; image: string }>();
  const countries: CountrySlug[] = ["switzerland", "bangladesh", "kenya"];
  for (const slug of countries) {
    const countryName = slug.charAt(0).toUpperCase() + slug.slice(1);
    for (const group of COUNTRY_LEADERSHIP[slug].groups) {
      for (const person of group.people) {
        const key = person.name.trim().toLowerCase().replace(/\s+/g, " ");
        const existing = directory.get(key);
        if (!existing) {
          directory.set(key, { role: person.role, country: countryName, group: group.heading, image: person.image });
        }
      }
    }
  }
  return directory;
}

/** Copies the leadership that ships with the site into the database, so it can be edited. */
export async function seedTeamFromReference(username: string): Promise<number> {
  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)));
  if ((existing[0]?.count ?? 0) > 0) return 0;

  const directory = directoryFromCountryPages();
  const seen = new Set<string>();
  let created = 0;
  let order = 0;

  // Featured leaders go in first, in the order they are declared in
  // REFERENCE_ROLES — so Simon Winter leads the page, as on the reference site.
  const leaderOrder = Object.entries(REFERENCE_ROLES)
    .filter(([, meta]) => meta.featured)
    .map(([slug]) => slug);
  const ordered = [
    ...leaderOrder.map((slug) => refMembers.find((m) => m.slug === slug)).filter((m): m is (typeof refMembers)[number] => Boolean(m)),
    ...refMembers.filter((m) => !leaderOrder.includes(m.slug)),
  ];

  for (const member of ordered) {
    if (!member.image || !member.name) continue;
    const key = member.name.trim().toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    seen.add(key);

    const meta = REFERENCE_ROLES[member.slug] ?? { role: "", country: "" };
    const fromPage = directory.get(key);
    const role = fromPage?.role || meta.role;
    const country = fromPage?.country || meta.country;
    const group = fromPage?.group ?? "";

    await db.insert(contentItems).values({
      type: "team",
      title: member.name.slice(0, 220),
      slug: member.slug.slice(0, 220),
      summary: role,
      body: (member.bio ?? "").replace(/\s*\[…\]\s*$/, "…").replace(/\u200b/g, ""),
      imageUrl: member.image ?? fromPage?.image ?? "",
      region: country,
      status: "published",
      sortOrder: order,
      data: { role, group, featured: Boolean(meta.featured), enabled: true },
      updatedBy: username,
      publishedAt: new Date(),
    });
    order += 1;
    created += 1;
  }

  // People who only appear on a country page (their photograph is not in ref.json).
  for (const [key, person] of directory) {
    if (seen.has(key)) continue;
    seen.add(key);
    const name = key.replace(/\b\w/g, (c) => c.toUpperCase());
    await db.insert(contentItems).values({
      type: "team",
      title: name.slice(0, 220),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 220),
      summary: person.role,
      body: "",
      imageUrl: person.image,
      region: person.country,
      status: "published",
      sortOrder: order,
      data: { role: person.role, group: person.group, featured: false, enabled: true },
      updatedBy: username,
      publishedAt: new Date(),
    });
    order += 1;
    created += 1;
  }

  return created;
}

export async function nextTeamSortOrder(): Promise<number> {
  const rows = await db
    .select({ max: sql<number>`coalesce(max(${contentItems.sortOrder}), -1)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)));
  return Number(rows[0]?.max ?? -1) + 1;
}

/** Countries already used by the team, for the filter on the admin screen. */
export async function teamCountries(): Promise<string[]> {
  try {
    const rows = await db
      .selectDistinct({ region: contentItems.region })
      .from(contentItems)
      .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)));
    return rows.map((r) => r.region).filter((r): r is string => Boolean(r)).sort();
  } catch {
    return [];
  }
}

export const TEAM_TYPES = { type: "team" } as const;

/** Team members, newest first, for the dashboard "recently added" widget. */
export async function recentTeam(limit = 5): Promise<TeamMember[]> {
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)))
    .orderBy(desc(contentItems.createdAt))
    .limit(limit);
  return rows.map(toMember);
}

import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, menuItems, settings } from "@/db/schema";
import { referenceFaqs, referenceThematic } from "@/lib/admin/collections";
import { referenceTeam } from "@/lib/admin/team";
import { PHOTO_ALBUMS, PROJECTS, PUBLICATIONS, TENDERS, PARTNERS } from "@/content/extra";

/**
 * Makes the database the single source of truth for the whole public website.
 *
 * Before this existed, every list on the site had a "fallback": if the table
 * was empty the site rendered the copy that ships in the repository, while the
 * admin screen showed an empty list and asked you to press Import. That is why
 * the team was visible on the website but missing from the admin.
 *
 * Now the first time the site or the admin is opened, the shipped copy is
 * written into the database once and a marker is stored. From that moment on:
 *
 *   • the admin always lists exactly what the website shows,
 *   • every item is editable, hideable, reorderable and deletable,
 *   • deleting everything really does empty that section — nothing silently
 *     comes back, and "Restore the original" puts the shipped copy back.
 *
 * The seed is idempotent, runs once per database and is safe to call from any
 * request: concurrent callers share a single promise.
 */

const MARKER = "__site_content_materialised_v1__";

let running: Promise<void> | null = null;
let done = false;

/** True once the database owns the site content (i.e. after the first seed). */
export async function isMaterialised(): Promise<boolean> {
  if (done) return true;
  try {
    const rows = await db.select({ key: settings.key }).from(settings).where(eq(settings.key, MARKER)).limit(1);
    done = rows.length > 0;
    return done;
  } catch {
    return false;
  }
}

/** Writes the shipped copy into the database, once. Safe to call on any request. */
export async function ensureSiteMaterialised(): Promise<void> {
  if (done) return;
  if (running) return running;
  running = run()
    .then(() => {
      done = true;
    })
    .catch((error) => {
      console.error("site materialisation failed", error);
    })
    .finally(() => {
      running = null;
    });
  return running;
}

async function countRows(type: string): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, type), isNull(contentItems.deletedAt)));
  return Number(rows[0]?.count ?? 0);
}

async function run(): Promise<void> {
  const marker = await db.select({ key: settings.key }).from(settings).where(eq(settings.key, MARKER)).limit(1);
  if (marker.length > 0) return;

  /* ---------------------------------------------------------------- team */
  if ((await countRows("team")) === 0) {
    const people = referenceTeam();
    for (const person of people) {
      await db.insert(contentItems).values({
        type: "team",
        title: person.name.slice(0, 220),
        slug: person.slug.slice(0, 220),
        summary: person.role,
        body: person.bio,
        imageUrl: person.image,
        region: person.country,
        status: "published",
        sortOrder: person.sortOrder,
        data: { role: person.role, group: person.group, email: "", linkedin: "", featured: person.featured, enabled: true },
        publishedAt: new Date(),
      });
    }
  }

  /* ----------------------------------------------------------------- FAQ */
  if ((await countRows("faq")) === 0) {
    for (const faq of referenceFaqs()) {
      await db.insert(contentItems).values({
        type: "faq",
        title: faq.question.slice(0, 220),
        slug: `faq-${faq.sortOrder}`,
        summary: faq.answer.slice(0, 200),
        body: faq.answer,
        status: "published",
        data: { enabled: true },
        sortOrder: faq.sortOrder,
        publishedAt: new Date(),
      });
    }
  }

  /* ------------------------------------------------------ thematic areas */
  if ((await countRows("thematic")) === 0) {
    for (const area of referenceThematic()) {
      const body = area.blocks
        .map((block) => {
          if (block.type === "h3") return `### ${block.text ?? ""}`;
          if (block.type === "ul") return (block.items ?? []).map((item) => `- ${item}`).join("\n");
          return block.text ?? "";
        })
        .filter(Boolean)
        .join("\n\n");
      await db.insert(contentItems).values({
        type: "thematic",
        title: area.title.slice(0, 220),
        slug: area.slug.slice(0, 220),
        summary: area.summary,
        body,
        imageUrl: area.image,
        status: "published",
        data: { blocks: area.blocks, enabled: true },
        sortOrder: area.sortOrder,
        publishedAt: new Date(),
      });
    }
  }

  /* -------------------------------------------------------- publications */
  if ((await countRows("document")) === 0) {
    for (const [index, item] of PUBLICATIONS.entries()) {
      await db.insert(contentItems).values({
        type: "document",
        title: item.title.slice(0, 220),
        slug: slugify(item.title) || `publication-${index + 1}`,
        summary: "",
        body: "",
        imageUrl: item.image,
        category: item.category,
        region: "",
        status: "published",
        data: { enabled: true, url: item.fileUrl, date: item.date },
        sortOrder: index,
        publishedAt: new Date(),
      });
    }
  }

  /* ------------------------------------------------------------- tenders */
  if ((await countRows("tender")) === 0) {
    for (const [index, item] of TENDERS.entries()) {
      await db.insert(contentItems).values({
        type: "tender",
        title: item.title.slice(0, 220),
        slug: slugify(item.title) || `tender-${index + 1}`,
        summary: "",
        body: "",
        imageUrl: "",
        category: "Tender",
        region: "",
        status: "published",
        data: { enabled: true, url: item.fileUrl, issued: item.issued, date: item.issued, closing: item.closing },
        sortOrder: index,
        publishedAt: new Date(),
      });
    }
  }

  /* ------------------------------------------------------- photo albums */
  if ((await countRows("album")) === 0) {
    for (const [index, item] of PHOTO_ALBUMS.entries()) {
      await db.insert(contentItems).values({
        type: "album",
        title: item.title.slice(0, 220),
        slug: slugify(item.title) || `album-${index + 1}`,
        summary: "",
        body: "",
        imageUrl: item.cover,
        category: "Photo gallery",
        region: "",
        status: "published",
        data: { enabled: true, images: item.images, count: item.count },
        sortOrder: index,
        publishedAt: new Date(),
      });
    }
  }

  /* ------------------------------------------------------------ projects */
  if ((await countRows("project")) === 0) {
    for (const [index, item] of PROJECTS.entries()) {
      await db.insert(contentItems).values({
        type: "project",
        title: item.title.slice(0, 220),
        slug: slugify(item.title) || `project-${index + 1}`,
        summary: item.summary,
        body: "",
        imageUrl: item.image,
        category: item.theme,
        region: item.country,
        status: "published",
        data: { enabled: true, href: item.href, status: item.status },
        sortOrder: index,
        publishedAt: new Date(),
      });
    }
  }

  /* ------------------------------------------------------------ partners */
  if ((await countRows("partner")) === 0) {
    for (const [index, partner] of PARTNERS.entries()) {
      await db.insert(contentItems).values({
        type: "partner",
        title: partner.name.slice(0, 220),
        slug: slugify(partner.name) || `partner-${index + 1}`,
        summary: "",
        body: "",
        imageUrl: partner.logo,
        category: partner.category,
        region: "",
        status: "published",
        data: { enabled: true, url: partner.href },
        sortOrder: index,
        publishedAt: new Date(),
      });
    }
  }

  /* --------------------------------------------------------------- menu */
  const menuCount = await db.select({ count: sql<number>`count(*)::int` }).from(menuItems);
  if (Number(menuCount[0]?.count ?? 0) === 0) {
    const { seedMenusFromReference, seedFooterFromReference } = await import("@/lib/admin/menus");
    await seedMenusFromReference("primary");
    try {
      await seedFooterFromReference();
    } catch {
      /* the footer menu is optional */
    }
  }

  await db
    .insert(settings)
    .values({ key: MARKER, value: { at: new Date().toISOString() } as never, updatedBy: "system" })
    .onConflictDoNothing({ target: settings.key });
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 220);
}

/** Wipes one list and puts the shipped copy back — the "Restore original" button. */
export async function restoreOriginalList(type: string, username: string): Promise<number> {
  await db.delete(contentItems).where(eq(contentItems.type, type));
  // Clearing the marker lets the next seed run for this list.
  done = false;
  await db.delete(settings).where(eq(settings.key, MARKER));
  await run();
  return countRows(type);
}

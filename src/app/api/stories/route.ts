import { and, desc, eq  , sql } from "drizzle-orm";
import { db } from "@/db";
import { stories } from "@/db/schema";
import { asText, isAdmin, slugify } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(stories)
      .where(and(eq(stories.published, true), sql`${stories.deletedAt} is null`))
      .orderBy(desc(stories.publishedAt))
      .limit(50);
    return Response.json({ stories: rows });
  } catch (error) {
    console.error("GET /api/stories failed", error);
    return Response.json({ error: "Could not load stories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not authorised." }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const title = asText(payload.title, 220);
    const excerpt = asText(payload.excerpt, 600);
    const body = asText(payload.body, 20000);
    const category = asText(payload.category, 80) || "Blog";
    const country = asText(payload.country, 80) || "Global";
    const author = asText(payload.author, 120) || "SAF Communications";
    const imageUrl =
      asText(payload.imageUrl, 600) ||
      "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/who-we-are-scaled.jpg";
    const published = payload.published !== false;

    if (title.length < 5) {
      return Response.json({ error: "Title must be at least 5 characters." }, { status: 400 });
    }
    if (excerpt.length < 10) {
      return Response.json({ error: "Please write a short excerpt." }, { status: 400 });
    }
    if (body.length < 40) {
      return Response.json({ error: "The story body is too short." }, { status: 400 });
    }

    let slug = slugify(asText(payload.slug, 180) || title) || `story-${Date.now()}`;
    const existing = await db
      .select({ id: stories.id })
      .from(stories)
      .where(and(eq(stories.slug, slug)))
      .limit(1);
    if (existing.length > 0) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const [row] = await db
      .insert(stories)
      .values({ slug, title, excerpt, body, category, country, author, imageUrl, published })
      .returning();

    return Response.json({ ok: true, story: row }, { status: 201 });
  } catch (error) {
    console.error("POST /api/stories failed", error);
    return Response.json({ error: "Could not save the story." }, { status: 500 });
  }
}

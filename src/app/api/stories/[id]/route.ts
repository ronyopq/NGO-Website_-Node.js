import { eq } from "drizzle-orm";
import { db } from "@/db";
import { stories } from "@/db/schema";
import { isAdmin } from "@/lib/auth";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not authorised." }, { status: 401 });
  }

  const { id } = await params;
  const storyId = Number.parseInt(id, 10);
  if (!Number.isInteger(storyId)) {
    return Response.json({ error: "Invalid id." }, { status: 400 });
  }

  try {
    await db.delete(stories).where(eq(stories.id, storyId));
    return Response.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/stories/[id] failed", error);
    return Response.json({ error: "Could not delete the story." }, { status: 500 });
  }
}

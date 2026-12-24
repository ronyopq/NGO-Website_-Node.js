import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { isAdmin } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not authorised." }, { status: 401 });
  }

  const { id } = await params;
  const messageId = Number.parseInt(id, 10);
  if (!Number.isInteger(messageId)) {
    return Response.json({ error: "Invalid id." }, { status: 400 });
  }

  try {
    const payload = (await request.json()) as { handled?: boolean };
    const [row] = await db
      .update(messages)
      .set({ handled: payload.handled === true })
      .where(eq(messages.id, messageId))
      .returning({ id: messages.id, handled: messages.handled });
    return Response.json({ ok: true, message: row ?? null });
  } catch (error) {
    console.error("PATCH /api/messages/[id] failed", error);
    return Response.json({ error: "Could not update the message." }, { status: 500 });
  }
}

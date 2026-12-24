import { db } from "@/db";
import { messages } from "@/db/schema";
import { asText, isEmail } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const name = asText(payload.name, 160);
    const email = asText(payload.email, 180);
    const subject = asText(payload.subject, 200) || "General enquiry";
    const body = asText(payload.message, 4000);
    const organisation = asText(payload.organisation, 180) || null;

    if (name.length < 2) {
      return Response.json({ error: "Please tell us your name." }, { status: 400 });
    }
    if (!isEmail(email)) {
      return Response.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (body.length < 10) {
      return Response.json(
        { error: "Please add a little more detail so we can route your message." },
        { status: 400 },
      );
    }

    const [row] = await db
      .insert(messages)
      .values({ name, email: email.trim(), organisation, subject, message: body })
      .returning({ id: messages.id });

    return Response.json({ ok: true, id: row?.id ?? null }, { status: 201 });
  } catch (error) {
    console.error("POST /api/contact failed", error);
    return Response.json(
      { error: "We could not record your message right now. Please try again." },
      { status: 500 },
    );
  }
}

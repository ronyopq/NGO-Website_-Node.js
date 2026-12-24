import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { asText, isEmail } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const email = asText(payload.email, 180);
    const source = asText(payload.source, 80) || "website";

    if (!isEmail(email)) {
      return Response.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    await db
      .insert(subscribers)
      .values({ email: email.toLowerCase(), source })
      .onConflictDoNothing({ target: subscribers.email });

    return Response.json({ ok: true, message: "Thank you — you are on the list." }, { status: 201 });
  } catch (error) {
    console.error("POST /api/subscribe failed", error);
    return Response.json({ error: "Subscription failed. Please try again." }, { status: 500 });
  }
}

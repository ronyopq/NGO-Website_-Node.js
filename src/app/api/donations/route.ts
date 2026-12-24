import { db } from "@/db";
import { donations } from "@/db/schema";
import { asText, isEmail } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const donorName = asText(payload.donorName, 160);
    const email = asText(payload.email, 180);
    const amount = Number(payload.amount);
    const currency = asText(payload.currency, 8) || "CHF";
    const programme = asText(payload.programme, 160) || "Where it is needed most";
    const frequency = payload.frequency === "one-time" ? "one-time" : "monthly";
    const message = asText(payload.message, 1500) || null;

    if (donorName.length < 2) {
      return Response.json({ error: "Please tell us your name." }, { status: 400 });
    }
    if (!isEmail(email)) {
      return Response.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount < 5 || amount > 10_000_000) {
      return Response.json({ error: "Please enter an amount of CHF 5 or more." }, { status: 400 });
    }

    const [row] = await db
      .insert(donations)
      .values({
        donorName,
        email: email.trim(),
        amount: amount.toFixed(2),
        currency,
        programme,
        frequency,
        message,
      })
      .returning({ id: donations.id });

    return Response.json({ ok: true, donation: { id: row?.id ?? 0 } }, { status: 201 });
  } catch (error) {
    console.error("POST /api/donations failed", error);
    return Response.json(
      { error: "We could not record your pledge right now. Please try again." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";

type Payload = {
  name?: unknown;
  clinic?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  locations?: unknown;
  message?: unknown;
  company?: unknown;
};

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  // Honeypot: silently accept bot submissions.
  if (str(body.company).length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = str(body.name);
  const clinic = str(body.clinic);
  const email = str(body.email);
  const whatsapp = str(body.whatsapp);
  const locations = str(body.locations);
  const message = str(body.message);

  if (!name || !clinic || !email) {
    return NextResponse.json(
      { ok: false, error: "Name, clinic, and work email are required." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid work email." },
      { status: 400 }
    );
  }

  // Assumption: demo-request persistence arrives with the backend phase (STEP 07
  // Lead entity). Until then the submission is logged server-side only.
  console.log(
    "[demo-request]",
    JSON.stringify({
      name,
      clinic,
      email,
      whatsapp: whatsapp || null,
      locations: locations || null,
      messagePreview: message ? message.slice(0, 300) : null,
      receivedAt: new Date().toISOString(),
    })
  );

  return NextResponse.json({ ok: true });
}

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  website?: unknown;
  brief?: unknown;
  services?: unknown;
  budget?: unknown;
  referrals?: unknown;
  company?: unknown;
};

const text = (value: unknown, limit = 2000) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const list = (value: unknown) => Array.isArray(value) ? value.map(item => text(item, 100)).filter(Boolean).slice(0, 10) : [];

export async function POST(request: Request) {
  let body: ContactPayload;

  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ message: "Invalid form submission." }, { status: 400 });
    }
    body = parsed;
  } catch {
    return Response.json({ message: "Invalid form submission." }, { status: 400 });
  }

  // Silently accept submissions caught by the hidden bot field.
  if (text(body.company)) return Response.json({ ok: true });

  const submission = {
    submittedAt: new Date().toISOString(),
    name: text(body.name, 150),
    email: text(body.email, 254).toLowerCase(),
    phone: text(body.phone, 50),
    website: text(body.website, 500),
    brief: text(body.brief, 5000),
    services: list(body.services),
    budget: text(body.budget, 100),
    referrals: list(body.referrals),
  };

  if (!submission.name || !submission.brief || !/^\S+@\S+\.\S+$/.test(submission.email)) {
    return Response.json({ message: "Please complete your name, email, and project brief." }, { status: 422 });
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    return Response.json({ message: "The enquiry form has not been connected yet." }, { status: 503 });
  }

  try {
    const sheetsResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...submission, secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || "" }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!sheetsResponse.ok) throw new Error(`Google Sheets returned ${sheetsResponse.status}`);
    const acknowledgement = await sheetsResponse.json();
    if (acknowledgement?.ok !== true) {
      const code = acknowledgement?.code;
      const knownCodes = ["SECRET_REJECTED", "MISSING_SETTINGS", "SPREADSHEET_UNAVAILABLE", "TAB_NOT_FOUND"];
      throw new Error(knownCodes.includes(code) ? `Apps Script rejected the enquiry (${code})` : "Enquiry was not acknowledged");
    }
    if (acknowledgement.emailSent !== true) {
      console.warn(acknowledgement.emailSent === false
        ? "Contact enquiry saved, but Apps Script could not send the notification email."
        : "Contact enquiry saved, but the webhook did not report email delivery. Check the deployed Apps Script version.");
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact form delivery failed", error);
    return Response.json({ message: "We couldn’t send your enquiry. Please try again." }, { status: 502 });
  }
}

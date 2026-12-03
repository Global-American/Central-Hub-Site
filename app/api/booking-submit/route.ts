import { NextRequest, NextResponse } from "next/server";

type BookingPayload = Record<string, unknown>;

const DEFAULT_BILLING_API_BASE =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8090"
    : "https://app.itsmartbilling.com";

const BILLING_API_BASE =
  process.env.BILLING_API_BASE || DEFAULT_BILLING_API_BASE;

const BILLING_BOOKINGS_ENDPOINT =
  process.env.BILLING_BOOKINGS_ENDPOINT ||
  "/ga/1/api/public/ship-it-smart/bookings";

// Bookings share the quote ingest secret unless they are given their own
const BILLING_BOOKINGS_SECRET =
  process.env.BILLING_BOOKINGS_SECRET || process.env.BILLING_QUOTES_SECRET || "";

export async function POST(req: NextRequest) {
  let body: {
    payload?: BookingPayload;
  };

  try {
    body = (await req.json()) as {
      payload?: BookingPayload;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json", message: "Invalid request body." },
      { status: 400 },
    );
  }

  if (!body.payload) {
    return NextResponse.json(
      {
        ok: false,
        error: "validation_error",
        message: "Missing payload.",
      },
      { status: 400 },
    );
  }

  let billingResponse: Response;
  try {
    billingResponse = await fetch(
      `${BILLING_API_BASE}${BILLING_BOOKINGS_ENDPOINT}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(BILLING_BOOKINGS_SECRET
            ? { "x-ship-it-smart-secret": BILLING_BOOKINGS_SECRET }
            : {}),
        },
        body: JSON.stringify({
          type_of_form: "booking",
          form_data: body.payload,
          location: "Ship It Smart",
        }),
      },
    );
  } catch (error) {
    // Network-level failure (e.g. the billing API isn't running locally)
    console.error("Booking submit: billing API unreachable", error);
    return NextResponse.json(
      {
        ok: false,
        error: "billing_unreachable",
        message: `Could not reach the billing API at ${BILLING_API_BASE}. Set BILLING_API_BASE or start the billing service.`,
      },
      { status: 502 },
    );
  }

  if (!billingResponse.ok) {
    const errorText = await billingResponse.text();
    return NextResponse.json(
      {
        ok: false,
        error: "billing_failed",
        message: `Failed to submit booking request: ${billingResponse.statusText}`,
        details: errorText,
      },
      { status: billingResponse.status },
    );
  }

  const contentType = billingResponse.headers.get("content-type") || "";
  const billingResult = contentType.includes("application/json")
    ? await billingResponse.json()
    : await billingResponse.text();

  return NextResponse.json({
    ok: true,
    data:
      typeof billingResult === "object" && billingResult !== null
        ? (billingResult as { data?: unknown }).data ?? billingResult
        : billingResult,
  });
}

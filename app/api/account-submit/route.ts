import { NextRequest, NextResponse } from "next/server";

type AccountPayload = Record<string, unknown>;

const DEFAULT_BILLING_API_BASE =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8090"
    : "https://itsmartbilling.com";

const BILLING_API_BASE =
  process.env.BILLING_API_BASE || DEFAULT_BILLING_API_BASE;

const BILLING_ACCOUNTS_ENDPOINT =
  process.env.BILLING_ACCOUNTS_ENDPOINT ||
  "/ga/api/public/ship-it-smart/accounts";

// Account requests share the quote ingest secret unless they are given their own
const BILLING_ACCOUNTS_SECRET =
  process.env.BILLING_ACCOUNTS_SECRET || process.env.BILLING_QUOTES_SECRET || "";

// The fields the account form itself insists on
const REQUIRED_TEXT_FIELDS: [field: string, label: string][] = [
  ["companyName", "Company name"],
  ["country", "Country"],
  ["companyAddress", "Company address"],
  ["city", "City"],
  ["postalZipCode", "Postal / zip code"],
  ["signature", "Signature"],
];

function validationError(message: string) {
  return NextResponse.json(
    { ok: false, error: "validation_error", message },
    { status: 400 },
  );
}

export async function POST(req: NextRequest) {
  let body: {
    payload?: AccountPayload;
  };

  try {
    body = (await req.json()) as {
      payload?: AccountPayload;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json", message: "Invalid request body." },
      { status: 400 },
    );
  }

  const payload = body.payload;
  if (!payload || typeof payload !== "object") {
    return validationError("Missing payload.");
  }

  for (const [field, label] of REQUIRED_TEXT_FIELDS) {
    const value = payload[field];
    if (typeof value !== "string" || !value.trim()) {
      return validationError(`${label} is required.`);
    }
  }

  if (payload.termsAccepted !== true) {
    return validationError("The terms and conditions must be accepted.");
  }

  let billingResponse: Response;
  try {
    billingResponse = await fetch(
      `${BILLING_API_BASE}${BILLING_ACCOUNTS_ENDPOINT}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(BILLING_ACCOUNTS_SECRET
            ? { "x-ship-it-smart-secret": BILLING_ACCOUNTS_SECRET }
            : {}),
        },
        body: JSON.stringify({
          type_of_form: "account",
          form_data: payload,
          location: "Ship It Smart",
        }),
      },
    );
  } catch (error) {
    // Network-level failure (e.g. the billing API isn't running locally)
    console.error("Account submit: billing API unreachable", error);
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
        message: `Failed to submit account request: ${billingResponse.statusText}`,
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

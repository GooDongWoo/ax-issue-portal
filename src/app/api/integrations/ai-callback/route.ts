import { NextRequest, NextResponse } from "next/server";
import { aiCallbackSchema } from "@/lib/validation";
import {
  verifyWebhookSignature,
  WEBHOOK_SIGNATURE_HEADER,
} from "@/lib/webhook";

/**
 * Inbound AI Callback API (Python AI Pipeline -> Web Portal).
 *
 * Contract skeleton: HMAC verification and Zod schema validation are already
 * wired so the contract is executable. Complete Milestone 3 by updating
 * `Issue.status`, storing `aiSummary` / `aiProposedAction`, appending an
 * `AI_AGENT` comment, and recording an `INBOUND` WebhookEvent row.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get(WEBHOOK_SIGNATURE_HEADER);

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid HMAC signature" },
      { status: 401 }
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = aiCallbackSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid callback payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      error:
        "TODO (Milestone 3): Persist AI triage result, update Issue status, and append AI_AGENT comment.",
      validatedPayload: parsed.data,
    },
    { status: 501 }
  );
}

import { NextRequest, NextResponse } from "next/server";
import {
  verifyWebhookSignature,
  WEBHOOK_EVENT_HEADER,
  WEBHOOK_SIGNATURE_HEADER,
} from "@/lib/webhook";

/**
 * Local Mock Webhook Receiver.
 *
 * Simulates the downstream Python FastAPI AI worker during local development:
 * verifies the HMAC-SHA256 signature and echoes back acknowledgement metadata.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get(WEBHOOK_SIGNATURE_HEADER);
  const eventType = request.headers.get(WEBHOOK_EVENT_HEADER) ?? "unknown";

  const signatureValid = verifyWebhookSignature(rawBody, signature);
  if (!signatureValid) {
    return NextResponse.json(
      { ok: false, error: "Invalid HMAC signature" },
      { status: 401 }
    );
  }

  let parsed: { eventId?: string; issue?: { issueKey?: string } } = {};
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    receiver: "local-mock-ai-worker",
    signatureValid: true,
    eventType,
    eventId: parsed.eventId ?? null,
    issueKey: parsed.issue?.issueKey ?? null,
    receivedAt: new Date().toISOString(),
  });
}

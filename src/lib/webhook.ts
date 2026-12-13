import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import type {
  OutboundWebhookPayload,
  WebhookEventType,
} from "@/types/contracts";

const WEBHOOK_SIGNATURE_HEADER = "x-ax-signature";
const WEBHOOK_EVENT_HEADER = "x-ax-event";

function getWebhookSecret(): string {
  return process.env.WEBHOOK_SECRET || "dev-local-webhook-secret-change-me";
}

function getWebhookTargetUrl(): string {
  return (
    process.env.WEBHOOK_TARGET_URL ||
    `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/webhooks/mock-receiver`
  );
}

/**
 * Generates an HMAC-SHA256 hex signature over the raw JSON request body.
 * The Python FastAPI worker can verify this using `hmac.new(secret, body, sha256)`.
 */
export function signWebhookBody(rawBody: string): string {
  return (
    "sha256=" +
    crypto
      .createHmac("sha256", getWebhookSecret())
      .update(rawBody, "utf8")
      .digest("hex")
  );
}

/**
 * Constant-time HMAC verification to prevent timing attacks.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) return false;
  const expected = signWebhookBody(rawBody);
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Outbox-Lite Webhook Dispatcher:
 * 1. Persists a `WebhookEvent` record in DB with status `PENDING` BEFORE sending.
 * 2. Sends an HMAC-signed HTTP POST to `WEBHOOK_TARGET_URL`.
 * 3. Updates the DB row with `DELIVERED` or `FAILED`, HTTP status, and response body.
 */
export async function dispatchIssueWebhook(params: {
  issueId: string;
  eventType: WebhookEventType;
  payload: Omit<OutboundWebhookPayload, "eventId" | "eventType" | "occurredAt">;
}) {
  const targetUrl = getWebhookTargetUrl();

  // Step 1: Create outbox row first so the event is never lost even if HTTP fails.
  const eventRecord = await prisma.webhookEvent.create({
    data: {
      issueId: params.issueId,
      eventType: params.eventType,
      direction: "OUTBOUND",
      targetUrl,
      payloadJson: "{}",
      deliveryStatus: "PENDING",
      attemptCount: 1,
    },
  });

  const fullPayload: OutboundWebhookPayload = {
    eventId: eventRecord.id,
    eventType: params.eventType,
    occurredAt: new Date().toISOString(),
    ...params.payload,
  };

  const rawBody = JSON.stringify(fullPayload);
  const signature = signWebhookBody(rawBody);

  await prisma.webhookEvent.update({
    where: { id: eventRecord.id },
    data: { payloadJson: rawBody },
  });

  // Step 2: Deliver HTTP POST with timeout guardrail.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [WEBHOOK_EVENT_HEADER]: params.eventType,
        [WEBHOOK_SIGNATURE_HEADER]: signature,
      },
      body: rawBody,
      signal: controller.signal,
    });

    const responseText = (await response.text()).slice(0, 1000);
    const isOk = response.ok;

    return await prisma.webhookEvent.update({
      where: { id: eventRecord.id },
      data: {
        deliveryStatus: isOk ? "DELIVERED" : "FAILED",
        httpStatus: response.status,
        responseBody: responseText,
        deliveredAt: isOk ? new Date() : null,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return await prisma.webhookEvent.update({
      where: { id: eventRecord.id },
      data: {
        deliveryStatus: "FAILED",
        httpStatus: null,
        responseBody: `Network/Timeout error: ${message}`.slice(0, 1000),
      },
    });
  } finally {
    clearTimeout(timeout);
  }
}

export { WEBHOOK_SIGNATURE_HEADER, WEBHOOK_EVENT_HEADER };

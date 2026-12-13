/**
 * Shared TypeScript contracts between the Next.js Web Portal and the
 * downstream Python AI Pipeline (FastAPI worker).
 *
 * Keeping all domain unions and JSON payload shapes in one file makes it easy
 * to mirror them as Pydantic models in Python later.
 */

export const ISSUE_STATUSES = [
  "OPEN",
  "PROCESSING",
  "PENDING_APPROVAL",
  "RESOLVED",
  "FAILED",
] as const;

export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const ISSUE_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export const USER_ROLES = ["REQUESTER", "OPERATOR"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const WEBHOOK_EVENT_TYPES = [
  "issue.created",
  "issue.approved",
  "issue.rejected",
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];

export interface OutboundWebhookPayload {
  eventId: string;
  eventType: WebhookEventType;
  occurredAt: string; // ISO-8601 UTC
  issue: {
    id: string;
    issueKey: string;
    title: string;
    description: string;
    category: string;
    targetModule: string;
    priority: string;
    reproSteps: string | null;
    expectedResult: string | null;
    actualResult: string | null;
    status: string;
    authorName: string;
    createdAt: string;
  };
  /** Optional decision metadata sent when eventType is issue.approved / issue.rejected */
  decision?: {
    operatorName: string;
    note?: string;
  };
}

export interface AiCallbackPayload {
  issueId: string;
  status: IssueStatus;
  aiSummary?: string;
  aiProposedAction?: string;
  externalTicketId?: string;
  commentBody?: string;
}

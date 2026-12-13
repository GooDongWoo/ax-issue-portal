# Study & Implementation Roadmap (M0 – M5)

This repository is intentionally built as a working vertical slice (M0) so you can learn TypeScript, React, Next.js App Router, and Node.js backend patterns step by step while building toward the full AX pipeline.

## Milestone 0 — Working Vertical Slice (Done)
- [x] Next.js (App Router, TS) + Tailwind CSS + Prisma + SQLite setup
- [x] Full domain schema (`User`, `Issue`, `Comment`, `Attachment`, `WebhookEvent`)
- [x] Domain config isolation (`src/config/domain.ts`)
- [x] Issue List (`/`) + Status Filter Tabs + Pending Approval Badge
- [x] Structured Issue Intake Form (`/issues/new`) + `POST /api/issues`
- [x] Outbox-Lite HMAC-SHA256 Webhook Dispatcher + Local Mock Receiver + Inspector (`/webhooks`)

---

## Milestone 1 — Issue Detail Page & Comments (Next)
**TS/Node.js concepts to study**: Dynamic routes (`[id]`), nested Prisma relations, form submission & optimistic/router refresh.
- [ ] Create `src/app/issues/[id]/page.tsx` displaying full issue metadata, repro steps, AI summary card, and comment timeline
- [ ] Link each card on `/` to `/issues/[id]`
- [ ] Add `GET /api/issues/[id]` and `POST /api/issues/[id]/comments` with Zod validation
- [ ] Render distinct badges for `USER`, `AI_AGENT`, and `SYSTEM` comments

## Milestone 2 — Local File Attachments (`StorageAdapter`)
**TS/Node.js concepts to study**: `FormData` multipart parsing in Route Handlers, `Buffer` & `fs/promises`, MIME/size validation, path traversal safety.
- [ ] Implement `LocalDiskStorageAdapter.save()` in `src/lib/storage.ts` (enforce max file size e.g. 10MB and allowlisted extensions)
- [ ] Add `POST /api/issues/[id]/attachments` and `GET /api/attachments/[id]` download route
- [ ] Add file upload UI on `/issues/new` and attachment list on `/issues/[id]`

## Milestone 3 — AI Callback & One-Click Human-in-the-Loop Approval
**TS/Node.js concepts to study**: State transition guards, transactional updates (`prisma.$transaction`), webhook retry mechanics.
- [ ] Complete `POST /api/integrations/ai-callback` to update `Issue.status`, save `aiSummary`/`aiProposedAction`, insert an `AI_AGENT` comment, and log an `INBOUND` `WebhookEvent`
- [ ] Add `POST /api/issues/[id]/decision` (`approve` / `reject`) that updates status and dispatches `issue.approved` / `issue.rejected` webhooks
- [ ] Add Approve / Reject UI controls on `/issues/[id]` when status is `PENDING_APPROVAL`
- [ ] Add `POST /api/webhooks/events/[id]/retry` button on `/webhooks`

## Milestone 4 — Lightweight Session Auth & Role Guards (`AuthAdapter`)
**TS/Node.js concepts to study**: HTTP-only cookies (`next/headers`), password hashing (`crypto.scrypt`), role-based authorization middleware.
- [ ] Implement `SessionAuthAdapter` in `src/lib/auth.ts` with HTTP-only signed session cookie
- [ ] Build `/login` page (with quick demo Requester / Operator switcher for local dev)
- [ ] Enforce `OPERATOR` role on decision approval, status overrides, and webhook retries

## Milestone 5 — Python FastAPI AI Worker & Production Readiness
**Integration & ops goals**: Connect the real Python AI pipeline and prepare for internal server deployment.
- [ ] Build a separate Python FastAPI worker that verifies `x-ax-signature`, receives `issue.created`, runs AI triage/repro, and posts back to `/api/integrations/ai-callback`
- [ ] Switch `prisma/schema.prisma` to PostgreSQL for multi-user deployment
- [ ] Add automated API & webhook signature tests (Vitest / Playwright)

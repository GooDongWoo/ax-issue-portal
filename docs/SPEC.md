# Requirements & Architecture Specification

## 1. Purpose & Design Principles

- **Goal**: Build a structured web issue intake portal that unifies incoming technical requests, triggers a downstream Python AI triage/fix pipeline on new issues, and provides a Human-in-the-Loop approval gate before final actions (e.g., PR creation or deployment).
- **Portability & Security**: Zero organization-specific names, URLs, or credentials in code. Domain taxonomy lives in `src/config/domain.ts`; runtime targets live in `.env`.
- **Learning-First Structure**: Clean separation between Next.js Server Components, Client Components, Route Handlers, Zod validation, Prisma ORM, and adapter interfaces (`AuthAdapter`, `StorageAdapter`).

## 2. Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| Full-stack Web | Next.js (App Router) + TypeScript | Unified frontend + Node.js API server in one repo |
| Styling | Tailwind CSS | Fast, maintainable UI without custom CSS overhead |
| Validation | Zod | Runtime request/webhook validation synced with TS types |
| ORM & DB | Prisma + SQLite (local) / PostgreSQL (prod) | Zero-setup local DB; single-config migration to PostgreSQL |
| AI Integration | Bidirectional HTTP Webhooks (HMAC-SHA256) | Loose coupling with downstream Python (FastAPI) AI worker |

## 3. Core Functional Requirements

### 3.1 Structured Issue Intake & State Machine
- **Fields**: `title`, `description`, `category`, `targetModule`, `priority`, `reproSteps`, `expectedResult`, `actualResult`.
- **Lifecycle**:
  `OPEN` → `PROCESSING` → `PENDING_APPROVAL` → `RESOLVED` (or `FAILED`).
- **Filtering & Dashboard**: Filter issues by status; top navigation displays a live badge count for `PENDING_APPROVAL` issues.

### 3.2 Comments & Attachments
- **Comments**: Distinguish `USER`, `AI_AGENT`, and `SYSTEM` authors on the issue timeline.
- **Attachments**: Support log files and screenshots via `StorageAdapter` (local `uploads/` directory first, swappable to S3/object storage later).

### 3.3 Bidirectional Webhook & Human-in-the-Loop
- **Outbound (`Web -> Python`)**:
  - Persist a `WebhookEvent` row (`PENDING`) in DB before HTTP delivery (Outbox-Lite pattern).
  - Dispatch `issue.created`, `issue.approved`, and `issue.rejected` with `x-ax-signature` (HMAC-SHA256) and 5s timeout.
  - Record delivery result (`DELIVERED` / `FAILED`), HTTP status, and response snippet; allow operator retry.
- **Inbound (`Python -> Web`)**:
  - Expose `POST /api/integrations/ai-callback` protected by HMAC signature verification.
  - Accept updated status, `aiSummary`, `aiProposedAction`, optional `externalTicketId`, and `AI_AGENT` comment.
- **Approval UI**: When an issue is `PENDING_APPROVAL`, operators review AI findings and trigger one-click Approve/Reject.

### 3.4 Lightweight Auth & Role Separation
- **Roles**:
  - `REQUESTER`: Create issues, view issues, post user comments, upload attachments.
  - `OPERATOR`: All requester permissions + approve/reject AI proposals, manually transition status, retry failed webhooks.
- **Adapter Pattern**: `AuthAdapter` starts with a demo stub (M0), upgrades to lightweight session login (M4), and remains swappable for enterprise SSO / Auth.js.

## 4. Non-Functional Guardrails

- Strict TypeScript (`strict: true`) and runtime Zod validation on all API boundaries.
- Constant-time HMAC signature verification (`crypto.timingSafeEqual`).
- Path traversal prevention (`path.basename`) and upload size limits on file attachments.
- Clean `.gitignore` excluding `.env`, SQLite `.db` files, and uploaded binaries.

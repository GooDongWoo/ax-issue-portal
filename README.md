# AX Issue Portal (Skeleton)

A generic, full-stack **TypeScript + Node.js (Next.js App Router)** issue intake portal designed to trigger downstream **Python AI automation pipelines** via HMAC-signed Webhooks and Human-in-the-Loop approval workflows.

## Architecture Overview

```text
[ Requester / Operator Browser ]
               │
               ▼
[ Next.js App Router (TypeScript + Node.js) ]
  ├── Structured Issue Intake Board & Dashboard UI
  ├── Prisma ORM + SQLite (switchable to PostgreSQL)
  ├── Outbox-Lite Webhook Dispatcher (HMAC-SHA256)
  └── Inbound AI Callback & Approval API
               │  ▲
   Webhook POST│  │ Callback POST
 (issue.created│  │ (ai-callback: status, summary, proposal)
  issue.approved) │
               ▼  │
[ Python AI Pipeline Worker (FastAPI — Phase 2) ]
```

## Quick Start (Local Development)

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Generate Prisma client, push SQLite schema, and seed sample data
npm run db:generate
npm run db:push
npm run db:seed

# 4. Run dev server
npm run dev
```

Open `http://localhost:3000`:
- **`/`**: Issue board with status filter tabs and Pending Approval badge
- **`/issues/new`**: Structured issue intake form (submitting fires an HMAC-signed `issue.created` webhook to the local mock receiver)
- **`/webhooks`**: Outbox webhook event log viewer (payload + HTTP response inspection)

## Customizing for Another Organization

All domain-specific taxonomies (categories, target modules, priorities, issue key prefix) are isolated in [`src/config/domain.ts`](src/config/domain.ts). External endpoints and database connections are configured exclusively via `.env`.

## Project Documentation

- [`docs/SPEC.md`](docs/SPEC.md) — Functional & non-functional requirements specification
- [`docs/WEBHOOK_CONTRACT.md`](docs/WEBHOOK_CONTRACT.md) — Bidirectional JSON & HMAC-SHA256 contract with Python AI workers
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — Study milestones (M0–M5) for learning TypeScript/Node.js while completing the portal

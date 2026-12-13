# Web ↔ Python AI Pipeline Webhook Contract

## 1. Security & Headers

Every outbound webhook (`Web -> Python`) and inbound callback (`Python -> Web`) includes:

- `Content-Type: application/json`
- `x-ax-event`: event name (`issue.created`, `issue.approved`, `issue.rejected`)
- `x-ax-signature`: `sha256=<hex_hmac>` computed over the exact raw UTF-8 JSON body using `WEBHOOK_SECRET`.

### Python (FastAPI) Verification Example

```python
import hashlib
import hmac

def verify_signature(raw_body: bytes, signature_header: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(
        secret.encode("utf-8"), raw_body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature_header or "")
```

## 2. Outbound Event Payload (`Web -> Python`)

Sent via `POST ${WEBHOOK_TARGET_URL}`:

```json
{
  "eventId": "cm4abc123...",
  "eventType": "issue.created",
  "occurredAt": "2026-12-14T00:00:00.000Z",
  "issue": {
    "id": "cm4xyz789...",
    "issueKey": "AX-3",
    "title": "Sample bug report",
    "description": "Detailed symptoms...",
    "category": "BUG",
    "targetModule": "DATA_PIPELINE",
    "priority": "HIGH",
    "reproSteps": "1. Run CLI...",
    "expectedResult": "Exit code 0",
    "actualResult": "Exit code 1",
    "status": "OPEN",
    "authorName": "Demo Requester",
    "createdAt": "2026-12-14T00:00:00.000Z"
  }
}
```

For `issue.approved` / `issue.rejected`, an extra `decision` object is included:

```json
{
  "decision": {
    "operatorName": "Demo Operator",
    "note": "Verified diff and test output. Proceed with PR."
  }
}
```

## 3. Inbound Callback Payload (`Python -> Web`)

Sent via `POST /api/integrations/ai-callback`:

```json
{
  "issueId": "cm4xyz789...",
  "status": "PENDING_APPROVAL",
  "aiSummary": "Root cause found in timestamp parser.",
  "aiProposedAction": "Open PR on branch fix/ax-3 with regression tests.",
  "externalTicketId": "TICKET-104",
  "commentBody": "Reproduced error locally, applied fix, and verified 14/14 tests."
}
```

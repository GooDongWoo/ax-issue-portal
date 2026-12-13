import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Outbox Webhook Event Inspector (Server Component).
 *
 * Shows every outbound/inbound webhook event stored in SQLite along with its
 * delivery status, HTTP response code, and raw JSON payload.
 */
export default async function WebhookLogPage() {
  const events = await prisma.webhookEvent.findMany({
    include: {
      issue: { select: { issueKey: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Webhook Event Log (Outbox)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect outbound events sent to the AI pipeline (or local mock
            receiver) and their delivery outcomes.
          </p>
        </div>
        <Link
          href="/issues/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Trigger Test Event (+ New Issue)
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No webhook events dispatched yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create a new issue to trigger an HMAC-signed{" "}
            <code>issue.created</code> event.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((evt) => {
            const statusStyle =
              evt.deliveryStatus === "DELIVERED"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : evt.deliveryStatus === "FAILED"
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <div
                key={evt.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-semibold ${statusStyle}`}
                    >
                      {evt.deliveryStatus}
                    </span>
                    <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-white">
                      {evt.eventType}
                    </span>
                    {evt.issue && (
                      <span className="font-medium text-slate-700">
                        {evt.issue.issueKey}: {evt.issue.title}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    HTTP {evt.httpStatus ?? "N/A"} ·{" "}
                    {evt.createdAt.toISOString()}
                  </div>
                </div>

                <p className="mt-2 truncate font-mono text-xs text-slate-500">
                  Target: {evt.targetUrl}
                </p>

                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900">
                    Inspect Payload &amp; Response
                  </summary>
                  <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <pre className="overflow-x-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
                      {evt.payloadJson}
                    </pre>
                    <pre className="overflow-x-auto rounded bg-slate-100 p-3 text-xs text-slate-800">
                      {evt.responseBody ?? "(empty response)"}
                    </pre>
                  </div>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

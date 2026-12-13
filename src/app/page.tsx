import Link from "next/link";
import { STATUS_META } from "@/config/domain";
import { prisma } from "@/lib/prisma";
import { ISSUE_STATUSES, type IssueStatus } from "@/types/contracts";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ status?: string }>;
}

/**
 * Issue Board Home Page (Next.js Server Component).
 *
 * Notice how this component runs on the Node.js server and queries Prisma
 * directly without needing a separate `useEffect` + `fetch()` call.
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const activeStatus =
    params.status && (ISSUE_STATUSES as readonly string[]).includes(params.status)
      ? (params.status as IssueStatus)
      : undefined;

  const [issues, groupedCounts] = await Promise.all([
    prisma.issue.findMany({
      where: activeStatus ? { status: activeStatus } : undefined,
      include: {
        author: { select: { name: true, role: true } },
        _count: {
          select: { comments: true, attachments: true, webhookEvents: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.issue.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countByStatus = Object.fromEntries(
    groupedCounts.map((row) => [row.status, row._count._all])
  ) as Partial<Record<IssueStatus, number>>;

  const totalCount = groupedCounts.reduce((sum, row) => sum + row._count._all, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Issue Intake Board
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Structured issue tracking with outbound Webhook triggers for AI
            triage pipelines.
          </p>
        </div>
        <Link
          href="/issues/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Submit New Issue
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        <Link
          href="/"
          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
            !activeStatus
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All ({totalCount})
        </Link>
        {ISSUE_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const count = countByStatus[status] ?? 0;
          const isActive = activeStatus === status;
          return (
            <Link
              key={status}
              href={`/?status=${status}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                isActive
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {meta.label} ({count})
            </Link>
          );
        })}
      </div>

      {/* Issue List */}
      {issues.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No issues found for this filter.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create an issue to see the Outbox Webhook trigger fire automatically.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
          {issues.map((issue) => {
            const statusMeta =
              STATUS_META[issue.status as IssueStatus] ?? STATUS_META.OPEN;
            return (
              <article
                key={issue.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-500">
                      {issue.issueKey}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-medium ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                      {issue.category}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                      {issue.targetModule}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-medium text-slate-600">
                      Priority: {issue.priority}
                    </span>
                  </div>

                  <h2 className="truncate text-base font-semibold text-slate-900">
                    {issue.title}
                  </h2>

                  <p className="line-clamp-2 text-sm text-slate-600">
                    {issue.description}
                  </p>

                  {issue.aiSummary && (
                    <div className="mt-2 rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                      <span className="font-semibold">AI Summary:</span>{" "}
                      {issue.aiSummary}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-row items-center gap-4 text-xs text-slate-500 sm:flex-col sm:items-end sm:gap-1">
                  <span>By {issue.author.name}</span>
                  <span>
                    {issue._count.comments} comments ·{" "}
                    {issue._count.webhookEvents} webhooks
                  </span>
                  <span className="text-slate-400">
                    {issue.createdAt.toISOString().slice(0, 10)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Study Milestone Pointer */}
      <div className="rounded-lg border border-slate-200 bg-slate-100/70 p-4 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Skeleton Milestone 0:</span>{" "}
        Issue list, structured intake form, and HMAC-signed Webhook outbox are
        live. Next study step:{" "}
        <code className="rounded bg-white px-1.5 py-0.5 text-slate-800">
          docs/ROADMAP.md
        </code>{" "}
        (Milestone 1: Issue Detail page &amp; Comments).
      </div>
    </div>
  );
}

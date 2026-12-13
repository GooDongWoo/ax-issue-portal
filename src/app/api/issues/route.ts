import { NextRequest, NextResponse } from "next/server";
import { DOMAIN_CONFIG } from "@/config/domain";
import { authAdapter } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createIssueSchema } from "@/lib/validation";
import { dispatchIssueWebhook } from "@/lib/webhook";
import { ISSUE_STATUSES, type IssueStatus } from "@/types/contracts";

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get("status");
  const isValidStatus =
    statusParam !== null &&
    (ISSUE_STATUSES as readonly string[]).includes(statusParam);

  const issues = await prisma.issue.findMany({
    where: isValidStatus ? { status: statusParam as IssueStatus } : undefined,
    include: {
      author: { select: { id: true, name: true, role: true } },
      _count: {
        select: { comments: true, attachments: true, webhookEvents: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ issues });
}

export async function POST(request: NextRequest) {
  let rawJson: unknown;
  try {
    rawJson = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const parsed = createIssueSchema.safeParse(rawJson);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const user = await authAdapter.getCurrentUser();
  const count = await prisma.issue.count();
  const issueKey = `${DOMAIN_CONFIG.issueKeyPrefix}-${count + 1}`;

  const data = parsed.data;
  const issue = await prisma.issue.create({
    data: {
      issueKey,
      title: data.title,
      description: data.description,
      category: data.category,
      targetModule: data.targetModule,
      priority: data.priority,
      reproSteps: data.reproSteps || null,
      expectedResult: data.expectedResult || null,
      actualResult: data.actualResult || null,
      status: "OPEN",
      authorId: user.id,
    },
    include: {
      author: { select: { id: true, name: true, role: true } },
    },
  });

  // Trigger outbound webhook (Outbox-Lite: persists event row then delivers HTTP POST)
  const webhookEvent = await dispatchIssueWebhook({
    issueId: issue.id,
    eventType: "issue.created",
    payload: {
      issue: {
        id: issue.id,
        issueKey: issue.issueKey,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        targetModule: issue.targetModule,
        priority: issue.priority,
        reproSteps: issue.reproSteps,
        expectedResult: issue.expectedResult,
        actualResult: issue.actualResult,
        status: issue.status,
        authorName: issue.author.name,
        createdAt: issue.createdAt.toISOString(),
      },
    },
  });

  return NextResponse.json({ issue, webhookEvent }, { status: 201 });
}

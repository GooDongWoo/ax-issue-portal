import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const requester = await prisma.user.upsert({
    where: { email: "requester@example.local" },
    update: {},
    create: {
      email: "requester@example.local",
      name: "Demo Requester",
      role: "REQUESTER",
    },
  });

  const operator = await prisma.user.upsert({
    where: { email: "operator@example.local" },
    update: {},
    create: {
      email: "operator@example.local",
      name: "Demo Operator",
      role: "OPERATOR",
    },
  });

  const existingIssues = await prisma.issue.count();
  if (existingIssues === 0) {
    const issue1 = await prisma.issue.create({
      data: {
        issueKey: "AX-1",
        title: "Sample: Parser fails when log timestamp includes milliseconds",
        description:
          "Uploading a diagnostic log with millisecond timestamps triggers an unhandled ValueError in the ingestion pipeline.",
        category: "BUG",
        targetModule: "DATA_PIPELINE",
        priority: "HIGH",
        reproSteps:
          "1. Open ingestion CLI\n2. Pass sample log with `.123Z` timestamp\n3. Observe exit code 1",
        expectedResult: "Log lines parse cleanly into ISO-8601 UTC timestamps.",
        actualResult: "Parser raises ValueError and aborts the batch.",
        status: "PENDING_APPROVAL",
        aiSummary:
          "Root cause identified in timestamp regex. Patch updates format string to accept optional fractional seconds and adds unit tests.",
        aiProposedAction:
          "Create PR on branch `fix/ax-1-ms-timestamp` with 2 files changed (parser.py, test_parser.py).",
        authorId: requester.id,
      },
    });

    await prisma.comment.create({
      data: {
        issueId: issue1.id,
        authorType: "AI_AGENT",
        body: "Automated triage complete. Reproduced locally, drafted fix, and verified 14/14 unit tests pass. Ready for operator approval.",
      },
    });

    await prisma.issue.create({
      data: {
        issueKey: "AX-2",
        title: "Sample: Add CSV export option to diagnostic summary view",
        description:
          "Operators need to export filtered issue metrics into CSV for weekly reporting.",
        category: "FEATURE",
        targetModule: "WEB_UI",
        priority: "MEDIUM",
        reproSteps: "Navigate to main dashboard and look for export button.",
        expectedResult: "Downloadable CSV matching current filter state.",
        actualResult: "No export action currently available.",
        status: "OPEN",
        authorId: operator.id,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

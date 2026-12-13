import type { Metadata } from "next";
import Link from "next/link";
import { DOMAIN_CONFIG } from "@/config/domain";
import { prisma } from "@/lib/prisma";
import "./globals.css";

export const metadata: Metadata = {
  title: DOMAIN_CONFIG.appName,
  description:
    "Generic Issue Intake Portal & AI Automation Webhook Trigger Skeleton",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let pendingApprovalCount = 0;
  try {
    pendingApprovalCount = await prisma.issue.count({
      where: { status: "PENDING_APPROVAL" },
    });
  } catch {
    // Allow layout to render safely before initial DB migration
  }

  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold text-slate-900"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
                AX
              </span>
              <span>{DOMAIN_CONFIG.appName}</span>
            </Link>

            <nav className="flex items-center gap-2 text-sm font-medium">
              <Link
                href="/"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Issues
              </Link>
              <Link
                href="/?status=PENDING_APPROVAL"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                <span>Pending Approval</span>
                {pendingApprovalCount > 0 && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    {pendingApprovalCount}
                  </span>
                )}
              </Link>
              <Link
                href="/webhooks"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Webhook Log
              </Link>
              <Link
                href="/issues/new"
                className="ml-2 rounded-md bg-slate-900 px-3.5 py-1.5 text-white hover:bg-slate-800"
              >
                + New Issue
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}

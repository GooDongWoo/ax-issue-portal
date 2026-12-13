import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "ax-issue-portal",
    timestamp: new Date().toISOString(),
  });
}

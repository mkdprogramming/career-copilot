import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    note: "Configure JOB_BOARD_API_URL. Job-board API only; no LinkedIn scraping.",
    matches: []
  });
}

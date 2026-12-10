import { NextResponse } from "next/server";
import db from "../../../lib/db";

export const runtime = "nodejs";

const DEMO_EMAIL = "demo@career-copilot.local";

// Returns the demo user's latest saved profile (or null when none exists).
// The dashboard uses this so the profile survives a page refresh.
export async function GET() {
  try {
    const user = await db.query<{ id: string }>("SELECT id FROM users WHERE email=$1", [DEMO_EMAIL]);
    if (!user.rows[0]) return NextResponse.json({ ok: true, profile: null });
    const result = await db.query(
      "SELECT * FROM profiles WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",
      [user.rows[0].id]
    );
    return NextResponse.json({ ok: true, profile: result.rows[0] ?? null });
  } catch {
    return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 500 });
  }
}

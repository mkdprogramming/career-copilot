import { NextResponse } from "next/server";
import db from "../../../lib/db";

export const runtime = "nodejs";

const DEMO_EMAIL = "demo@career-copilot.local";

export async function GET() {
  try {
    const user = await db.query<{ id: string }>("SELECT id FROM users WHERE email=$1", [DEMO_EMAIL]);
    if (!user.rows[0]) return NextResponse.json({ ok: true, suggestions: [] });
    const result = await db.query(
      "SELECT id, type, content, status, created_at FROM suggestions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20",
      [user.rows[0].id]
    );
    return NextResponse.json({ ok: true, suggestions: result.rows });
  } catch {
    return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 500 });
  }
}

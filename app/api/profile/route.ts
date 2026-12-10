import { NextResponse } from "next/server";

// Privacy: this endpoint used to return the latest saved profile to ANY
// visitor, which made the owner's CV public on the site. It is now disabled
// — it always returns null and never touches the database. Profiles show
// only in the session where they were uploaded.
export async function GET() {
  return NextResponse.json({ ok: true, profile: null });
}

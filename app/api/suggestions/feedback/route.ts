import db from "../../../../lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { suggestionId, status, editedContent } = await request.json();
  if (!['accepted','edited','rejected'].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const result = await db.query(
    "UPDATE suggestions SET status=$1, edited_content=$2, updated_at=now() WHERE id=$3 RETURNING user_id,tags",
    [status, editedContent ? JSON.stringify(editedContent) : null, suggestionId]
  );
  if (!result.rowCount) return NextResponse.json({ error: "Suggestion not found" }, { status: 404 });

  const { user_id: userId, tags } = result.rows[0];
  const weights = status === 'rejected'
    ? Object.fromEntries((tags as string[]).map((tag) => [tag, -0.05]))
    : Object.fromEntries((tags as string[]).map((tag) => [tag, 0.05]));

  await db.query(
    `INSERT INTO preferences (user_id, weighted_attributes)
     VALUES ($1,$2)
     ON CONFLICT (user_id) DO UPDATE SET
       weighted_attributes = preferences.weighted_attributes || EXCLUDED.weighted_attributes,
       updated_at=now()`,
    [userId, JSON.stringify(weights)]
  );

  return NextResponse.json({ ok: true });
}

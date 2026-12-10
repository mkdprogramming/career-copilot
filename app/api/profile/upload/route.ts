import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";
import db from "../../../../lib/db";
import { parseLinkedInPdfText } from "../../../../lib/profile-parser";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof Blob) || file.type !== "application/pdf") {
      return NextResponse.json({ error: "A PDF file is required" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "PDF must be under 5 MB" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    let parsedPdf;
    try {
      parsedPdf = await pdf(Buffer.from(bytes));
    } catch {
      return NextResponse.json({ error: "Could not read this PDF" }, { status: 400 });
    }
    const profile = parseLinkedInPdfText(parsedPdf.text);

    // Replace with authenticated user ID once auth is integrated.
    const userResult = await db.query(
      `INSERT INTO users (email, name) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [`demo@career-copilot.local`, profile.name]
    );
    const userId = userResult.rows[0].id;

    const result = await db.query(
      `INSERT INTO profiles (user_id, name, headline, about, experience, skills, raw_text)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [userId, profile.name, profile.headline, profile.about, JSON.stringify(profile.experience), profile.skills, profile.rawText]
    );

    return NextResponse.json({ profile: result.rows[0] });
  } catch (err) {
    console.error("Profile upload failed:", err);
    return NextResponse.json({ error: "Upload failed. Is the database configured?" }, { status: 500 });
  }
}

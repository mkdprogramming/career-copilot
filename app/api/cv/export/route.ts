import { Document, Packer, Paragraph, TextRun } from "docx";
import db from "../../../../lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { userId, format = "docx" } = await request.json();
  const result = await db.query<{ edited_content: { content?: string } | null; content: { content?: string } | null }>(
    `SELECT content, edited_content FROM suggestions
     WHERE user_id=$1 AND type='cv_bullet' AND status IN ('accepted','edited')
     ORDER BY updated_at DESC LIMIT 20`,
    [userId]
  );
  const bullets: string[] = result.rows.map((row) => row.edited_content?.content ?? row.content?.content).filter((b): b is string => Boolean(b));

  if (format === "docx") {
    const doc = new Document({ sections: [{ children: bullets.map((bullet) => new Paragraph({ children: [new TextRun("• " + bullet)] })) }] });
    const bytes = await Packer.toBuffer(doc);
    await db.query("INSERT INTO cv_versions (user_id,format,bullets) VALUES ($1,'docx',$2)", [userId, JSON.stringify(bullets)]);
    return new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": "attachment; filename=CV.docx" } });
  }

  // PDF export can use a server PDF library in the next implementation step.
  return NextResponse.json({ bullets, message: "PDF export template ready" });
}

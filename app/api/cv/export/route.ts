import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import db from "../../../../lib/db";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ProfileRow = {
  name: string | null;
  headline: string | null;
  about: string | null;
  experience: { title: string }[] | null;
  skills: string[] | null;
};

export async function POST(request: NextRequest) {
  const { userId, format = "docx" } = await request.json();
  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const user = await db.query<{ id: string }>("SELECT id FROM users WHERE id=$1", [userId]);
  if (!user.rows[0]) {
    return NextResponse.json({ error: "User not found — upload a profile first" }, { status: 404 });
  }

  const profileResult = await db.query<ProfileRow>(
    "SELECT name, headline, about, experience, skills FROM profiles WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",
    [userId]
  );
  const profile = profileResult.rows[0] ?? null;

  const result = await db.query<{ edited_content: { content?: string } | null; content: { content?: string } | null }>(
    `SELECT content, edited_content FROM suggestions
     WHERE user_id=$1 AND type='cv_bullet' AND status IN ('accepted','edited')
     ORDER BY updated_at DESC LIMIT 20`,
    [userId]
  );
  const bullets: string[] = result.rows.map((row) => row.edited_content?.content ?? row.content?.content).filter((b): b is string => Boolean(b));

  if (format === "docx") {
    const children: Paragraph[] = [];
    if (profile?.name) {
      children.push(new Paragraph({ children: [new TextRun({ text: profile.name, bold: true, size: 32 })] }));
    }
    if (profile?.headline) {
      children.push(new Paragraph({ children: [new TextRun({ text: profile.headline, italics: true })] }));
    }
    if (profile?.about) {
      children.push(new Paragraph({ text: "About", heading: HeadingLevel.HEADING_2 }));
      children.push(new Paragraph(profile.about));
    }
    const experience = (profile?.experience ?? []) as { title: string }[];
    if (experience.length > 0) {
      children.push(new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_2 }));
      for (const item of experience) {
        children.push(new Paragraph({ children: [new TextRun("• " + item.title)] }));
      }
    }
    const skills = (profile?.skills ?? []) as string[];
    if (skills.length > 0) {
      children.push(new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_2 }));
      children.push(new Paragraph(skills.join(", ")));
    }
    if (bullets.length > 0) {
      children.push(new Paragraph({ text: "Suggested improvements", heading: HeadingLevel.HEADING_2 }));
      for (const bullet of bullets) {
        children.push(new Paragraph({ children: [new TextRun("• " + bullet)] }));
      }
    }

    const doc = new Document({ sections: [{ children }] });
    const bytes = await Packer.toBuffer(doc);
    await db.query("INSERT INTO cv_versions (user_id,format,bullets) VALUES ($1,'docx',$2)", [userId, JSON.stringify(bullets)]);
    return new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": "attachment; filename=CV.docx" } });
  }

  // PDF export can use a server PDF library in the next implementation step.
  return NextResponse.json({ bullets, message: "PDF export template ready" });
}

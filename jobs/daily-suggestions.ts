import cron from "node-cron";
import OpenAI from "openai";
import db from "../lib/db";

export async function generateDailySuggestions() {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: process.env.OPENAI_BASE_URL });
  const users = await db.query("SELECT id FROM users");

  for (const { id: userId } of users.rows) {
    const accepted = await db.query(
      `SELECT type, content, edited_content, tags FROM suggestions
       WHERE user_id=$1 AND status IN ('accepted','edited')
       ORDER BY updated_at DESC LIMIT 20`,
      [userId]
    );

    const preference = await db.query(
      "SELECT weighted_attributes FROM preferences WHERE user_id=$1", [userId]
    );
    const profile = await db.query(
      "SELECT name, headline, about, experience, skills FROM profiles WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",
      [userId]
    );

    const prompt = JSON.stringify({
      profile: profile.rows[0] ?? null,
      preferenceWeights: preference.rows[0]?.weighted_attributes ?? {},
      recentAcceptedExamples: accepted.rows,
      request: "Generate exactly 3 saved-post comment drafts, 1 original post idea, and 1 CV bullet suggestion only if new activity is available. Return JSON."
    });

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      messages: [{ role: "system", content: "You are a career assistant. Return valid JSON only." }, { role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0]?.message?.content ?? "{}") as {
      comments?: Array<{ content: string; tags?: string[] }>;
      postIdea?: { content: string; tags?: string[] };
      cvBullet?: { content: string; tags?: string[] };
    };

    for (const comment of result.comments ?? []) {
      await db.query("INSERT INTO suggestions (user_id,type,content,tags) VALUES ($1,'comment',$2,$3)", [userId, JSON.stringify(comment), comment.tags ?? []]);
    }
    if (result.postIdea) await db.query("INSERT INTO suggestions (user_id,type,content,tags) VALUES ($1,'post',$2,$3)", [userId, JSON.stringify(result.postIdea), result.postIdea.tags ?? []]);
    if (result.cvBullet) await db.query("INSERT INTO suggestions (user_id,type,content,tags) VALUES ($1,'cv_bullet',$2,$3)", [userId, JSON.stringify(result.cvBullet), result.cvBullet.tags ?? []]);
  }
}

export function startDailyJob() {
  cron.schedule("0 8 * * *", () => void generateDailySuggestions(), { timezone: "Asia/Dhaka" });
}

if (require.main === module) void generateDailySuggestions();

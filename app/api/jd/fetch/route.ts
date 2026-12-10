import { NextResponse } from "next/server";

// Fetch a public job page and return its readable text, so HR can paste a
// job link instead of the full JD. Best-effort: many sites (LinkedIn,
// Teletalk) block bots or need sign-in — then the caller falls back to
// pasting the JD text.
export async function POST(req: Request) {
  let url: string;
  try {
    const body = await req.json();
    url = String(body.url ?? "").trim();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }
  if (!/^https?:\/\//i.test(url)) {
    return NextResponse.json({ ok: false, error: "Please paste a full job link starting with http:// or https://" }, { status: 400 });
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: `The page returned ${res.status} — paste the job description text instead.` });
    }
    const html = await res.text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 1)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .slice(0, 8000);
    if (text.length < 100) {
      return NextResponse.json({ ok: false, error: "This link did not give readable job text (it may need sign-in). Paste the job description text instead." });
    }
    return NextResponse.json({ ok: true, text });
  } catch (e) {
    const msg = e instanceof Error && e.name === "AbortError" ? "The page took too long to load." : "Could not open this link.";
    return NextResponse.json({ ok: false, error: `${msg} Paste the job description text instead.` });
  }
}

"use client";

import { useState } from "react";

type Profile = {
  id?: string;
  user_id?: string;
  name: string | null;
  headline: string | null;
  about: string | null;
  experience: { title: string }[];
  skills: string[];
};

type Suggestion = {
  id: string;
  type: string;
  content: { content?: string } | string | null;
  status: string;
  created_at: string;
};

type View = "upload" | "suggestions" | "audit" | "matches";

const copy = {
  en: {
    upload: "Upload Profile", uploadButton: "Upload", chooseFile: "Choose file",
    processing: "Processing your profile...", ready: "Your results are ready", suggestions: "Today's Suggestions",
    getSuggestions: "Refresh suggestions", audit: "Profile/SEO Audit", matches: "Job Matches", export: "Export CV",
    profile: "Your Profile", headline: "Headline", about: "About", experience: "Experience",
    skills: "Skills", noProfile: "Upload your LinkedIn PDF (More > Save to PDF) to see your parsed profile here.",
    uploadFailed: "Upload failed. Please check the file and try again.",
    dbMissing: "Upload failed — the database is not configured yet.",
    exportFailed: "Export failed.", exporting: "Preparing your CV...",
    suggestionsEmpty: "No suggestions yet. Daily suggestions need an OpenAI key — set OPENAI_API_KEY to enable them.",
    matchesEmpty: "No job matches yet. Configure JOB_BOARD_API_URL to pull jobs from a job board.",
    auditScore: "Profile score", auditEmpty: "Upload your profile first to see your audit.",
    jobsNote: "Job-board API only — no LinkedIn scraping.",
    onlyYou: "Your PDF never leaves this app except to your own database.",
  },
  bn: {
    upload: "প্রোফাইল আপলোড", uploadButton: "আপলোড", chooseFile: "ফাইল বেছে নিন",
    processing: "আপনার প্রোফাইল প্রসেস করা হচ্ছে...", ready: "আপনার ফলাফল প্রস্তুত", suggestions: "আজকের পরামর্শ",
    getSuggestions: "পরামর্শ রিফ্রেশ করুন", audit: "প্রোফাইল/এসইও অডিট", matches: "চাকরি ম্যাচ", export: "সিভি রপ্তানি",
    profile: "আপনার প্রোফাইল", headline: "শিরোনাম", about: "সম্পর্কে", experience: "অভিজ্ঞতা",
    skills: "দক্ষতা", noProfile: "পার্স করা প্রোফাইল দেখতে আপনার LinkedIn PDF আপলোড করুন (More > Save to PDF)।",
    uploadFailed: "আপলোড ব্যর্থ হয়েছে। ফাইলটি দেখে আবার চেষ্টা করুন।",
    dbMissing: "আপলোড ব্যর্থ — ডাটাবেস এখনও সেট করা হয়নি।",
    exportFailed: "রপ্তানি ব্যর্থ হয়েছে।", exporting: "আপনার সিভি তৈরি হচ্ছে...",
    suggestionsEmpty: "এখনও কোনো পরামর্শ নেই। দৈনিক পরামর্শের জন্য OpenAI কী লাগবে — OPENAI_API_KEY সেট করুন।",
    matchesEmpty: "এখনও কোনো চাকরি ম্যাচ নেই। চাকরি আনতে JOB_BOARD_API_URL সেট করুন।",
    auditScore: "প্রোফাইল স্কোর", auditEmpty: "অডিট দেখতে আগে আপনার প্রোফাইল আপলোড করুন।",
    jobsNote: "শুধু জব-বোর্ড API — LinkedIn স্ক্র্যাপিং নয়।",
    onlyYou: "আপনার PDF এই অ্যাপের বাইরে কোথাও যায় না।",
  }
} as const;

const navItems: { key: View; label: keyof (typeof copy)["en"] }[] = [
  { key: "upload", label: "upload" },
  { key: "suggestions", label: "suggestions" },
  { key: "audit", label: "audit" },
  { key: "matches", label: "matches" },
];

export default function Dashboard({ initialView }: { initialView: View }) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  const [view, setView] = useState<View>(initialView);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userId, setUserId] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionsLoaded, setSuggestionsLoaded] = useState(false);
  const [matches, setMatches] = useState<{ title: string; company?: string; url?: string }[]>([]);
  const [jobsNote, setJobsNote] = useState("");
  const [matchesLoaded, setMatchesLoaded] = useState(false);
  const [exporting, setExporting] = useState(false);
  const t = copy[lang];

  async function handleUpload(file: File) {
    setProcessing(true);
    setError("");
    const form = new FormData();
    form.set("file", file);
    try {
      const response = await fetch("/api/profile/upload", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(response.status === 500 ? t.dbMissing : (data.error as string) || t.uploadFailed);
        return;
      }
      const p = data.profile as Profile;
      setProfile(p);
      setUserId(p.user_id ?? "");
    } catch {
      setError(t.uploadFailed);
    } finally {
      setProcessing(false);
    }
  }

  async function loadSuggestions() {
    const response = await fetch("/api/suggestions");
    const data = await response.json().catch(() => ({ suggestions: [] }));
    setSuggestions((data.suggestions ?? []) as Suggestion[]);
    setSuggestionsLoaded(true);
  }

  async function loadMatches() {
    const response = await fetch("/api/jobs");
    const data = await response.json().catch(() => ({ matches: [], note: "" }));
    setMatches((data.matches ?? []) as { title: string; company?: string; url?: string }[]);
    setJobsNote((data.note as string) || "");
    setMatchesLoaded(true);
  }

  function goTo(next: View) {
    setView(next);
    if (next === "suggestions" && !suggestionsLoaded) void loadSuggestions();
    if (next === "matches" && !matchesLoaded) void loadMatches();
  }

  async function exportCv() {
    if (!userId) { setError(t.noProfile); return; }
    setExporting(true);
    setError("");
    try {
      const response = await fetch("/api/cv/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, format: "docx" }),
      });
      if (!response.ok) { setError(t.exportFailed); return; }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "CV.docx";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(t.exportFailed);
    } finally {
      setExporting(false);
    }
  }

  const checks = profile ? [
    { label: lang === "en" ? "Headline present" : "শিরোনাম আছে", pass: Boolean(profile.headline) },
    { label: lang === "en" ? "About section present (80+ characters)" : "সম্পর্কে অংশ আছে (৮০+ অক্ষর)", pass: (profile.about ?? "").length >= 80 },
    { label: lang === "en" ? "At least 5 skills" : "কমপক্ষে ৫টি দক্ষতা", pass: profile.skills.length >= 5 },
    { label: lang === "en" ? "At least 1 experience entry" : "কমপক্ষে ১টি অভিজ্ঞতা", pass: profile.experience.length >= 1 },
  ] : [];
  const score = checks.length ? Math.round((checks.filter((c) => c.pass).length / checks.length) * 100) : 0;

  return (
    <main style={{ minHeight: "100vh", fontFamily: "system-ui", background: "#f6f7fb", color: "#172033" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "#0d1b2e", color: "white" }}>
        <strong style={{ fontSize: 18 }}>Career Co-pilot</strong>
        <button onClick={() => setLang(lang === "en" ? "bn" : "en")} style={{ background: "#fbbf24", border: "none", borderRadius: 8, padding: "6px 12px", fontWeight: 600, cursor: "pointer" }}>{lang === "en" ? "বাংলা" : "English"}</button>
      </header>
      <nav style={{ display: "flex", gap: 8, padding: 16, flexWrap: "wrap" }}>
        {navItems.map(({ key, label }) => (
          <button key={key} onClick={() => goTo(key)} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #d7dce6", background: view === key ? "#0d1b2e" : "white", color: view === key ? "white" : "#172033", fontWeight: view === key ? 700 : 400, cursor: "pointer" }}>{t[label]}</button>
        ))}
      </nav>
      <section style={{ margin: "0 16px 24px", padding: 24, borderRadius: 12, background: "white" }}>
        {view === "upload" && <>
          <h1 style={{ marginTop: 0 }}>{t.upload}</h1>
          <p style={{ color: "#5b6474", fontSize: 14 }}>{t.onlyYou}</p>
          <input aria-label={t.chooseFile} type="file" accept="application/pdf" onChange={(event) => event.target.files?.[0] && void handleUpload(event.target.files[0])} />
          {processing && <p>{t.processing}</p>}
          {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
          {!profile && !processing && <p style={{ color: "#5b6474" }}>{t.noProfile}</p>}
          {profile && <>
            <p style={{ color: "#15803d", fontWeight: 600 }}>{t.ready}</p>
            <h2>{t.profile}</h2>
            <p><strong>{profile.name}</strong>{profile.headline ? ` — ${profile.headline}` : ""}</p>
            {profile.about && <p>{profile.about}</p>}
            {profile.experience.length > 0 && <>
              <h3>{t.experience}</h3>
              <ul>{profile.experience.map((item, i) => <li key={i}>{item.title}</li>)}</ul>
            </>}
            {profile.skills.length > 0 && <>
              <h3>{t.skills}</h3>
              <p>{profile.skills.map((skill) => <span key={skill} style={{ display: "inline-block", background: "#eef2ff", borderRadius: 999, padding: "4px 10px", margin: "0 6px 6px 0", fontSize: 13 }}>{skill}</span>)}</p>
            </>}
            <button onClick={() => void exportCv()} disabled={exporting} style={{ background: "#fbbf24", border: "none", borderRadius: 8, padding: "10px 16px", fontWeight: 700, cursor: "pointer" }}>{exporting ? t.exporting : t.export}</button>
          </>}
        </>}
        {view === "suggestions" && <>
          <h1 style={{ marginTop: 0 }}>{t.suggestions}</h1>
          <button onClick={() => void loadSuggestions()} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #d7dce6", background: "white", cursor: "pointer" }}>{t.getSuggestions}</button>
          {suggestionsLoaded && suggestions.length === 0 && <p style={{ color: "#5b6474" }}>{t.suggestionsEmpty}</p>}
          {suggestions.map((s) => (
            <article key={s.id} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, marginTop: 12 }}>
              <small style={{ color: "#5b6474" }}>{s.type} · {s.status}</small>
              <p style={{ margin: "6px 0 0" }}>{typeof s.content === "string" ? s.content : (s.content?.content ?? "")}</p>
            </article>
          ))}
        </>}
        {view === "audit" && <>
          <h1 style={{ marginTop: 0 }}>{t.audit}</h1>
          {!profile && <p style={{ color: "#5b6474" }}>{t.auditEmpty}</p>}
          {profile && <>
            <p><strong>{t.auditScore}: {score}%</strong></p>
            <div style={{ height: 10, background: "#e5e7eb", borderRadius: 999, overflow: "hidden", maxWidth: 320 }}>
              <div style={{ width: `${score}%`, height: "100%", background: "#fbbf24" }} />
            </div>
            <ul style={{ marginTop: 16 }}>
              {checks.map((c) => <li key={c.label}>{c.pass ? "✓" : "•"} {c.label}</li>)}
            </ul>
          </>}
        </>}
        {view === "matches" && <>
          <h1 style={{ marginTop: 0 }}>{t.matches}</h1>
          <p style={{ color: "#5b6474", fontSize: 14 }}>{t.jobsNote}</p>
          {matchesLoaded && matches.length === 0 && <p style={{ color: "#5b6474" }}>{jobsNote || t.matchesEmpty}</p>}
          {matches.map((m, i) => (
            <article key={i} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, marginTop: 12 }}>
              <strong>{m.title}</strong>{m.company ? ` — ${m.company}` : ""}
              {m.url && <div><a href={m.url} target="_blank" rel="noreferrer">{m.url}</a></div>}
            </article>
          ))}
        </>}
      </section>
    </main>
  );
}

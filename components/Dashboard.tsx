"use client";

import { useEffect, useState } from "react";
import { TOP_CATEGORIES, TOP_PROFILES, initials, type TopCategory } from "../lib/top-profiles";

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

type View = "upload" | "suggestions" | "audit" | "matches" | "top-profiles";

const copy = {
  en: {
    tagline: "Your AI career copilot — LinkedIn profile, CV & job matches in one place",
    heroTitle: "Make your LinkedIn profile impossible to ignore",
    heroSub: "Upload your LinkedIn PDF and get a parsed profile, a 0–100 audit score, daily suggestions and a one-click CV export — plus the top Bangladeshi profiles to learn from.",
    upload: "Upload Profile", uploadButton: "Upload your LinkedIn PDF", chooseFile: "Choose file",
    dropHint: "PDF only · up to 5 MB · your file never leaves this app except to your own database",
    processing: "Processing your profile...", ready: "Your results are ready", suggestions: "Today's Suggestions",
    getSuggestions: "Refresh suggestions", audit: "Profile/SEO Audit", matches: "Job Matches", export: "Export CV",
    topProfiles: "Top Profiles", topProfilesSub: "Bangladesh's most-followed LinkedIn voices — study how they write their headline, about and experience.",
    followOnLinkedIn: "View on LinkedIn", all: "All",
    profile: "Your Profile", headline: "Headline", about: "About", experience: "Experience",
    skills: "Skills", noProfile: "Upload your LinkedIn PDF (More > Save to PDF) to see your parsed profile here.",
    uploadFailed: "Upload failed. Please check the file and try again.",
    dbMissing: "Upload failed — the database is not configured yet.",
    exportFailed: "Export failed.", exporting: "Preparing your CV...",
    suggestionsEmpty: "No suggestions yet. Daily suggestions need an OpenAI key — set OPENAI_API_KEY to enable them.",
    matchesEmpty: "No job matches yet. Configure JOB_BOARD_API_URL to pull jobs from a job board.",
    auditScore: "Profile score", auditEmpty: "Upload your profile first to see your audit.",
    jobsNote: "Job-board API only — no LinkedIn scraping.",
    tipsTitle: "Three things that make a profile stand out",
    tip1Title: "A headline with proof", tip1: "Role + specialty + one result, e.g. \"IT Administrator · Network & Security · 99.9% uptime\".",
    tip2Title: "An About that tells a story", tip2: "80+ characters: what you do, who you help, and one number that proves it.",
    tip3Title: "Skills that match the job", tip3: "At least 5 real skills — the ones recruiters actually search for.",
    scoreLabel: "Score", skillsLabel: "Skills", experienceLabel: "Jobs",
  },
  bn: {
    tagline: "আপনার AI ক্যারিয়ার কো-পাইলট — LinkedIn প্রোফাইল, CV ও চাকরি ম্যাচ এক জায়গায়",
    heroTitle: "আপনার LinkedIn প্রোফাইল হোক চোখে পড়ার মতো",
    heroSub: "LinkedIn PDF আপলোড করুন — পার্স করা প্রোফাইল, ০–১০০ অডিট স্কোর, দৈনিক পরামর্শ আর এক ক্লিকে CV ডাউনলোড পাবেন, সাথে শিখুন বাংলাদেশের সেরা প্রোফাইলগুলো থেকে।",
    upload: "প্রোফাইল আপলোড", uploadButton: "আপনার LinkedIn PDF আপলোড করুন", chooseFile: "ফাইল বেছে নিন",
    dropHint: "শুধু PDF · সর্বোচ্চ ৫ MB · ফাইলটি আপনার নিজের ডাটাবেস ছাড়া কোথাও যায় না",
    processing: "আপনার প্রোফাইল প্রসেস করা হচ্ছে...", ready: "আপনার ফলাফল প্রস্তুত", suggestions: "আজকের পরামর্শ",
    getSuggestions: "পরামর্শ রিফ্রেশ করুন", audit: "প্রোফাইল/এসইও অডিট", matches: "চাকরি ম্যাচ", export: "সিভি রপ্তানি",
    topProfiles: "সেরা প্রোফাইল", topProfilesSub: "বাংলাদেশের সবচেয়ে ফলো করা LinkedIn ভয়েস — দেখুন তারা কীভাবে হেডলাইন, About আর অভিজ্ঞতা লেখে।",
    followOnLinkedIn: "LinkedIn-এ দেখুন", all: "সব",
    profile: "আপনার প্রোফাইল", headline: "শিরোনাম", about: "সম্পর্কে", experience: "অভিজ্ঞতা",
    skills: "দক্ষতা", noProfile: "পার্স করা প্রোফাইল দেখতে আপনার LinkedIn PDF আপলোড করুন (More > Save to PDF)।",
    uploadFailed: "আপলোড ব্যর্থ হয়েছে। ফাইলটি দেখে আবার চেষ্টা করুন।",
    dbMissing: "আপলোড ব্যর্থ — ডাটাবেস এখনও সেট করা হয়নি।",
    exportFailed: "রপ্তানি ব্যর্থ হয়েছে।", exporting: "আপনার সিভি তৈরি হচ্ছে...",
    suggestionsEmpty: "এখনও কোনো পরামর্শ নেই। দৈনিক পরামর্শের জন্য OpenAI কী লাগবে — OPENAI_API_KEY সেট করুন।",
    matchesEmpty: "এখনও কোনো চাকরি ম্যাচ নেই। চাকরি আনতে JOB_BOARD_API_URL সেট করুন।",
    auditScore: "প্রোফাইল স্কোর", auditEmpty: "অডিট দেখতে আগে আপনার প্রোফাইল আপলোড করুন।",
    jobsNote: "শুধু জব-বোর্ড API — LinkedIn স্ক্র্যাপিং নয়।",
    tipsTitle: "যে তিনটি জিনিস প্রোফাইলকে আলাদা করে",
    tip1Title: "প্রমাণসহ হেডলাইন", tip1: "ভূমিকা + বিশেষত্ব + একটি ফলাফল, যেমন \"IT Administrator · Network & Security · 99.9% uptime\"।",
    tip2Title: "গল্প বলা About", tip2: "৮০+ অক্ষর: আপনি কী করেন, কাকে সাহায্য করেন, আর একটি সংখ্যা যা প্রমাণ করে।",
    tip3Title: "চাকরির সাথে মিলে এমন দক্ষতা", tip3: "কমপক্ষে ৫টি আসল দক্ষতা — যা রিক্রুটাররা আসলেই খোঁজে।",
    scoreLabel: "স্কোর", skillsLabel: "দক্ষতা", experienceLabel: "চাকরি",
  }
} as const;

const navItems: { key: View; label: keyof (typeof copy)["en"] }[] = [
  { key: "upload", label: "upload" },
  { key: "top-profiles", label: "topProfiles" },
  { key: "suggestions", label: "suggestions" },
  { key: "audit", label: "audit" },
  { key: "matches", label: "matches" },
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#4f46e5,#9333ea)",
  "linear-gradient(135deg,#0ea5e9,#22c55e)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
  "linear-gradient(135deg,#0891b2,#6366f1)",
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
  const [topCategory, setTopCategory] = useState<TopCategory | "all">("all");
  const t = copy[lang];

  // Load the saved profile on mount so it survives a page refresh.
  useEffect(() => {
    fetch("/api/profile")
      .then((response) => response.json())
      .then((data) => {
        const p = (data as { profile?: Profile | null }).profile;
        if (p) {
          setProfile(p);
          setUserId(p.user_id ?? "");
        }
      })
      .catch(() => {});
  }, []);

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

  const shownTop = topCategory === "all" ? TOP_PROFILES : TOP_PROFILES.filter((p) => p.category === topCategory);

  return (
    <main style={{ minHeight: "100vh", fontFamily: "system-ui, -apple-system, sans-serif", background: "#f3f5fb", color: "#172033" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp .45s ease both; }
        .nav-pill { transition: all .18s ease; }
        .nav-pill:hover { transform: translateY(-1px); }
        .top-card { transition: transform .18s ease, box-shadow .18s ease; }
        .top-card:hover { transform: translateY(-4px); box-shadow: 0 16px 36px rgba(13,27,46,.14); }
        .btn-primary { transition: transform .15s ease, box-shadow .15s ease; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(79,70,229,.35); }
        .dropzone { transition: border-color .18s ease, background .18s ease; }
        .dropzone:hover { border-color: #818cf8; background: rgba(79,70,229,.06); }
      `}</style>

      <header style={{ background: "linear-gradient(135deg,#0d1b2e 0%,#1d2f6e 48%,#6d28d9 100%)", color: "white", padding: "20px 20px 28px" }}>
        <div style={{ maxWidth: 1024, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg,#fbbf24,#f97316)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20, color: "#0d1b2e" }}>C</span>
              <strong style={{ fontSize: 19, letterSpacing: ".2px" }}>Career Co-pilot</strong>
            </div>
            <button onClick={() => setLang(lang === "en" ? "bn" : "en")} style={{ background: "rgba(255,255,255,.14)", color: "white", border: "1px solid rgba(255,255,255,.35)", borderRadius: 999, padding: "7px 14px", fontWeight: 600, cursor: "pointer" }}>{lang === "en" ? "বাংলা" : "English"}</button>
          </div>
          <p style={{ margin: "18px 0 0", color: "#c7d2fe", fontSize: 14 }}>{t.tagline}</p>
        </div>
      </header>

      <nav style={{ maxWidth: 1024, margin: "-14px auto 0", padding: "0 16px", display: "flex", gap: 8, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
        {navItems.map(({ key, label }) => (
          <button key={key} onClick={() => goTo(key)} className="nav-pill" style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #e2e8f0", background: view === key ? "#0d1b2e" : "white", color: view === key ? "white" : "#334155", fontWeight: view === key ? 700 : 500, cursor: "pointer", boxShadow: view === key ? "0 6px 16px rgba(13,27,46,.25)" : "0 2px 8px rgba(13,27,46,.06)" }}>{t[label]}</button>
        ))}
      </nav>

      <section style={{ maxWidth: 1024, margin: "20px auto 32px", padding: "0 16px" }}>
        {view === "upload" && <div className="fade-up">
          <div style={{ background: "linear-gradient(135deg,#1e1b4b,#312e81 55%,#4c1d95)", borderRadius: 20, padding: 28, color: "white", boxShadow: "0 16px 40px rgba(49,46,129,.35)" }}>
            <h1 style={{ margin: "0 0 10px", fontSize: 28, lineHeight: 1.25 }}>{t.heroTitle}</h1>
            <p style={{ margin: 0, color: "#c7d2fe", fontSize: 15, lineHeight: 1.6, maxWidth: 640 }}>{t.heroSub}</p>
            <label className="dropzone" style={{ display: "block", marginTop: 22, border: "2px dashed rgba(255,255,255,.5)", borderRadius: 14, padding: "22px 18px", textAlign: "center", cursor: "pointer", background: "rgba(255,255,255,.06)" }}>
              <span style={{ display: "inline-block", background: "#fbbf24", color: "#0d1b2e", borderRadius: 999, padding: "10px 20px", fontWeight: 800 }}>{processing ? t.processing : t.uploadButton}</span>
              <span style={{ display: "block", marginTop: 10, fontSize: 13, color: "#c7d2fe" }}>{t.dropHint}</span>
              <input aria-label={t.chooseFile} type="file" accept="application/pdf" style={{ display: "none" }} onChange={(event) => event.target.files?.[0] && void handleUpload(event.target.files[0])} />
            </label>
          </div>

          {error && <p style={{ color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 12, marginTop: 16 }}>{error}</p>}
          {!profile && !processing && <p style={{ color: "#64748b", marginTop: 20 }}>{t.noProfile}</p>}

          {profile && <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
              {[
                { label: t.scoreLabel, value: `${score}%` },
                { label: t.skillsLabel, value: String(profile.skills.length) },
                { label: t.experienceLabel, value: String(profile.experience.length) },
              ].map((s) => (
                <div key={s.label} style={{ flex: "1 1 120px", background: "white", borderRadius: 14, padding: "14px 18px", boxShadow: "0 4px 14px rgba(13,27,46,.06)" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e" }}>{s.value}</div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 10px 30px rgba(13,27,46,.08)" }}>
              <p style={{ color: "#15803d", fontWeight: 700, margin: "0 0 16px" }}>✓ {t.ready}</p>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <span style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#9333ea)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, flexShrink: 0 }}>{profile.name ? initials(profile.name) : "?"}</span>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22 }}>{profile.name}</h2>
                  {profile.headline && <p style={{ margin: "4px 0 0", color: "#475569" }}>{profile.headline}</p>}
                </div>
              </div>
              {profile.about && <>
                <h3 style={{ margin: "22px 0 8px", fontSize: 15, textTransform: "uppercase", letterSpacing: ".6px", color: "#64748b" }}>{t.about}</h3>
                <p style={{ margin: 0, lineHeight: 1.7, color: "#334155" }}>{profile.about}</p>
              </>}
              {profile.experience.length > 0 && <>
                <h3 style={{ margin: "22px 0 8px", fontSize: 15, textTransform: "uppercase", letterSpacing: ".6px", color: "#64748b" }}>{t.experience}</h3>
                <div style={{ borderLeft: "3px solid #e0e7ff", marginLeft: 6, paddingLeft: 18 }}>
                  {profile.experience.map((item, i) => (
                    <div key={i} style={{ position: "relative", paddingBottom: 14 }}>
                      <span style={{ position: "absolute", left: -25, top: 4, width: 11, height: 11, borderRadius: "50%", background: "#fbbf24", border: "2px solid white", boxShadow: "0 0 0 2px #e0e7ff" }} />
                      <span style={{ fontWeight: 600 }}>{item.title}</span>
                    </div>
                  ))}
                </div>
              </>}
              {profile.skills.length > 0 && <>
                <h3 style={{ margin: "8px 0 10px", fontSize: 15, textTransform: "uppercase", letterSpacing: ".6px", color: "#64748b" }}>{t.skills}</h3>
                <p style={{ margin: 0 }}>{profile.skills.map((skill, i) => <span key={skill} style={{ display: "inline-block", background: i % 2 === 0 ? "#eef2ff" : "#fdf2f8", border: "1px solid #e0e7ff", borderRadius: 999, padding: "6px 12px", margin: "0 6px 8px 0", fontSize: 13, fontWeight: 600, color: "#3730a3" }}>{skill}</span>)}</p>
              </>}
              <button onClick={() => void exportCv()} disabled={exporting} className="btn-primary" style={{ marginTop: 18, background: "linear-gradient(135deg,#4f46e5,#9333ea)", color: "white", border: "none", borderRadius: 999, padding: "12px 24px", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>{exporting ? t.exporting : `⬇ ${t.export}`}</button>
            </div>
          </div>}

          <div style={{ marginTop: 24 }}>
            <h2 style={{ fontSize: 19, margin: "0 0 12px" }}>{t.tipsTitle}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
              {[
                { title: t.tip1Title, body: t.tip1, icon: "🎯" },
                { title: t.tip2Title, body: t.tip2, icon: "✍️" },
                { title: t.tip3Title, body: t.tip3, icon: "🛠️" },
              ].map((tip) => (
                <div key={tip.title} style={{ background: "white", borderRadius: 16, padding: 18, boxShadow: "0 4px 14px rgba(13,27,46,.06)" }}>
                  <div style={{ fontSize: 24 }}>{tip.icon}</div>
                  <h3 style={{ margin: "10px 0 6px", fontSize: 16 }}>{tip.title}</h3>
                  <p style={{ margin: 0, color: "#64748b", fontSize: 14, lineHeight: 1.6 }}>{tip.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>}

        {view === "top-profiles" && <div className="fade-up">
          <h1 style={{ margin: "4px 0 6px", fontSize: 26 }}>{t.topProfiles}</h1>
          <p style={{ color: "#64748b", margin: "0 0 18px", lineHeight: 1.6 }}>{t.topProfilesSub}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {TOP_CATEGORIES.map((cat) => (
              <button key={cat.key} onClick={() => setTopCategory(cat.key)} className="nav-pill" style={{ padding: "8px 16px", borderRadius: 999, border: "1px solid #e2e8f0", background: topCategory === cat.key ? "#4f46e5" : "white", color: topCategory === cat.key ? "white" : "#334155", fontWeight: topCategory === cat.key ? 700 : 500, cursor: "pointer" }}>{cat.key === "all" ? t.all : cat.label}</button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
            {shownTop.map((p, i) => (
              <article key={p.name} className="top-card" style={{ background: "white", borderRadius: 18, padding: 20, boxShadow: "0 6px 20px rgba(13,27,46,.07)" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ width: 52, height: 52, borderRadius: "50%", background: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length], color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18, flexShrink: 0 }}>{initials(p.name)}</span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>{p.name}</h3>
                    <p style={{ margin: "3px 0 0", fontSize: 13, color: "#64748b", lineHeight: 1.4 }}>{p.role}</p>
                  </div>
                </div>
                <p style={{ margin: "14px 0 16px", fontSize: 14, lineHeight: 1.6, color: "#334155" }}>{p.why}</p>
                <a href={p.url} target="_blank" rel="noreferrer" style={{ display: "inline-block", background: "#0a66c2", color: "white", borderRadius: 999, padding: "9px 18px", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>in {t.followOnLinkedIn}</a>
              </article>
            ))}
          </div>
        </div>}

        {view === "suggestions" && <div className="fade-up" style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 10px 30px rgba(13,27,46,.08)" }}>
          <h1 style={{ marginTop: 0 }}>{t.suggestions}</h1>
          <button onClick={() => void loadSuggestions()} style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #d7dce6", background: "white", cursor: "pointer", fontWeight: 600 }}>{t.getSuggestions}</button>
          {suggestionsLoaded && suggestions.length === 0 && <p style={{ color: "#64748b" }}>{t.suggestionsEmpty}</p>}
          {suggestions.map((s) => (
            <article key={s.id} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 14, marginTop: 12, background: "#f8fafc" }}>
              <small style={{ color: "#64748b", fontWeight: 600 }}>{s.type} · {s.status}</small>
              <p style={{ margin: "6px 0 0", lineHeight: 1.6 }}>{typeof s.content === "string" ? s.content : (s.content?.content ?? "")}</p>
            </article>
          ))}
        </div>}

        {view === "audit" && <div className="fade-up" style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 10px 30px rgba(13,27,46,.08)" }}>
          <h1 style={{ marginTop: 0 }}>{t.audit}</h1>
          {!profile && <p style={{ color: "#64748b" }}>{t.auditEmpty}</p>}
          {profile && <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="58" fill="none" stroke="#e5e7eb" strokeWidth="12" />
              <circle cx="70" cy="70" r="58" fill="none" stroke="url(#scoreGrad)" strokeWidth="12" strokeLinecap="round" strokeDasharray={2 * Math.PI * 58} strokeDashoffset={2 * Math.PI * 58 * (1 - score / 100)} transform="rotate(-90 70 70)" />
              <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4f46e5" /><stop offset="100%" stopColor="#9333ea" /></linearGradient></defs>
              <text x="70" y="66" textAnchor="middle" fontSize="30" fontWeight="800" fill="#0d1b2e">{score}%</text>
              <text x="70" y="88" textAnchor="middle" fontSize="12" fill="#64748b">{t.auditScore}</text>
            </svg>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", flex: "1 1 240px" }}>
              {checks.map((c) => (
                <li key={c.label} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <span style={{ width: 26, height: 26, borderRadius: "50%", background: c.pass ? "#dcfce7" : "#f1f5f9", color: c.pass ? "#15803d" : "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>{c.pass ? "✓" : "•"}</span>
                  <span style={{ fontWeight: c.pass ? 600 : 400 }}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>}
        </div>}

        {view === "matches" && <div className="fade-up" style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 10px 30px rgba(13,27,46,.08)" }}>
          <h1 style={{ marginTop: 0 }}>{t.matches}</h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>{t.jobsNote}</p>
          {matchesLoaded && matches.length === 0 && <p style={{ color: "#64748b" }}>{jobsNote || t.matchesEmpty}</p>}
          {matches.map((m, i) => (
            <article key={i} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 14, marginTop: 12, background: "#f8fafc" }}>
              <strong>{m.title}</strong>{m.company ? ` — ${m.company}` : ""}
              {m.url && <div><a href={m.url} target="_blank" rel="noreferrer">{m.url}</a></div>}
            </article>
          ))}
        </div>}
      </section>
    </main>
  );
}

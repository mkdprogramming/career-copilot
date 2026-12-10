"use client";

import { useState } from "react";

const copy = {
  en: {
    upload: "Upload Profile", uploadButton: "Upload", chooseFile: "Choose file",
    processing: "Processing your profile...", ready: "Your results are ready", suggestions: "Today's Suggestions",
    getSuggestions: "Get suggestions", audit: "Profile/SEO Audit", matches: "Job Matches", export: "Export CV"
  },
  bn: {
    upload: "প্রোফাইল আপলোড", uploadButton: "আপলোড", chooseFile: "ফাইল বেছে নিন",
    processing: "আপনার প্রোফাইল প্রসেস করা হচ্ছে...", ready: "আপনার ফলাফল প্রস্তুত", suggestions: "আজকের পরামর্শ",
    getSuggestions: "পরামর্শ নিন", audit: "প্রোফাইল/এসইও অডিট", matches: "চাকরি ম্যাচ", export: "সিভি রপ্তানি"
  }
} as const;

export default function Dashboard({ initialView }: { initialView: string }) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  const [view, setView] = useState(initialView);
  const [processing, setProcessing] = useState(false);
  const [ready, setReady] = useState(false);
  const t = copy[lang];

  async function handleUpload(file: File) {
    setProcessing(true);
    setReady(false);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/profile/upload", { method: "POST", body: form });
    setProcessing(false);
    setReady(response.ok);
  }

  return (
    <main style={{ minHeight: "100vh", fontFamily: "system-ui", background: "#f6f7fb", color: "#172033" }}>
      <header style={{ display: "flex", justifyContent: "space-between", padding: 20, background: "white", borderBottom: "1px solid #e5e7eb" }}>
        <strong>Career Co-pilot</strong>
        <button onClick={() => setLang(lang === "en" ? "bn" : "en")}>{lang === "en" ? "বাংলা" : "English"}</button>
      </header>
      <nav style={{ display: "flex", gap: 8, padding: 16 }}>
        {([["upload", t.upload], ["suggestions", t.suggestions], ["audit", t.audit], ["matches", t.matches]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setView(key)}>{label}</button>
        ))}
      </nav>
      <section style={{ margin: 16, padding: 24, borderRadius: 12, background: "white" }}>
        {view === "upload" && <>
          <h1>{t.upload}</h1>
          <input aria-label={t.chooseFile} type="file" accept="application/pdf" onChange={(event) => event.target.files?.[0] && handleUpload(event.target.files[0])} />
          {processing && <p>{t.processing}</p>}
          {ready && <p>{t.ready}</p>}
        </>}
        {view === "suggestions" && <><h1>{t.suggestions}</h1><button>{t.getSuggestions}</button></>}
        {view === "audit" && <h1>{t.audit}</h1>}
        {view === "matches" && <h1>{t.matches}</h1>}
      </section>
    </main>
  );
}

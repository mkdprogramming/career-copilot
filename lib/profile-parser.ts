// Parses text extracted from a LinkedIn "Save to PDF" export or a standard CV PDF.
// LinkedIn PDFs use About / Experience / Skills / Education headings; CVs often
// use Summary instead of About and put dates/locations inside Experience.

const KNOWN_HEADINGS = [
  "about", "summary", "profile",
  "experience", "work experience",
  "skills", "core skills", "technical skills", "key skills",
  "education",
  "certifications", "certifications & training", "certification",
  "key achievements", "achievements",
  "interests", "languages", "projects",
];

const DATE_LINE = /^\d{2}\/\d{4}\s*[–—-]|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\s*[-–—]/i;
const LOCATION_LINE = /, (dhaka|bangladesh|chattogram|chittagong|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh)[, .]*$/i;

export function parseLinkedInPdfText(text: string) {
  const clean = text.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  const line = clean.split("\n").map((part) => part.trim()).filter(Boolean);
  const name = line[0] ?? null;
  const headline = line.length > 1 ? line[1] : null;

  // Lines from the first matching heading until the next known section heading.
  const section = (headings: string[]) => {
    const start = line.findIndex((part) => headings.includes(part.toLowerCase()));
    if (start < 0) return [];
    let end = line.length;
    for (let i = start + 1; i < line.length; i++) {
      if (KNOWN_HEADINGS.includes(line[i].toLowerCase())) { end = i; break; }
    }
    return line.slice(start + 1, end);
  };

  const aboutLines = section(["about", "summary", "profile"]);
  const experienceLines = section(["experience", "work experience"]);
  const skillsLines = section(["skills", "core skills", "technical skills", "key skills"]);

  // Skills: split comma/bullet lists and merged columns (e.g. "NetworkingTCP/IP").
  // Words with a genuine internal capital (MikroTik, DevOps...) are protected
  // from splitting; known acronyms glued to the next word are split apart.
  // Sentence fragments, dates, headings and duplicates are dropped.
  const PROTECTED = ["MikroTik", "DevOps", "GitHub", "JavaScript", "TypeScript", "LinkedIn", "WordPress", "WooCommerce", "PowerPoint", "PowerBI", "macOS", "iOS"];
  const ACRONYM = /\b(TCP|IP|LAN|WAN|VPN|ERP|AWS|DNS|HTTP|HTTPS|API|SQL|CRM|HR|IT|AI|CCNA)(?=[A-Z])/g;
  const protect = (s: string) => {
    let out = s;
    PROTECTED.forEach((word, i) => { out = out.split(word).join(`\u0001${i}\u0001`); });
    return out;
  };
  const restore = (s: string) => {
    let out = s;
    PROTECTED.forEach((word, i) => { out = out.split(`\u0001${i}\u0001`).join(word); });
    return out;
  };
  const balancedParens = (s: string) => (s.match(/\(/g) ?? []).length === (s.match(/\)/g) ?? []).length;
  const skills = skillsLines
    .slice(0, 12)
    .map((item) => protect(item).replace(/([a-z])([A-Z])/g, "$1\n$2").replace(/([a-z])(\u0001)/g, "$1\n$2").replace(ACRONYM, "$1\n"))
    .join("\n")
    .split(/[,•\n|]/)
    .map((item) => restore(item).trim().replace(/^[•\-–—\s]+/, ""))
    .filter((item) => item.length > 1 && item.length <= 60 && !item.endsWith(".") && !/\d{2}\/\d{4}/.test(item) && balancedParens(item) && !(/^[a-z]/.test(item) && item.includes(" ")) && item !== item.toLowerCase() && !KNOWN_HEADINGS.includes(item.toLowerCase()))
    .filter((item, index, arr) => arr.indexOf(item) === index)
    .slice(0, 30);

  // Experience: group into jobs. A date line either starts a new job (CV order:
  // date, location, title, company) or belongs to the job just seen (LinkedIn
  // order: title, company, date, location). Locations, bullet achievements and
  // wrapped bullet continuations (sentence fragments ending with ".") are
  // skipped; a new title after a complete job starts the next job.
  const experience: { title: string }[] = [];
  let current = { date: "", title: "", company: "", hasDate: false, active: false };
  const flush = () => {
    if (current.active && current.title) {
      experience.push({ title: [current.title, current.company, current.date].filter(Boolean).join(" — ") });
    }
    current = { date: "", title: "", company: "", hasDate: false, active: false };
  };
  for (const raw of experienceLines) {
    const part = raw.trim();
    if (!part || part === "●" || part === "•" || part.startsWith("•") || part.startsWith("●")) continue;
    if (DATE_LINE.test(part)) {
      if (current.active && current.title && !current.hasDate) {
        current.date = part;
        current.hasDate = true;
        continue;
      }
      flush();
      current = { date: part, title: "", company: "", hasDate: true, active: true };
      continue;
    }
    if (LOCATION_LINE.test(part)) continue;
    const looksLikeSentence = part.endsWith(".") || /^[a-z]/.test(part);
    if (current.active && current.title && current.company && current.hasDate) {
      if (looksLikeSentence || part.length > 60) continue; // wrapped achievement line
      flush();
      current = { date: "", title: part, company: "", hasDate: false, active: true };
      continue;
    }
    if (!current.active) current.active = true;
    if (!current.title) {
      if (looksLikeSentence) continue;
      current.title = part;
      continue;
    }
    if (!current.company) {
      if (looksLikeSentence) continue;
      current.company = part;
      continue;
    }
    // Remaining lines are achievements — not part of the title.
  }
  flush();

  return {
    name,
    headline,
    about: aboutLines.join("\n") || null,
    experience,
    skills,
    rawText: clean
  };
}

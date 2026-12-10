// Job-description matching: scores an uploaded profile against a pasted JD
// with transparent keyword matching (no AI key needed). HR reads the score
// the same way — the breakdown shows exactly which skills match, which are
// missing, and what to improve. Candidates can be sorted by this score.

export type ProfileInput = {
  headline: string | null;
  about: string | null;
  skills: string[];
  experience: { title: string }[];
};

export type MatchBreakdown = { label: string; points: number; max: number; detail: string };

export type MatchResult = {
  score: number;
  jdSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  breakdown: MatchBreakdown[];
  suggestions: string[];
};

const SKILL_VOCABULARY: string[] = [
  // IT & Networking
  "CCNA", "MikroTik", "TCP/IP", "LAN", "WAN", "VPN", "Network Security", "Cyber Security",
  "Firewall", "AWS", "Azure", "Google Cloud", "Linux", "Windows Server", "Active Directory",
  "DNS", "DHCP", "Virtualization", "VMware", "Docker", "Kubernetes", "DevOps", "CI/CD",
  "Python", "JavaScript", "TypeScript", "React", "Node.js", "SQL", "MySQL", "PostgreSQL",
  "MongoDB", "Git", "Jira", "ERP", "IT Support", "Troubleshooting", "Incident Management",
  "Change Management", "IT Operations", "System Administration", "Help Desk", "Data Backup",
  "Disaster Recovery", "Microsoft 365", "Office 365",
  // Marketing
  "SEO", "SEM", "Google Ads", "Meta Ads", "Facebook Ads", "Content Marketing",
  "Social Media Marketing", "Email Marketing", "Marketing Automation", "Google Analytics",
  "Data Analysis", "Brand Management", "Digital Marketing", "Performance Marketing",
  "Influencer Marketing", "Copywriting", "Lead Generation", "CRM", "HubSpot", "WordPress",
  "E-commerce", "F-commerce",
  // Data & AI
  "Machine Learning", "Deep Learning", "Data Science", "TensorFlow", "PyTorch", "NLP",
  "Computer Vision", "Statistics", "Power BI", "Tableau", "Excel",
  // Product, PM & HR
  "Project Management", "Agile", "Scrum", "Product Management", "Roadmapping",
  "Stakeholder Management", "Recruitment", "Talent Acquisition", "HR Management",
  "Employee Engagement", "Training", "Leadership", "Communication", "Team Management",
  "Budget Management",
];

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim();
}

function includesWord(haystack: string, needle: string): boolean {
  return ` ${haystack} `.includes(` ${needle} `);
}

export function analyzeMatch(jd: string, profile: ProfileInput): MatchResult {
  const jdNorm = norm(jd);
  const jdSkills = SKILL_VOCABULARY.filter((skill) => includesWord(jdNorm, norm(skill)));
  const profileSkillNorm = profile.skills.map((s) => norm(s));
  const matchedSkills = jdSkills.filter((s) =>
    profileSkillNorm.some((ps) => ps === norm(s) || ps.includes(norm(s)) || norm(s).includes(ps))
  );
  const missingSkills = jdSkills.filter((s) => !matchedSkills.includes(s));

  const expText = norm(profile.experience.map((e) => e.title).join(" "));
  const headlineText = norm(profile.headline ?? "");
  const aboutText = norm(profile.about ?? "");

  const skillScore = jdSkills.length ? Math.round((matchedSkills.length / jdSkills.length) * 50) : 25;
  const expHits = jdSkills.filter((s) => includesWord(expText, norm(s))).length;
  const expScore = jdSkills.length
    ? Math.round(Math.min(1, expHits / Math.max(1, Math.min(jdSkills.length, 5))) * 25)
    : 12;
  const headlineHits = jdSkills.filter((s) => includesWord(headlineText, norm(s))).length;
  const headlineScore = jdSkills.length ? Math.round(Math.min(1, headlineHits / 2) * 15) : 7;
  const aboutHits = jdSkills.filter((s) => includesWord(aboutText, norm(s))).length;
  const aboutScore = jdSkills.length ? Math.round(Math.min(1, aboutHits / 3) * 10) : 5;
  const score = Math.min(100, skillScore + expScore + headlineScore + aboutScore);

  const suggestions: string[] = [];
  missingSkills.slice(0, 5).forEach((s) =>
    suggestions.push(`Add "${s}" to your Skills — this job description asks for it.`)
  );
  if (jdSkills.length > 0 && headlineHits === 0) {
    suggestions.push(
      `Put a top keyword from this JD — e.g. "${jdSkills[0]}" — in your headline so recruiters see the match at a glance.`
    );
  }
  if ((profile.about ?? "").length < 80) {
    suggestions.push("Expand your About to 80+ characters and mention one result with a number.");
  }
  if (jdSkills.length > 0 && missingSkills.length === 0) {
    suggestions.push(
      "Strong match — every skill in this JD is already on your CV. Tailor your About with the JD's top keywords to stand out."
    );
  }
  if (jdSkills.length === 0) {
    suggestions.push("No common skills were found in this job description — try pasting the full JD text.");
  }

  return {
    score,
    jdSkills,
    matchedSkills,
    missingSkills,
    breakdown: [
      { label: "Skills match", points: skillScore, max: 50, detail: `${matchedSkills.length} of ${jdSkills.length} JD skills found on your CV` },
      { label: "Experience relevance", points: expScore, max: 25, detail: `${expHits} JD skill${expHits === 1 ? "" : "s"} appear in your job titles` },
      { label: "Headline match", points: headlineScore, max: 15, detail: `${headlineHits} JD skill${headlineHits === 1 ? "" : "s"} in your headline` },
      { label: "About match", points: aboutScore, max: 10, detail: `${aboutHits} JD skill${aboutHits === 1 ? "" : "s"} mentioned in your About` },
    ],
    suggestions,
  };
}

export function verdictFor(score: number): { label: string; text: string; color: string } {
  if (score >= 70) return { label: "Strong match — shortlist", text: "This candidate fits the job well. Shortlist them.", color: "#15803d" };
  if (score >= 40) return { label: "Partial match — review", text: "Some fit, some gaps. Review the missing skills before deciding.", color: "#b45309" };
  return { label: "Weak match — likely not a fit", text: "Most of the JD's skills are missing. Probably not a fit for this role.", color: "#b91c1c" };
}

export const SAMPLE_JDS: { title: string; text: string }[] = [
  {
    title: "IT Administrator",
    text: `IT Administrator — Astha IT, Dhaka
We are looking for an IT Administrator to manage our network infrastructure and support 120+ users.
Requirements: CCNA, TCP/IP, LAN & WAN, VPN, Cyber Security, Windows Server, Active Directory, AWS, Virtualization, IT Support, Troubleshooting, Incident Management, Jira, DNS, Firewall.
Responsibilities: maintain secure VPN and IP-based networks, manage change and incident tickets, coordinate vendors, deliver IT training to staff, ensure 99.9% uptime.`,
  },
  {
    title: "Digital Marketing Executive",
    text: `Digital Marketing Executive — Dhaka
We are hiring a Digital Marketing Executive to grow our brand online.
Requirements: SEO, Google Ads, Meta Ads, Facebook Ads, Content Marketing, Social Media Marketing, Google Analytics, Email Marketing, Lead Generation, Copywriting, Digital Marketing, Performance Marketing, CRM.
Responsibilities: run paid campaigns, optimize landing pages, track performance in Google Analytics, build email funnels, grow social channels.`,
  },
];

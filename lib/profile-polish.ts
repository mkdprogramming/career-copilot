// Profile polish: rule-based suggestions that make a LinkedIn profile
// stronger — headline rewrites, About fixes, experience and skills gaps.
// Built from the parsed profile itself, so it works with no AI key.

export type PolishSuggestion = {
  section: string;
  title: string;
  detail: string;
  example?: string;
};

type ProfileLike = {
  headline: string | null;
  about: string | null;
  skills: string[];
  experience: { title: string }[];
};

function numbersIn(text: string): string[] {
  return Array.from(new Set(text.match(/\d+(?:\.\d+)?\s*(?:%|\+|crore|users|tickets|employees)?/gi) ?? []));
}

export function generatePolish(profile: ProfileLike): PolishSuggestion[] {
  const out: PolishSuggestion[] = [];
  const headline = profile.headline ?? "";
  const about = profile.about ?? "";
  const skills = profile.skills;
  const firstJob = profile.experience[0]?.title ?? "";
  const jobTitle = firstJob.split("—")[0]?.trim() ?? "";
  const topSkills = skills.slice(0, 2);
  const nums = numbersIn(about);
  const proof = nums[0] ? ` — ${nums[0]} result` : "";

  // --- Headline ---
  if (!headline.trim()) {
    out.push({
      section: "Headline",
      title: "Add a headline — it is the first thing recruiters read",
      detail: "Write role | top skill | top skill | one result, so your value is clear in one line.",
      example: `${jobTitle || "Your role"} | ${topSkills.join(" | ") || "Your top skills"}${proof}`,
    });
  } else {
    if (!headline.includes("|")) {
      out.push({
        section: "Headline",
        title: "Split your headline with | so it scans in one second",
        detail: "Recruiters spend ~6 seconds on a profile. Separators make each strength stand out.",
        example: `${jobTitle || headline} | ${topSkills.join(" | ") || "Top skill"}${proof}`,
      });
    }
    if (!/\d/.test(headline)) {
      out.push({
        section: "Headline",
        title: "Add one number to your headline",
        detail: `A number proves impact. ${nums.length ? `Your About already mentions ${nums.slice(0, 3).join(", ")} — put one in the headline.` : "For example: years of experience, users supported, or tickets handled."}`,
        example: `${headline} | ${nums[0] ?? "6+ years"} experience`,
      });
    }
    const words = headline.split(/\s+/).length;
    if (words > 18) {
      out.push({
        section: "Headline",
        title: "Shorten your headline to under 15 words",
        detail: "Long headlines get cut off on mobile. Keep the role, two skills and one result.",
      });
    }
  }

  // --- About ---
  if (!about.trim()) {
    out.push({
      section: "About",
      title: "Write an About section — profiles with one get far more views",
      detail: "Three lines are enough: what you do, your best result with a number, and what you want next.",
      example: `${jobTitle || "IT professional"} with ${nums[0] ?? "6+"} years of experience. I ${"help teams run reliable systems and train people to use them well."}`,
    });
  } else {
    if (about.length < 300) {
      out.push({
        section: "About",
        title: "Expand your About to 3–4 lines",
        detail: `Yours is ${about.length} characters. Add one sentence with a measurable result — for example the ${nums[0] ?? "25%"} improvement you mention in your CV.`,
      });
    }
    if (!/\d/.test(about)) {
      out.push({
        section: "About",
        title: "Put a number in your About",
        detail: "Results with numbers (users supported, tickets handled, % improved) make an About believable.",
      });
    }
    if (!/open to|looking for|available/i.test(about)) {
      out.push({
        section: "About",
        title: "End your About with one line about what you want next",
        detail: "For example: “Open to IT leadership roles where I can improve systems and train teams.” Only add this if it is true for you.",
      });
    }
  }

  // --- Experience ---
  if (profile.experience.length === 0) {
    out.push({
      section: "Experience",
      title: "Add at least one job to Experience",
      detail: "A profile with no Experience looks incomplete to recruiters and to LinkedIn search.",
    });
  } else {
    out.push({
      section: "Experience",
      title: "Start each job's first bullet with a verb + a number",
      detail: `You already have strong numbers (${nums.slice(0, 4).join(", ") || "add some"}). Put the biggest one in the first line of each role so it shows in search previews.`,
      example: "Led projects that improved service delivery by 25% across IT operations.",
    });
  }

  // --- Skills ---
  if (skills.length < 10) {
    out.push({
      section: "Skills",
      title: `Add more skills — you have ${skills.length}, aim for 15+`,
      detail: "LinkedIn search matches on skills. Add the tools you actually use every week.",
    });
  }
  const has = (s: string) => skills.some((x) => x.toLowerCase().includes(s.toLowerCase()));
  if (has("ccna") || has("network")) {
    const missing = ["Windows Server", "Active Directory", "DNS"].filter((s) => !has(s));
    if (missing.length) {
      out.push({
        section: "Skills",
        title: "Skills that pair with your networking profile",
        detail: `Recruiters searching for network roles also look for: ${missing.join(", ")}. Add the ones you really use.`,
      });
    }
  }
  if (has("seo") || has("marketing")) {
    const missing = ["Google Analytics", "Meta Ads", "Email Marketing"].filter((s) => !has(s));
    if (missing.length) {
      out.push({
        section: "Skills",
        title: "Skills that pair with your marketing profile",
        detail: `Recruiters searching for marketing roles also look for: ${missing.join(", ")}. Add the ones you really use.`,
      });
    }
  }

  // --- General ---
  out.push({
    section: "General",
    title: "Use a custom LinkedIn URL",
    detail: "Change linkedin.com/in/your-name to a short version of your name — it looks professional on a CV and is easy to share.",
  });
  out.push({
    section: "General",
    title: "Add a Featured section",
    detail: "Pin your best post, project or certificate at the top of your profile so visitors see proof before they scroll.",
  });
  out.push({
    section: "General",
    title: "Ask 2–3 colleagues for recommendations",
    detail: "One short recommendation from a manager or teammate is worth more than ten skill endorsements.",
  });

  return out;
}

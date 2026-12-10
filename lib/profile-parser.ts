export function parseLinkedInPdfText(text: string) {
  const clean = text.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  const line = clean.split("\n").map((part) => part.trim()).filter(Boolean);
  const name = line[0] ?? null;

  const section = (heading: string, nextHeading?: string) => {
    const start = line.findIndex((part) => part.toLowerCase() === heading.toLowerCase());
    if (start < 0) return [];
    const end = nextHeading
      ? line.findIndex((part, index) => index > start && part.toLowerCase() === nextHeading.toLowerCase())
      : line.length;
    return line.slice(start + 1, end < 0 ? line.length : end);
  };

  const experienceLines = section("Experience", "Skills");
  const skills = section("Skills", "Education")
    .join("\n")
    .split(/[,•\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 100);

  const aboutLines = section("About", "Experience");
  const headline = line.length > 1 ? line[1] : null;

  return {
    name,
    headline,
    about: aboutLines.join("\n") || null,
    experience: experienceLines.map((title) => ({ title })),
    skills,
    rawText: clean
  };
}

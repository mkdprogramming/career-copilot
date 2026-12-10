// Curated Bangladeshi LinkedIn voices worth learning from, grouped by field.
// Direct profile URLs are used where verified; otherwise the link opens a
// LinkedIn people search for that name. Roles and "why follow" lines come
// from public lists (Favikon, NewInAsia, dmahasan, amanatmossalli) — no
// follower counts are claimed unless a source states them.

export type TopCategory = "it" | "marketing" | "brand";

export type TopProfile = {
  name: string;
  role: string;
  why: string;
  url: string;
  category: TopCategory;
};

const search = (name: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(name)}`;

export const TOP_CATEGORIES: { key: TopCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "it", label: "IT & Tech Leaders" },
  { key: "marketing", label: "Digital Marketing" },
  { key: "brand", label: "Brand & Growth" },
];

export const TOP_PROFILES: TopProfile[] = [
  // IT & Tech Leaders
  {
    name: "Rubaba Dowla",
    role: "Country Managing Director, Oracle Bangladesh, Nepal & Bhutan",
    why: "LinkedIn Top Voice, South Asia — ICT leadership, brand and corporate strategy.",
    url: search("Rubaba Dowla"),
    category: "it",
  },
  {
    name: "Sumit Saha",
    role: "Co-founder, Analyzen · Founder, Learn with Sumit",
    why: "Bangla web-development education — one of the most-followed tech educators in the country.",
    url: "https://www.linkedin.com/in/sumitanalyzen",
    category: "it",
  },
  {
    name: "Abdur Rakib",
    role: "COO, Programming Hero & Phitron",
    why: "6,500+ developers placed in tech jobs across 57 countries.",
    url: "https://www.linkedin.com/in/abdurrakib0/",
    category: "it",
  },
  {
    name: "Ershadul Hoque",
    role: "Founder & CEO, Riseup Labs",
    why: "Web systems, mobile apps and games — entrepreneurship and the BD tech ecosystem.",
    url: search("Ershadul Hoque Riseup Labs"),
    category: "it",
  },
  {
    name: "Ahmed Fahad",
    role: "Sr. VP & Head of Product, Pathao",
    why: "Product leadership at Bangladesh's leading tech platform.",
    url: search("Ahmed Fahad Pathao"),
    category: "it",
  },
  // Digital Marketing
  {
    name: "Muntasir Mahdi",
    role: "Digital marketing expert & author",
    why: "Mentored 35,000+ students in content, business and practical marketing.",
    url: search("Muntasir Mahdi"),
    category: "marketing",
  },
  {
    name: "Ridwan Hafiz",
    role: "Analyzen",
    why: "Early digital-agency leader — one of the pioneers of digital marketing in Bangladesh.",
    url: search("Ridwan Hafiz Analyzen"),
    category: "marketing",
  },
  {
    name: "Mahadi Hasan Sagor",
    role: "GEEKY Social",
    why: "F-commerce and performance marketing, plus hands-on training.",
    url: search("Mahadi Hasan Sagor"),
    category: "marketing",
  },
  {
    name: "Sadman Sadik",
    role: "Digital Marketing Instructor, 10 Minute School",
    why: "Practical digital-marketing lessons for beginners and freelancers.",
    url: search("Sadman Sadik"),
    category: "marketing",
  },
  {
    name: "Md Faruk Khan",
    role: "AI SEO Consultant & GEO Specialist",
    why: "Publishes dated, checkable SEO case studies — including a 15,440% traffic jump.",
    url: search("Md Faruk Khan SEO"),
    category: "marketing",
  },
  // Brand & Growth
  {
    name: "Ayman Sadiq",
    role: "Founder & CEO, 10 Minute School",
    why: "Built Bangladesh's largest online learning platform · Queen's Young Leader Award 2018.",
    url: "https://bd.linkedin.com/in/ayman-sadiq-bb249877",
    category: "brand",
  },
  {
    name: "Farhana Akter",
    role: "Head of Program & Partnerships, Dotlines Bangladesh",
    why: "ICT and youth mentorship — a 300,000+ member LinkedIn community.",
    url: search("Farhana Akter Dotlines"),
    category: "brand",
  },
  {
    name: "Ishtiaque Shahriar",
    role: "bKash",
    why: "Brand-side digital marketing at Bangladesh's biggest mobile-finance brand.",
    url: search("Ishtiaque Shahriar bKash"),
    category: "brand",
  },
  {
    name: "Munaf Mojib Chowdhury",
    role: "Axentec PLC",
    why: "Brand and communication leadership in the corporate sector.",
    url: search("Munaf Mojib Chowdhury"),
    category: "brand",
  },
  {
    name: "Khalid Farhan",
    role: "Marketing educator, YouTube",
    why: "Free, practical marketing lessons — one of the most-watched BD marketing creators.",
    url: search("Khalid Farhan"),
    category: "brand",
  },
];

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

// Curated LinkedIn voices worth learning from — Bangladesh and the world,
// grouped by field and country. Direct profile URLs are used where verified;
// otherwise the link opens a LinkedIn people search for that name. Roles and
// "why follow" lines come from public sources — no follower counts are claimed
// unless a source states them.
//
// ROTATION: the list rotates every 6 hours. The displayed subset is picked
// deterministically from the current 6-hour time slot (seeded shuffle), so
// everyone sees the same set in a slot; a Shuffle button re-picks on demand.

export type TopCategory = "it" | "ai" | "marketing" | "brand" | "product" | "hr" | "founders" | "global";

export type TopProfile = {
  name: string;
  role: string;
  why: string;
  url: string;
  category: TopCategory;
  country: string;
};

const search = (name: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(name)}`;

export const TOP_CATEGORIES: { key: TopCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "it", label: "IT & Tech Leaders" },
  { key: "ai", label: "AI & Data" },
  { key: "marketing", label: "Digital Marketing" },
  { key: "brand", label: "Brand & Growth" },
  { key: "product", label: "Product & PM" },
  { key: "hr", label: "HR & People" },
  { key: "founders", label: "Founders & CEOs" },
  { key: "global", label: "Global Leaders" },
];

export const TOP_COUNTRIES: string[] = [
  "Bangladesh", "USA", "India", "UK", "France", "Australia", "Canada", "Sweden",
];

export const SLOT_MS = 6 * 60 * 60 * 1000;

export function currentSlot(): number {
  return Math.floor(Date.now() / SLOT_MS);
}

export function nextRotationIn(): string {
  const msLeft = SLOT_MS - (Date.now() % SLOT_MS);
  const h = Math.floor(msLeft / 3600000);
  const m = Math.floor((msLeft % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic seeded shuffle: same seed always picks the same subset.
export function pickRotated<T>(list: T[], count: number, seed: number): T[] {
  const rnd = mulberry32(seed);
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(count, arr.length));
}

export const TOP_PROFILES: TopProfile[] = [
  // ---- Bangladesh: IT & Tech Leaders ----
  { name: "Rubaba Dowla", role: "Country Managing Director, Oracle Bangladesh, Nepal & Bhutan", why: "LinkedIn Top Voice, South Asia — ICT leadership, brand and corporate strategy.", url: search("Rubaba Dowla"), category: "it", country: "Bangladesh" },
  { name: "Sumit Saha", role: "Co-founder, Analyzen · Founder, Learn with Sumit", why: "Bangla web-development education — one of the most-followed tech educators in the country.", url: "https://www.linkedin.com/in/sumitanalyzen", category: "it", country: "Bangladesh" },
  { name: "Abdur Rakib", role: "COO, Programming Hero & Phitron", why: "6,500+ developers placed in tech jobs across 57 countries.", url: "https://www.linkedin.com/in/abdurrakib0/", category: "it", country: "Bangladesh" },
  { name: "Ershadul Hoque", role: "Founder & CEO, Riseup Labs", why: "Web systems, mobile apps and games — entrepreneurship and the BD tech ecosystem.", url: search("Ershadul Hoque Riseup Labs"), category: "it", country: "Bangladesh" },
  { name: "Ahmed Fahad", role: "Sr. VP & Head of Product, Pathao", why: "Product leadership at Bangladesh's leading tech platform.", url: search("Ahmed Fahad Pathao"), category: "it", country: "Bangladesh" },
  { name: "Nafees Salim", role: "Founder, Impact Academy", why: "2M+ followers — career and mindset content for Bangladeshi youth.", url: search("Nafees Salim Impact Academy"), category: "it", country: "Bangladesh" },
  // ---- Bangladesh: Digital Marketing ----
  { name: "Muntasir Mahdi", role: "Digital marketing expert & author", why: "Mentored 35,000+ students in content, business and practical marketing.", url: search("Muntasir Mahdi"), category: "marketing", country: "Bangladesh" },
  { name: "Ridwan Hafiz", role: "Analyzen", why: "Early digital-agency leader — one of the pioneers of digital marketing in Bangladesh.", url: search("Ridwan Hafiz Analyzen"), category: "marketing", country: "Bangladesh" },
  { name: "Mahadi Hasan Sagor", role: "GEEKY Social", why: "F-commerce and performance marketing, plus hands-on training.", url: search("Mahadi Hasan Sagor"), category: "marketing", country: "Bangladesh" },
  { name: "Sadman Sadik", role: "Digital Marketing Instructor, 10 Minute School", why: "Practical digital-marketing lessons for beginners and freelancers.", url: search("Sadman Sadik"), category: "marketing", country: "Bangladesh" },
  { name: "Md Faruk Khan", role: "AI SEO Consultant & GEO Specialist", why: "Publishes dated, checkable SEO case studies — including a 15,440% traffic jump.", url: search("Md Faruk Khan SEO"), category: "marketing", country: "Bangladesh" },
  // ---- Bangladesh: Brand & Growth ----
  { name: "Ayman Sadiq", role: "Founder & CEO, 10 Minute School", why: "Built Bangladesh's largest online learning platform · Queen's Young Leader Award 2018.", url: "https://bd.linkedin.com/in/ayman-sadiq-bb249877", category: "brand", country: "Bangladesh" },
  { name: "Farhana Akter", role: "Head of Program & Partnerships, Dotlines Bangladesh", why: "ICT and youth mentorship — a 300,000+ member LinkedIn community.", url: search("Farhana Akter Dotlines"), category: "brand", country: "Bangladesh" },
  { name: "Ishtiaque Shahriar", role: "bKash", why: "Brand-side digital marketing at Bangladesh's biggest mobile-finance brand.", url: search("Ishtiaque Shahriar bKash"), category: "brand", country: "Bangladesh" },
  { name: "Munaf Mojib Chowdhury", role: "Axentec PLC", why: "Brand and communication leadership in the corporate sector.", url: search("Munaf Mojib Chowdhury"), category: "brand", country: "Bangladesh" },
  { name: "Khalid Farhan", role: "Marketing educator, YouTube", why: "Free, practical marketing lessons — one of the most-watched BD marketing creators.", url: search("Khalid Farhan"), category: "brand", country: "Bangladesh" },
  // ---- World: Founders & CEOs ----
  { name: "Satya Nadella", role: "Chairman & CEO, Microsoft", why: "12.2M LinkedIn followers — AI, cloud and leadership at Microsoft.", url: "https://www.linkedin.com/in/satyanadella", category: "founders", country: "USA" },
  { name: "Sundar Pichai", role: "CEO, Google & Alphabet", why: "Leads Search, Android, Chrome and Gemini AI.", url: "https://www.linkedin.com/in/sundarpichai", category: "founders", country: "USA" },
  { name: "Jensen Huang", role: "CEO & Founder, NVIDIA", why: "The face of the AI-chip era — from graphics cards to the world's most valuable chip company.", url: search("Jensen Huang NVIDIA"), category: "founders", country: "USA" },
  { name: "Melanie Perkins", role: "Co-founder & CEO, Canva", why: "Built Canva into a design platform used by 100M+ people.", url: search("Melanie Perkins Canva"), category: "founders", country: "Australia" },
  { name: "Tobias Lütke", role: "CEO, Shopify", why: "E-commerce infrastructure for millions of stores worldwide.", url: search("Tobias Lutke Shopify"), category: "founders", country: "Canada" },
  { name: "Daniel Ek", role: "Co-founder & CEO, Spotify", why: "Changed how the world listens to music.", url: search("Daniel Ek Spotify"), category: "founders", country: "Sweden" },
  { name: "Sara Blakely", role: "Founder, Spanx", why: "Built Spanx from $5,000 in savings — self-made billionaire and mentor for founders.", url: search("Sara Blakely Spanx"), category: "founders", country: "USA" },
  { name: "Elon Musk", role: "CEO, Tesla & SpaceX", why: "Electric cars, rockets and AI — the most-followed founder on the internet.", url: search("Elon Musk"), category: "founders", country: "USA" },
  // ---- World: AI & Data ----
  { name: "Andrew Ng", role: "Founder, DeepLearning.AI · Co-founder, Coursera", why: "The clearest AI teacher on LinkedIn — machine learning for everyone.", url: "https://www.linkedin.com/in/andrewyng/", category: "ai", country: "USA" },
  { name: "Fei-Fei Li", role: "Professor, Stanford · Co-director, Stanford HAI", why: "Human-centered AI — the scientist behind ImageNet.", url: search("Fei-Fei Li Stanford"), category: "ai", country: "USA" },
  { name: "Yann LeCun", role: "Chief AI Scientist, Meta · Professor, NYU", why: "Deep-learning pioneer — posts regularly about how AI actually works.", url: search("Yann LeCun Meta"), category: "ai", country: "USA" },
  { name: "Demis Hassabis", role: "CEO, Google DeepMind · Nobel Prize 2024", why: "From AlphaGo to AlphaFold — AI that solves real science.", url: search("Demis Hassabis DeepMind"), category: "ai", country: "UK" },
  { name: "Sam Altman", role: "CEO, OpenAI", why: "Leads the company behind ChatGPT — posts on AI's future almost weekly.", url: search("Sam Altman OpenAI"), category: "ai", country: "USA" },
  { name: "Geoffrey Hinton", role: "Professor Emeritus, Toronto · Nobel Prize 2024", why: "The 'godfather of AI' — honest warnings and deep insight on neural networks.", url: search("Geoffrey Hinton"), category: "ai", country: "Canada" },
  // ---- World: Product & PM ----
  { name: "Jeff Weiner", role: "Executive Chairman, LinkedIn (ex-CEO)", why: "Ran LinkedIn for a decade — leadership and compassionate management.", url: search("Jeff Weiner LinkedIn"), category: "product", country: "USA" },
  { name: "Sheryl Sandberg", role: "ex-COO, Meta · Author, Lean In", why: "Scaled Facebook's business — and wrote the book on women in leadership.", url: search("Sheryl Sandberg"), category: "product", country: "USA" },
  { name: "Fidji Simo", role: "CEO, Instacart", why: "From Facebook app lead to CEO — product leadership at scale.", url: search("Fidji Simo Instacart"), category: "product", country: "France" },
  { name: "Marty Cagan", role: "Founder, Silicon Valley Product Group", why: "The product manager's product manager — author of Inspired and Empowered.", url: search("Marty Cagan"), category: "product", country: "USA" },
  { name: "Lenny Rachitsky", role: "Product advisor · Lenny's Newsletter", why: "The most-read product newsletter in tech — growth, hiring, product sense.", url: search("Lenny Rachitsky"), category: "product", country: "USA" },
  // ---- World: HR & People ----
  { name: "Laszlo Bock", role: "CEO, Humu · ex-SVP People Operations, Google", why: "Wrote Work Rules — how Google hires and manages people.", url: search("Laszlo Bock"), category: "hr", country: "USA" },
  { name: "Patty McCord", role: "ex-Chief Talent Officer, Netflix · Author, Powerful", why: "Built Netflix's famous culture deck — radical honesty in HR.", url: search("Patty McCord Netflix"), category: "hr", country: "USA" },
  { name: "Adam Grant", role: "Professor, Wharton · Author, Think Again", why: "Organizational psychology — the most-shared workplace science on LinkedIn.", url: search("Adam Grant Wharton"), category: "hr", country: "USA" },
  { name: "Josh Bersin", role: "HR industry analyst · Founder, The Josh Bersin Company", why: "The analyst every HR leader reads — research on talent, AI and the future of work.", url: search("Josh Bersin"), category: "hr", country: "USA" },
  { name: "Dave Ulrich", role: "Professor, Michigan · 'Father of modern HR'", why: "Decades of HR research — how HR creates value for the business.", url: search("Dave Ulrich"), category: "hr", country: "USA" },
  // ---- World: Digital Marketing & Brand ----
  { name: "Gary Vaynerchuk", role: "CEO, VaynerMedia", why: "The loudest voice in modern marketing — attention, brand and hustle.", url: search("Gary Vaynerchuk"), category: "marketing", country: "USA" },
  { name: "Neil Patel", role: "Co-founder, NP Digital", why: "SEO and content marketing — practical tactics, huge following.", url: search("Neil Patel"), category: "marketing", country: "USA" },
  { name: "Ann Handley", role: "Chief Content Officer, MarketingProfs", why: "The queen of content marketing — author of Everybody Writes.", url: search("Ann Handley"), category: "marketing", country: "USA" },
  { name: "Rand Fishkin", role: "Co-founder, SparkToro · Founder, Moz", why: "SEO and audience research — honest, data-backed marketing.", url: search("Rand Fishkin"), category: "marketing", country: "USA" },
  { name: "Dharmesh Shah", role: "Co-founder & CTO, HubSpot", why: "Inbound marketing pioneer — and a generous mentor to founders.", url: search("Dharmesh Shah HubSpot"), category: "marketing", country: "USA" },
  // ---- World: Global Leaders ----
  { name: "Audrey Azoulay", role: "Director-General, UNESCO", why: "Leads the UN's education, science and culture agency.", url: search("Audrey Azoulay UNESCO"), category: "global", country: "France" },
  { name: "António Guterres", role: "Secretary-General, United Nations", why: "The world's top diplomat — posts on peace, climate and development.", url: search("Antonio Guterres United Nations"), category: "global", country: "USA" },
  { name: "Kristalina Georgieva", role: "Managing Director, IMF", why: "Leads the International Monetary Fund — global economy and development.", url: search("Kristalina Georgieva IMF"), category: "global", country: "USA" },
  { name: "Arvind Krishna", role: "Chairman & CEO, IBM", why: "Leading IBM's hybrid-cloud and AI turnaround.", url: search("Arvind Krishna IBM"), category: "it", country: "USA" },
  { name: "Thomas Kurian", role: "CEO, Google Cloud", why: "Runs Google Cloud — enterprise AI and infrastructure at scale.", url: search("Thomas Kurian Google Cloud"), category: "it", country: "USA" },
  { name: "Reshma Saujani", role: "Founder, Girls Who Code · Founder, Moms First", why: "Taught millions of girls to code — and fights for working parents.", url: search("Reshma Saujani"), category: "it", country: "USA" },
];

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

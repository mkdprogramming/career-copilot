// Role-wise job description templates for HR. Pick a role, get a full
// ready-to-post JD, edit it, copy it — or use it directly in Job Match
// to check applicants against it.

export type JDRole = {
  id: string;
  title: string;
  department: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
};

export const JD_ROLES: JDRole[] = [
  {
    id: "it-admin",
    title: "IT Administrator",
    department: "Information Technology",
    summary: "Manage our network infrastructure and support 120+ users with reliable, secure IT services.",
    responsibilities: [
      "Maintain secure VPN and IP-based networks with 99.9% uptime",
      "Manage change, incident and capacity tickets (250+ per month)",
      "Coordinate vendors and deliver IT training to staff",
      "Administer Windows Server, Active Directory and Microsoft 365",
      "Monitor backups, firewalls and security policies",
    ],
    requirements: ["CCNA", "TCP/IP", "LAN & WAN", "VPN", "Cyber Security", "Windows Server", "Active Directory", "IT Support", "Troubleshooting", "Incident Management", "Jira"],
    niceToHave: ["AWS", "Virtualization", "MikroTik", "DNS", "Firewall"],
  },
  {
    id: "network-engineer",
    title: "Network Engineer",
    department: "Information Technology",
    summary: "Design, install and troubleshoot LAN/WAN networks across multiple offices.",
    responsibilities: [
      "Design and maintain TCP/IP LAN & WAN networks across 30+ devices",
      "Configure routers, switches, radio units and fiber optics",
      "Monitor network performance and resolve outages fast",
      "Document network topology and change procedures",
    ],
    requirements: ["CCNA", "TCP/IP", "LAN", "WAN", "MikroTik", "Network Security", "DNS", "DHCP", "VPN", "Troubleshooting"],
    niceToHave: ["AWS", "Firewall", "Linux", "VMware"],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing Executive",
    department: "Marketing",
    summary: "Grow our brand online with paid campaigns, content and analytics.",
    responsibilities: [
      "Run Google Ads and Meta Ads campaigns and optimize ROI",
      "Plan content and grow social media channels",
      "Track performance in Google Analytics and report weekly",
      "Build email funnels and lead-generation campaigns",
    ],
    requirements: ["SEO", "Google Ads", "Meta Ads", "Content Marketing", "Social Media Marketing", "Google Analytics", "Email Marketing", "Lead Generation", "Copywriting", "Digital Marketing"],
    niceToHave: ["HubSpot", "CRM", "Performance Marketing", "WordPress", "Influencer Marketing"],
  },
  {
    id: "hr-manager",
    title: "HR Manager",
    department: "Human Resources",
    summary: "Lead recruitment, onboarding and employee engagement for a growing team.",
    responsibilities: [
      "Own end-to-end recruitment and talent acquisition",
      "Run onboarding, training and employee engagement programs",
      "Manage HR policies, payroll coordination and compliance",
      "Advise managers on performance and team issues",
    ],
    requirements: ["Recruitment", "Talent Acquisition", "HR Management", "Employee Engagement", "Training", "Communication", "Leadership", "Team Management"],
    niceToHave: ["Budget Management", "Stakeholder Management", "Agile"],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    department: "Product",
    summary: "Own a product from idea to launch, working with engineering, design and sales.",
    responsibilities: [
      "Define the product roadmap and prioritize the backlog",
      "Talk to customers weekly and turn feedback into requirements",
      "Work with engineering and design on delivery",
      "Track product metrics and report on growth",
    ],
    requirements: ["Product Management", "Agile", "Scrum", "Roadmapping", "Stakeholder Management", "Communication", "Data Analysis", "Leadership"],
    niceToHave: ["SQL", "Jira", "Tableau", "Project Management"],
  },
  {
    id: "frontend-engineer",
    title: "Software Engineer (Frontend)",
    department: "Engineering",
    summary: "Build fast, beautiful web interfaces with React and TypeScript.",
    responsibilities: [
      "Build responsive interfaces with React and TypeScript",
      "Work with designers to ship polished UI",
      "Write tests and review code with the team",
      "Improve performance and accessibility",
    ],
    requirements: ["JavaScript", "TypeScript", "React", "Git", "HTML", "CSS", "Node.js", "SQL"],
    niceToHave: ["Next.js", "Tailwind", "Docker", "CI/CD", "Agile"],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    department: "Data",
    summary: "Turn raw data into reports and insights the business can act on.",
    responsibilities: [
      "Build dashboards in Power BI or Tableau",
      "Write SQL queries and clean messy data",
      "Analyze trends and present findings to managers",
      "Automate recurring reports with Python or Excel",
    ],
    requirements: ["SQL", "Data Analysis", "Excel", "Power BI", "Tableau", "Statistics", "Communication"],
    niceToHave: ["Python", "Machine Learning", "Google Analytics"],
  },
  {
    id: "support-executive",
    title: "Customer Support Executive",
    department: "Customer Service",
    summary: "Help customers over phone, email and chat — and keep them happy.",
    responsibilities: [
      "Resolve customer queries over phone, email and chat",
      "Log tickets in the CRM and follow up until closure",
      "Escalate complex issues to the right team",
      "Collect feedback and suggest process improvements",
    ],
    requirements: ["Communication", "CRM", "Troubleshooting", "Team Management", "Excel"],
    niceToHave: ["Email Marketing", "Training", "Leadership"],
  },
];

export function buildJD(role: JDRole, company = "[Company Name]", location = "Dhaka, Bangladesh"): string {
  const lines = [
    `${role.title} — ${company}`,
    `${role.department} · ${location}`,
    "",
    "About the role",
    role.summary,
    "",
    "Responsibilities",
    ...role.responsibilities.map((r) => `• ${r}`),
    "",
    "Requirements",
    ...role.requirements.map((r) => `• ${r}`),
    "",
    "Nice to have",
    ...role.niceToHave.map((r) => `• ${r}`),
    "",
    "How to apply",
    "Upload your CV here and we will match it against this job description.",
  ];
  return lines.join("\n");
}

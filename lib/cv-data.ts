export type Job = {
  id: string;
  company: string;
  meta?: string;
  role: string;
  start: string;
  end: string;
  location?: string;
  bullets: string[];
  stack?: string[];
};

export const profile = {
  name: "Daniel Hernández",
  handle: "daniel",
  host: "hernandez.dev",
  title: "Delivery & AI Transformation Lead",
  location: "Guatemala City, GT",
  email: "danielernesto@ufm.edu",
  phone: "+502 3023-2186",
  linkedin: "https://www.linkedin.com/in/danisnowman/",
  linkedinHandle: "danisnowman",
  github: "https://github.com/danihrndzld",
  tagline:
    "I help legacy engineering teams ship faster with AI and measure what it actually saves.",
};

export const jobs: Job[] = [
  {
    id: "scrum-inc",
    company: "Scrum Inc.",
    meta: "Major Financial Institution",
    role: "AI/DevOps Transformation Lead & Technical Transformation Consultant",
    start: "Jan 2025",
    end: "Present",
    bullets: [
      "Started AI-assisted delivery at Guatemala's largest bank with a 5-developer pilot on one regulatory application, then scaled to 28+ active developers (~38 seats) across five sub-divisions in ~3 months. A four-level curriculum took 21 developers with no prior AI experience to productive daily use.",
      "Started CI/CD with one 10-person mainframe services team: two months after kickoff every change ran automated linting, unit and integration tests, and install time fell from 6 hours to 1. Then extended Git workflows, peer review and CI/CD to 9 teams that had none, put DORA metrics on leadership dashboards, and audited vendor deliverables (code, architecture, CI/CD maturity).",
      "Delivered legacy projects faster with AI-assisted teams: a 76-program credit-card build closed in 17 working days vs a 50-day critical-path estimate (66% faster), a merger analysis went from 22 days to ~90 minutes (~123×), and a 5M-share recapitalization shipped with 0 production errors. A security audit of ~120 teller routines took 1 hour instead of 4 weeks (21 findings, 5 critical), and 2 Smalltalk apps moved to React/Python/Go, feeding a SWIFT MT940/MT942 API broker.",
      "Built and own the AI value ledger reported to the C-level: 113 initiatives across 14 areas and 31 business cases. It reports Q2.54M (~USD 333K) in measured 2026 savings across 62 initiatives, where manual work cost 5.5× the AI-assisted work (an 82% cost reduction). Each initiative is measured against a human vs AI time baseline, and estimates stay out of the total. Closed Q3 with 97 initiatives done and retired 5 pilots that could not produce a baseline.",
      "Set a human-approval gate in the multi-agent delivery pipeline: no AI-generated code reaches production without senior or architect sign-off.",
      "Started AI-assisted test automation with a 9-developer proof of concept across four teams: output went from 6 to 15 test flows per sprint per developer (2.5×), and repository maintenance from 3 days to 15 minutes. On a live migration, automated mainframe tests went 7/7 green in one week and caught 2 production defects human review had missed.",
      "Refactored the bank's regulatory KYC monthly close as a proof of value: six months of senior effort became under two weeks, a 97% cost compression (~Q824K). It secured C-level sponsorship to take AI beyond IT into the wider corporation.",
      "Led an AI-assisted discovery of a 14.7M-line legacy estate (~20,000 batch programs) in weeks, against an estimated manual baseline of 70 analysts over 24 months.",
    ],
    stack: ["CI/CD", "DORA", "Git", "COBOL", "Claude Code", "Scrum@Scale"],
  },
  {
    id: "ufm",
    company: "Universidad Francisco Marroquín",
    role: "Professor",
    meta: "Intro to Programming · Testing Automation · Algorithms & Complexity",
    start: "Jul 2022",
    end: "Present",
    bullets: [
      "Designed and teach 3 undergraduate courses, using short formative assessments to find learning gaps before exams.",
    ],
    stack: ["Python", "Java", "Algorithms", "QA", "Pedagogy"],
  },
  {
    id: "telus",
    company: "Telus International Digital Solutions",
    role: "Sr. Software Automated QA Engineer",
    start: "Jul 2022",
    end: "Jan 2024",
    bullets: [
      "Architected Postman-based test suites for high-traffic APIs, improving reliability through comprehensive edge case coverage and reducing user-reported issues by 30%.",
      "Drove ISTQB-aligned testing optimization: 25% fewer undetected defects, 20% reduction in defects reaching execution phase, and 15% quarterly decrease in defect backlog.",
      "Established static testing practices (reviews, walkthroughs) and continuous improvement cycles, increasing overall testing efficiency by 10%.",
    ],
    stack: ["Postman", "REST", "ISTQB", "Selenium", "TestNG"],
  },
  {
    id: "autoweb",
    company: "AutoWeb Inc.",
    role: "Automated Quality Assurance Engineer",
    start: "Jul 2021",
    end: "Jul 2022",
    bullets: [
      "Reduced testing time by 8 hours daily and achieved 100% case coverage across 100,000+ car inventories through automated test development.",
      "Prevented $100,000 in losses by building automated overspending alerts for senior management.",
      "Delivered containerized AWS architecture that reduced ad testing time by 93% for campaigns reaching 1M+ users.",
    ],
    stack: ["AWS", "Docker", "Selenium", "Jenkins"],
  },
  {
    id: "bitmec",
    company: "Bitmec",
    role: "Lead DevOps Engineer",
    start: "Sep 2020",
    end: "Aug 2021",
    bullets: [
      "Led 4-developer team in building containerized telemedicine platform with IoT medical scanner integration, securing 3+ enterprise contracts.",
      "Closed $150,000 deal by translating client needs into technical architecture during sales presentations.",
      "Migrated on-premise operations to AWS and optimized performance, achieving 3.5x-6x load time improvements.",
    ],
    stack: ["AWS", "Docker", "Kubernetes", "IoT", "Telemedicine"],
  },
];

export const certifications = [
  { name: "Scrum@Scale Practitioner", issuer: "Scrum Inc.", year: "2024", url: "https://s3.amazonaws.com/scruminc-certs/RSASP-8053761" },
  { name: "Registered Scrum Master", issuer: "Scrum Inc.", year: "2024", url: "https://s3.amazonaws.com/scruminc-certs/RSM-9125984" },
  { name: "Registered Product Owner", issuer: "Scrum Inc.", year: "2024", url: "https://s3.amazonaws.com/scruminc-certs/RPO-7383421" },
  { name: "Registered Value Stream Management", issuer: "Scrum Inc.", year: "2026", url: "https://s3.amazonaws.com/scruminc-certs/RVSM-7329368" },
  { name: "Team Kanban Practitioner", issuer: "Kanban University", year: "2024", url: "https://edu.kanban.university/user/139538/9/qualification-certificate/RGFuaWVsIEhlcm5hbmRlel8xOndvdGRFcC1xeXF4aTEtcnl3cGF6OjE3NTc3Mjg0Njk=" },
  { name: "ISTQB CTFL", issuer: "ISTQB", year: "2023", url: "https://zertdb.isqi.org/en/download/index/token/ceC-%24-2_q7_d6992x_94" },
];

export const education = [
  {
    school: "Universidad Francisco Marroquín",
    degree: "B.S. Computer Science Engineering",
    detail: "Cum Laude",
    location: "Guatemala",
    period: "2018 – 2021",
  },
  {
    school: "Watson Institute",
    degree: "Impact Entrepreneurship Minor",
    detail: "Social enterprise · venture design · sustainable business strategy",
    location: "Boulder, CO",
    period: "Summer 2020",
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Programming",
    items: ["Python", "Java", "C#", "SQL", "Bash", "Rust", "Zig", "JS/TS", "LaTeX"],
  },
  {
    group: "AI & Agentic",
    items: [
      "Claude Code (Agentic Orchestration)", "MCP", "Claude API", "RAG",
      "Multi-Agent Design", "Prompt & Workflow Design", "AI Governance",
    ],
  },
  {
    group: "Legacy Modernization",
    items: ["COBOL (z/OS)", "JCL", "VSAM", "DFSORT", "CICS", "Copybooks", "Zowe CLI"],
  },
  {
    group: "DevOps & QA",
    items: [
      "Git", "Jenkins", "Docker", "Ansible", "AWS", "Azure", "GCP", "Linux", "IaC",
      "DORA Metrics", "Postman", "Selenium", "TestNG", "ISTQB", "E2E Testing",
    ],
  },
  {
    group: "Data & Analytics",
    items: ["PostgreSQL", "Qdrant (Vector DB)", "Neo4j", "Grafana", "Tableau", "Power BI"],
  },
  {
    group: "Agile & Coaching",
    items: ["Scrum", "Kanban", "Scrum@Scale", "OKR Design", "Transformation Roadmaps"],
  },
  {
    group: "Core Competencies",
    items: [
      "Technical Due Diligence",
      "Executive Communication",
      "ROI Modeling",
      "Cross-Functional Alignment",
    ],
  },
  {
    group: "Languages",
    items: ["Spanish (Native)", "English (Advanced)"],
  },
];

export const banner = String.raw`     _             _      _
  __| | __ _ _ __ (_) ___| |
 / _\` |/ _\` | '_ \| |/ _ \ |
| (_| | (_| | | | | |  __/ |
 \__,_|\__,_|_| |_|_|\___|_|`;

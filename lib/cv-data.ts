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
  title: "DevOps Transformation Consultant & Agile Coach",
  location: "Guatemala City, GT",
  email: "danielernesto@ufm.edu",
  phone: "+502 3023-2186",
  linkedin: "https://www.linkedin.com/in/danisnowman/",
  linkedinHandle: "danisnowman",
  github: "https://github.com/",
  tagline:
    "DevOps transformation, technical due diligence, and agile coaching across legacy and cloud-native stacks.",
};

export const jobs: Job[] = [
  {
    id: "scrum-inc",
    company: "Scrum Inc.",
    meta: "Major Financial Institution — Guatemala's largest bank",
    role: "DevOps Transformation Consultant & Agile Coach",
    start: "Jan 2024",
    end: "Present",
    bullets: [
      "Spearheading DevOps transformation across 9 internal teams (Mainframe COBOL, Mainframe Web, mobile apps, microfinance platforms, QA Systems), establishing Git workflows, peer review practices, and CI/CD pipelines where none existed.",
      "Conducting technical audits of third-party vendor deliverables — code reviews, architecture assessments, CI/CD maturity evaluations — ensuring quality standards, contractual compliance, and preventing technical debt accumulation.",
      "Introduced DORA framework adapted to legacy environments, building dashboards that track Lead Time for Changes, Deployment Frequency, Change Failure Rate, and MTTR — shifting leadership conversations from activity metrics to delivery performance and business value.",
      "Drove shift-left quality practices, repositioning QA from end-of-cycle gatekeeper to strategic partner embedded in Agile ceremonies, with clear acceptance criteria and automated testing integrated into pipelines.",
      "Architected the roadmap for a Quality/DevOps Center of Excellence (CoE), defining KPIs for operational excellence, system stability, and cross-team quality standards.",
      "Designed Talent Academy success metrics combining learning outcomes, time-to-productivity, and defect detection rates, enabling data-driven evaluation of new hires integrating into high-performing product teams.",
      "Translated technical concepts (CI/CD, DORA, continuous quality) into executive-ready narratives linking automation investments to ROI, risk reduction, and customer satisfaction for IT and C-level stakeholders.",
    ],
    stack: ["DORA", "CI/CD", "Git", "Scrum@Scale", "Coaching", "DevOps CoE"],
  },
  {
    id: "ufm",
    company: "Universidad Francisco Marroquín",
    role: "Assistant Professor",
    meta: "Intro to Programming · Testing Automation · Algorithms & Complexity",
    start: "Jul 2022",
    end: "Present",
    bullets: [
      "Designed and delivered curriculum for 3 undergraduate courses, translating complex algorithmic concepts into accessible demos that improved student comprehension and pass rates.",
      "Implemented formative assessments to identify learning gaps early, adapting teaching approach based on student performance data.",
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
      "Led 4-developer team in building a containerized telemedicine platform with IoT medical scanner integration, securing 3+ enterprise contracts.",
      "Closed a $150,000 deal by translating client needs into technical architecture during sales presentations.",
      "Migrated on-premise operations to AWS and optimized performance, achieving 3.5x–6x load time improvements.",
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
    group: "DevOps & CI/CD",
    items: [
      "Git", "Jenkins", "Docker", "Ansible",
      "AWS", "Azure", "GCP", "Linux",
      "DORA Metrics", "IaC", "Pipeline Architecture",
    ],
  },
  {
    group: "Testing & QA",
    items: [
      "Postman", "Selenium", "TestNG", "REST APIs",
      "Performance Testing", "ISTQB", "Shift-Left", "E2E Automation",
    ],
  },
  {
    group: "Observability",
    items: ["Grafana", "OpenTelemetry", "Dynatrace", "Log Analysis"],
  },
  {
    group: "Agile & Coaching",
    items: [
      "Scrum", "Kanban", "Scrum@Scale", "Technical Coaching",
      "OKR Design", "Team Diagnostics", "Transformation Roadmaps",
    ],
  },
  {
    group: "Business Intelligence",
    items: ["Tableau", "Power BI", "Statistical Analysis"],
  },
  {
    group: "Languages",
    items: ["Spanish (Native)", "English (Advanced)"],
  },
  {
    group: "Core Competencies",
    items: [
      "Technical Due Diligence",
      "Executive Communication",
      "Cross-Functional Alignment",
      "Data-Informed Decision Making",
      "Continuous Improvement Facilitation",
    ],
  },
];

export const banner = String.raw`     _             _      _
  __| | __ _ _ __ (_) ___| |
 / _\` |/ _\` | '_ \| |/ _ \ |
| (_| | (_| | | | | |  __/ |
 \__,_|\__,_|_| |_|_|\___|_|`;

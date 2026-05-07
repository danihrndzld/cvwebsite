import {
  jobs,
  skills,
  certifications,
  education,
} from "@/lib/cv-data";

export type NavItem = {
  id: string;
  label: string;
  count?: number;
  drillable: boolean;
  href?: string;
};

export const items: NavItem[] = [
  { id: "whoami", label: "whoami", drillable: false },
  { id: "about", label: "about", drillable: false },
  {
    id: "experience",
    label: "experience",
    count: jobs.length,
    drillable: true,
  },
  { id: "skills", label: "skills", count: skills.length, drillable: true },
  {
    id: "certifications",
    label: "certifications",
    count: certifications.length,
    drillable: true,
  },
  {
    id: "education",
    label: "education",
    count: education.length,
    drillable: false,
  },
  { id: "contact", label: "contact", drillable: false },
  { id: "social", label: "social", drillable: false },
  { id: "cv", label: "cv", drillable: false, href: "/cv.pdf" },
];

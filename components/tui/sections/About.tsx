import { profile } from "@/lib/cv-data";

export function About() {
  return (
    <div className="font-mono text-sm leading-relaxed space-y-3">
      <p className="text-fg">
        Hi, I&apos;m{" "}
        <span className="text-warn">{profile.name}</span>. I help engineering
        organizations turn delivery into a measurable system.
      </p>

      <p className="text-muted">
        Right now I&apos;m embedded inside Guatemala&apos;s largest bank as a{" "}
        <span className="text-accent-2">DevOps Transformation Consultant</span>{" "}
        and <span className="text-accent-2">Agile Coach</span> via Scrum Inc.,
        re-architecting how 9 product teams ship — from COBOL on the mainframe
        to modern mobile apps.
      </p>

      <p className="text-muted">
        I&apos;m also an{" "}
        <span className="text-accent-2">Assistant Professor</span> at{" "}
        <span className="text-prompt">Universidad Francisco Marroquín</span>,
        teaching the next class of engineers how to write code worth shipping.
      </p>

      <p className="text-muted">
        Things I obsess over: <span className="text-accent">DORA</span>,{" "}
        <span className="text-accent">CI/CD</span>,{" "}
        <span className="text-accent">shift-left quality</span>,{" "}
        <span className="text-accent">technical due diligence</span>, and
        translating engineering investments into outcomes the C-suite cares
        about.
      </p>
    </div>
  );
}

import { profile } from "@/lib/cv-data";

export function About() {
  return (
    <div className="font-mono text-sm leading-relaxed space-y-3">
      <p className="text-fg">
        Hi, I&apos;m{" "}
        <span className="text-warn">{profile.name}</span>. I help legacy
        engineering teams ship faster with AI and measure what it actually
        saves.
      </p>

      <p className="text-muted">
        Since January 2025 I&apos;ve been the{" "}
        <span className="text-accent-2">AI/DevOps Transformation Lead</span>{" "}
        at Guatemala&apos;s largest bank via Scrum Inc. AI-assisted delivery
        started with a 5-developer pilot on one application and reached 28+
        developers in ~3 months. CI/CD started with one mainframe team (install
        time 6 hours to 1) and then reached 9 teams that had none.
      </p>

      <p className="text-muted">
        I&apos;m also a{" "}
        <span className="text-accent-2">Professor</span> at{" "}
        <span className="text-prompt">Universidad Francisco Marroquín</span>,
        where I teach 3 undergraduate courses: programming, testing automation,
        and algorithms.
      </p>

      <p className="text-muted">
        Things I work on: <span className="text-accent">thin slices</span>,{" "}
        <span className="text-accent">CI/CD</span>,{" "}
        <span className="text-accent">DORA</span>,{" "}
        <span className="text-accent">human review of AI code</span>, and a
        measured baseline behind every savings figure I report.
      </p>
    </div>
  );
}

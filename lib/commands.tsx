import type { ReactNode } from "react";
import {
  banner,
  certifications,
  education,
  jobs,
  profile,
  skills,
} from "./cv-data";

export type CommandFn = (args: string[]) => CommandResult;

export type CommandResult =
  | { type: "render"; node: ReactNode }
  | { type: "clear" }
  | { type: "theme"; value: "crt" | "off" | "toggle" }
  | { type: "open"; url: string }
  | { type: "matrix" }
  | { type: "tour"; steps: string[] };

type CommandSpec = {
  name: string;
  aliases?: string[];
  summary: string;
  hidden?: boolean;
  run: CommandFn;
};

// Re-export for the terminal
export const SECTIONS = ["about", "experience", "skills", "certifications", "education", "contact"] as const;

const Line = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => <div className={className}>{children}</div>;

const Section = ({
  title,
  children,
  color = "text-prompt",
}: {
  title: string;
  children: ReactNode;
  color?: string;
}) => (
  <div className="my-2">
    <div className={`${color} crt-glow-soft font-semibold tracking-wider`}>
      ── {title} ──
    </div>
    <div className="mt-1 pl-3">{children}</div>
  </div>
);

const Kbd = ({ children }: { children: ReactNode }) => (
  <span className="px-1.5 py-0 rounded border border-grid bg-bg-elev text-fg/90 text-[0.85em]">
    {children}
  </span>
);

const Link = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    className="text-accent-2 underline decoration-dotted underline-offset-2 hover:text-accent crt-glow-soft"
    target={href.startsWith("http") ? "_blank" : undefined}
    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
  >
    {children}
  </a>
);

// ────────────────────────────────────────────────────────────────────
// Command implementations
// ────────────────────────────────────────────────────────────────────

const help: CommandSpec = {
  name: "help",
  aliases: ["?", "h"],
  summary: "list available commands",
  run: () => ({
    type: "render",
    node: (
      <div>
        <Line className="text-muted">
          Type a command and hit{" "}
          <Kbd>↵</Kbd>. Use <Kbd>Tab</Kbd> to autocomplete,{" "}
          <Kbd>↑</Kbd>/<Kbd>↓</Kbd> for history.
        </Line>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5">
          {COMMANDS.filter((c) => !c.hidden).map((c) => (
            <div key={c.name} className="flex gap-2">
              <span className="text-prompt w-32 shrink-0">{c.name}</span>
              <span className="text-muted">{c.summary}</span>
            </div>
          ))}
        </div>
        <Line className="mt-2 text-muted">
          Try also: <span className="text-accent">whoami</span>,{" "}
          <span className="text-accent">ls</span>,{" "}
          <span className="text-accent">cat experience</span>,{" "}
          <span className="text-accent">sudo make-coffee</span>.
        </Line>
      </div>
    ),
  }),
};

const whoami: CommandSpec = {
  name: "whoami",
  summary: "one-line introduction",
  run: () => ({
    type: "render",
    node: (
      <Line>
        <span className="text-warn">{profile.name}</span>{" "}
        <span className="text-muted">·</span>{" "}
        <span className="text-accent-2">{profile.title}</span>{" "}
        <span className="text-muted">·</span>{" "}
        <span className="text-accent">{profile.location}</span>
      </Line>
    ),
  }),
};

const about: CommandSpec = {
  name: "about",
  summary: "short bio & what I do",
  run: () => ({
    type: "render",
    node: (
      <Section title="ABOUT">
        <Line className="text-fg">
          Hi, I&apos;m{" "}
          <span className="text-warn">Daniel Hernández</span>. I help
          engineering organizations turn delivery into a measurable system.
        </Line>
        <Line className="mt-1 text-muted">
          Right now I&apos;m embedded inside Guatemala&apos;s largest bank as a{" "}
          <span className="text-accent-2">DevOps Transformation Consultant</span>{" "}
          and{" "}
          <span className="text-accent-2">Agile Coach</span> via Scrum Inc.,
          re-architecting how 9 product teams ship — from COBOL on the
          mainframe to modern mobile apps.
        </Line>
        <Line className="mt-1 text-muted">
          I&apos;m also an{" "}
          <span className="text-accent-2">Assistant Professor</span> at{" "}
          <span className="text-prompt">Universidad Francisco Marroquín</span>,
          teaching the next class of engineers how to write code worth shipping.
        </Line>
        <Line className="mt-1 text-muted">
          Things I obsess over:{" "}
          <span className="text-accent">DORA</span>,{" "}
          <span className="text-accent">CI/CD</span>,{" "}
          <span className="text-accent">shift-left quality</span>,{" "}
          <span className="text-accent">technical due diligence</span>, and
          translating engineering investments into outcomes the C-suite cares
          about.
        </Line>
      </Section>
    ),
  }),
};

const experience: CommandSpec = {
  name: "experience",
  aliases: ["work", "xp"],
  summary: "professional history (use `experience <n>` for details)",
  run: (args) => {
    if (args[0]) {
      const idx = parseInt(args[0], 10) - 1;
      const target =
        Number.isFinite(idx) && jobs[idx]
          ? jobs[idx]
          : jobs.find((j) => j.id === args[0].toLowerCase());
      if (!target) {
        return {
          type: "render",
          node: (
            <Line className="text-danger">
              no record matches “{args[0]}”. try{" "}
              <span className="text-accent">experience</span>.
            </Line>
          ),
        };
      }
      return {
        type: "render",
        node: (
          <Section title={`${target.company.toUpperCase()} — DETAIL`}>
            <Line>
              <span className="text-warn">{target.role}</span>{" "}
              <span className="text-muted">@</span>{" "}
              <span className="text-prompt">{target.company}</span>
            </Line>
            {target.meta && (
              <Line className="text-muted text-sm">{target.meta}</Line>
            )}
            <Line className="text-accent-2">
              {target.start} → {target.end}
            </Line>
            <ul className="mt-1 list-none">
              {target.bullets.map((b, i) => (
                <li key={i} className="my-1 flex gap-2 text-fg">
                  <span className="text-prompt-dim shrink-0">▍</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            {target.stack && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {target.stack.map((t) => (
                  <span
                    key={t}
                    className="px-1.5 py-0.5 text-xs border border-grid text-accent rounded-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </Section>
        ),
      };
    }

    return {
      type: "render",
      node: (
        <Section title="EXPERIENCE">
          <ul className="list-none">
            {jobs.map((j, i) => (
              <li key={j.id} className="my-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-muted w-6 inline-block text-right">
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  <span className="text-warn font-semibold">{j.role}</span>
                  <span className="text-muted">@</span>
                  <span className="text-prompt">{j.company}</span>
                  <span className="text-muted ml-auto text-sm">
                    {j.start} → {j.end}
                  </span>
                </div>
                {j.meta && (
                  <div className="pl-8 text-muted text-sm">{j.meta}</div>
                )}
              </li>
            ))}
          </ul>
          <Line className="mt-2 text-muted text-sm">
            Run{" "}
            <span className="text-accent">experience &lt;n&gt;</span>{" "}
            (e.g. <span className="text-accent">experience 1</span>) for full
            detail.
          </Line>
        </Section>
      ),
    };
  },
};

const skillsCmd: CommandSpec = {
  name: "skills",
  aliases: ["tech", "stack"],
  summary: "technical skills & languages",
  run: () => ({
    type: "render",
    node: (
      <Section title="SKILLS">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
          {skills.map((g) => (
            <div key={g.group}>
              <div className="text-accent-2">{g.group}</div>
              <div className="flex flex-wrap gap-1.5 mt-0.5">
                {g.items.map((s) => (
                  <span
                    key={s}
                    className="px-1.5 py-0.5 text-xs border border-grid text-fg/80 rounded-sm hover:border-prompt hover:text-prompt transition-colors"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    ),
  }),
};

const certs: CommandSpec = {
  name: "certifications",
  aliases: ["certs"],
  summary: "active certifications",
  run: () => ({
    type: "render",
    node: (
      <Section title="CERTIFICATIONS">
        <ul className="list-none">
          {certifications.map((c) => (
            <li key={c.name} className="flex flex-wrap gap-2 items-baseline">
              <span className="text-muted w-12 shrink-0">{c.year}</span>
              <span className="text-warn">{c.name}</span>
              <span className="text-muted">·</span>
              <span className="text-fg/80">{c.issuer}</span>
              <Link href={c.url}>[verify ↗]</Link>
            </li>
          ))}
        </ul>
      </Section>
    ),
  }),
};

const educationCmd: CommandSpec = {
  name: "education",
  aliases: ["edu"],
  summary: "academic background",
  run: () => ({
    type: "render",
    node: (
      <Section title="EDUCATION">
        {education.map((e) => (
          <div key={e.school} className="my-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-warn">{e.school}</span>
              <span className="text-muted ml-auto text-sm">
                {e.location} · {e.period}
              </span>
            </div>
            <div className="pl-3 text-fg/90">{e.degree}</div>
            <div className="pl-3 text-muted text-sm italic">{e.detail}</div>
          </div>
        ))}
      </Section>
    ),
  }),
};

const contact: CommandSpec = {
  name: "contact",
  summary: "how to reach me",
  run: () => ({
    type: "render",
    node: (
      <Section title="CONTACT">
        <Line>
          <span className="text-muted w-24 inline-block">email</span>
          <Link href={`mailto:${profile.email}`}>{profile.email}</Link>
        </Line>
        <Line>
          <span className="text-muted w-24 inline-block">phone</span>
          <Link href={`tel:${profile.phone.replace(/\s+/g, "")}`}>
            {profile.phone}
          </Link>
        </Line>
        <Line>
          <span className="text-muted w-24 inline-block">linkedin</span>
          <Link href={profile.linkedin}>/in/{profile.linkedinHandle}</Link>
        </Line>
        <Line>
          <span className="text-muted w-24 inline-block">location</span>
          <span className="text-fg/90">{profile.location}</span>
        </Line>
      </Section>
    ),
  }),
};

const ls: CommandSpec = {
  name: "ls",
  summary: "list sections",
  run: () => ({
    type: "render",
    node: (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-4 text-fg">
        {SECTIONS.map((s) => (
          <span key={s} className="text-prompt">
            {s}/
          </span>
        ))}
        <span className="text-accent">README.md</span>
        <span className="text-accent">cv.pdf</span>
      </div>
    ),
  }),
};

const cat: CommandSpec = {
  name: "cat",
  summary: "show a section (alias for the section command)",
  run: (args) => {
    const target = (args[0] ?? "").toLowerCase().replace(/\.md$|\/$/g, "");
    if (!target) {
      return {
        type: "render",
        node: <Line className="text-danger">cat: missing operand</Line>,
      };
    }
    if (target === "readme" || target === "readme.md") {
      return {
        type: "render",
        node: (
          <Section title="README.md" color="text-accent">
            <Line>{profile.tagline}</Line>
            <Line className="mt-1 text-muted">
              Type <span className="text-accent">help</span> to explore. This
              page is open source &mdash; the source is hand-rolled, no
              templates.
            </Line>
          </Section>
        ),
      };
    }
    if (target === "cv.pdf") {
      return {
        type: "render",
        node: (
          <Line className="text-muted">
            (binary file)&nbsp;
            <Link href="/cv.pdf">download cv.pdf</Link>
          </Line>
        ),
      };
    }
    const cmd = COMMANDS.find(
      (c) => c.name === target || (c.aliases ?? []).includes(target),
    );
    if (cmd) return cmd.run([]);
    return {
      type: "render",
      node: (
        <Line className="text-danger">
          cat: {target}: No such file or directory
        </Line>
      ),
    };
  },
};

const clear: CommandSpec = {
  name: "clear",
  aliases: ["cls"],
  summary: "clear the screen",
  run: () => ({ type: "clear" }),
};

const theme: CommandSpec = {
  name: "theme",
  summary: "toggle CRT effects (theme crt | off)",
  run: (args) => {
    const v = (args[0] ?? "toggle").toLowerCase();
    if (v === "crt") return { type: "theme", value: "crt" };
    if (v === "off" || v === "plain") return { type: "theme", value: "off" };
    return { type: "theme", value: "toggle" };
  },
};

const dateCmd: CommandSpec = {
  name: "date",
  summary: "current date/time",
  run: () => ({
    type: "render",
    node: (
      <Line className="text-fg/80">
        {new Date().toString()}
      </Line>
    ),
  }),
};

const echoCmd: CommandSpec = {
  name: "echo",
  hidden: true,
  summary: "echo arguments",
  run: (args) => ({ type: "render", node: <Line>{args.join(" ")}</Line> }),
};

const sudo: CommandSpec = {
  name: "sudo",
  hidden: true,
  summary: "Make me a sandwich.",
  run: (args) => ({
    type: "render",
    node: (
      <div>
        <Line className="text-danger">
          [sudo] password for {profile.handle}:{" "}
          <span className="text-muted">**********</span>
        </Line>
        <Line className="text-warn">
          Sorry, user {profile.handle} is not in the sudoers file. This
          incident will be reported.{" "}
          {args[0] === "make-coffee" && "☕ ... fine, here:"}
        </Line>
        {args[0] === "make-coffee" && (
          <pre className="ascii text-accent mt-1">{`        )  (
       (   ) )
        ) ( (
      ___......._____
     /             \\
    |    daniel     |
    |    coffee.sh  |
     \\_____________/`}</pre>
        )}
      </div>
    ),
  }),
};

const matrix: CommandSpec = {
  name: "matrix",
  hidden: true,
  summary: "wake up, neo...",
  run: () => ({ type: "matrix" }),
};

const banner_cmd: CommandSpec = {
  name: "banner",
  summary: "redisplay the banner",
  run: () => ({
    type: "render",
    node: (
      <pre className="ascii text-prompt crt-glow leading-tight">{banner}</pre>
    ),
  }),
};

const social: CommandSpec = {
  name: "social",
  summary: "links to find me elsewhere",
  run: () => ({
    type: "render",
    node: (
      <Section title="LINKS">
        <Line>
          <span className="text-muted w-24 inline-block">linkedin</span>
          <Link href={profile.linkedin}>linkedin.com/in/{profile.linkedinHandle}</Link>
        </Line>
        <Line>
          <span className="text-muted w-24 inline-block">email</span>
          <Link href={`mailto:${profile.email}`}>{profile.email}</Link>
        </Line>
      </Section>
    ),
  }),
};

const cv: CommandSpec = {
  name: "cv",
  aliases: ["resume", "pdf", "download"],
  summary: "download CV (PDF)",
  run: () => ({
    type: "render",
    node: (
      <Line>
        Opening{" "}
        <Link href="/cv.pdf">cv.pdf</Link>
        ... <span className="text-muted">(if it doesn&apos;t open, click the link)</span>
      </Line>
    ),
  }),
};

const exit: CommandSpec = {
  name: "exit",
  hidden: true,
  summary: "logout (just kidding)",
  run: () => ({
    type: "render",
    node: (
      <Line className="text-muted italic">
        nice try. there is no escape from the terminal.
      </Line>
    ),
  }),
};

const tour: CommandSpec = {
  name: "tour",
  summary: "auto-tour the CV (press any key to stop)",
  run: () => ({
    type: "tour",
    steps: [
      "whoami",
      "about",
      "experience",
      "skills",
      "certifications",
      "education",
      "contact",
    ],
  }),
};

export const COMMANDS: CommandSpec[] = [
  help,
  whoami,
  about,
  experience,
  skillsCmd,
  certs,
  educationCmd,
  contact,
  social,
  cv,
  tour,
  ls,
  cat,
  banner_cmd,
  theme,
  dateCmd,
  echoCmd,
  clear,
  sudo,
  matrix,
  exit,
];

export function findCommand(name: string): CommandSpec | undefined {
  const n = name.toLowerCase();
  return COMMANDS.find(
    (c) => c.name === n || (c.aliases ?? []).includes(n),
  );
}

export function commandNames(): string[] {
  return COMMANDS.flatMap((c) =>
    c.hidden ? [] : [c.name, ...(c.aliases ?? [])],
  );
}

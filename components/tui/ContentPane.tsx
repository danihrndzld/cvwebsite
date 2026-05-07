import { Box } from "./Box";
import { route, findItemById } from "@/lib/tui/nav";
import type { State } from "@/lib/tui/mode";
import { Whoami } from "./sections/Whoami";
import { About } from "./sections/About";
import { ExperienceList, ExperienceDetail } from "./sections/Experience";
import { SkillsList, SkillsDetail } from "./sections/Skills";
import { CertsList, CertsDetail } from "./sections/Certifications";
import { Education } from "./sections/Education";
import { Contact } from "./sections/Contact";
import { Social } from "./sections/Social";
import { Cv } from "./sections/Cv";

type ContentPaneProps = {
  state: State;
};

const TOP_TITLE: Record<string, string> = {
  whoami: "whoami",
  about: "about",
  experience: "experience",
  skills: "skills",
  certifications: "certifications",
  education: "education",
  contact: "contact",
  social: "social",
  cv: "cv",
};

function renderTop(itemId: string) {
  switch (itemId) {
    case "whoami":
      return <Whoami />;
    case "about":
      return <About />;
    case "experience":
      return <ExperienceList />;
    case "skills":
      return <SkillsList />;
    case "certifications":
      return <CertsList />;
    case "education":
      return <Education />;
    case "contact":
      return <Contact />;
    case "social":
      return <Social />;
    case "cv":
      return <Cv />;
    default:
      return (
        <div className="text-danger font-mono text-sm">
          unknown section: {itemId}
        </div>
      );
  }
}

function titleFor(navStack: string[], topId: string): string {
  const base = TOP_TITLE[topId] ?? topId;
  if (navStack.length <= 1) return base;
  return `${base} / ${navStack[1]}`;
}

export function ContentPane({ state }: ContentPaneProps) {
  const resolution = route(state.navStack);

  let body: React.ReactNode;
  let title = "whoami";

  if (resolution.kind === "missing") {
    title = state.navStack[0] ?? "whoami";
    body = (
      <div className="text-danger font-mono text-sm">
        no record: {state.navStack.join("/")}. press{" "}
        <span className="text-accent-2">ESC</span> to go back.
      </div>
    );
  } else if (resolution.kind === "top") {
    title = titleFor(state.navStack, resolution.itemId);
    body = renderTop(resolution.itemId);
  } else {
    // detail
    title = titleFor(state.navStack, resolution.section);
    if (resolution.section === "experience") {
      body = <ExperienceDetail jobId={resolution.id} />;
    } else if (resolution.section === "skills") {
      body = <SkillsDetail group={resolution.id} />;
    } else {
      body = <CertsDetail certId={resolution.id} />;
    }
  }

  // Friendly title using nav label when possible.
  const item = findItemById(
    resolution.kind === "top"
      ? resolution.itemId
      : resolution.kind === "detail"
        ? resolution.section
        : (state.navStack[0] ?? ""),
  );
  const prettyTitle = item
    ? state.navStack.length > 1
      ? `${item.label} / ${state.navStack[1]}`
      : item.label
    : title;

  return (
    <main
      className="overflow-y-auto p-3"
      style={{ gridRow: "1", gridColumn: "2" }}
    >
      {/* 1ch right gutter via CSS grid: content area + 1ch spacer */}
      <div
        className="grid h-full"
        style={{ gridTemplateColumns: "1fr 1ch" }}
      >
        <Box title={prettyTitle} className="p-4">
          {body}
        </Box>
        {/* 1ch right gutter — placeholder for U7 minimap */}
        <div aria-hidden="true" />
      </div>
    </main>
  );
}

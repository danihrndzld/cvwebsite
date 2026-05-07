import { certifications } from "@/lib/cv-data";
import { slugify } from "@/lib/tui/nav";

export function CertsList() {
  return (
    <div className="font-mono text-sm">
      <ul className="list-none divide-y divide-grid/40">
        {certifications.map((c) => (
          <li key={c.name} className="py-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-muted w-12 shrink-0">{c.year}</span>
            <span className="text-warn font-semibold">{c.name}</span>
            <span className="text-muted">·</span>
            <span className="text-fg/80">{c.issuer}</span>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-2 underline decoration-dotted underline-offset-2 hover:text-accent ml-auto crt-glow-soft"
            >
              [verify ↗]
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-3 text-muted text-xs border-t border-grid/40 pt-2">
        Press <span className="text-accent-2">Enter</span> to open a cert.
        (drill via <span className="text-accent-2">:certs &lt;id&gt;</span> in
        U5)
      </div>
    </div>
  );
}

type DetailProps = {
  certId: string;
};

export function CertsDetail({ certId }: DetailProps) {
  const target = certifications.find(
    (c) => slugify(c.name) === certId || c.name === certId,
  );
  if (!target) {
    return (
      <div className="font-mono text-sm text-danger">
        no record: {certId}. press <span className="text-accent-2">ESC</span>{" "}
        to go back.
      </div>
    );
  }

  return (
    <div className="font-mono text-sm space-y-2">
      <div className="text-warn font-semibold text-base">{target.name}</div>
      <div className="text-muted text-xs">
        {target.year} · {target.issuer}
      </div>
      <div className="mt-2">
        <a
          href={target.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-2 underline decoration-dotted underline-offset-2 hover:text-accent crt-glow-soft"
        >
          verify credential ↗
        </a>
      </div>
    </div>
  );
}

import { profile } from "@/lib/cv-data";

const linkClass =
  "text-accent-2 underline decoration-dotted underline-offset-2 hover:text-accent crt-glow-soft";

export function Contact() {
  return (
    <div className="font-mono text-sm space-y-1">
      <div className="flex items-baseline gap-2">
        <span className="text-muted w-24 inline-block">email</span>
        <a className={linkClass} href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-muted w-24 inline-block">phone</span>
        <a
          className={linkClass}
          href={`tel:${profile.phone.replace(/\s+/g, "")}`}
        >
          {profile.phone}
        </a>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-muted w-24 inline-block">linkedin</span>
        <a
          className={linkClass}
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          /in/{profile.linkedinHandle}
        </a>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-muted w-24 inline-block">location</span>
        <span className="text-fg/90">{profile.location}</span>
      </div>
    </div>
  );
}

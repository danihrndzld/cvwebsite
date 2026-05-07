# daniel.hernandez — CV terminal

Interactive CRT-terminal CV for Daniel Hernández.
Inspired by [axjns.dev](https://axjns.dev), rebuilt for me.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS v4 (theme tokens in `app/globals.css`)
- TypeScript

Pure client-side terminal. No DB, no API. Deploy anywhere static-friendly
(Vercel, Cloudflare Pages, Netlify).

## Local dev

```bash
npm install
npm run dev   # http://localhost:3000
```

## Project layout

```
app/
  layout.tsx          shell + metadata
  page.tsx            mounts <Terminal />
  globals.css         Tailwind v4 theme + CRT effects
components/
  Terminal.tsx        interactive shell (history, autocomplete, CRT)
  MatrixRain.tsx      easter-egg matrix mode
lib/
  cv-data.ts          CV content (single source of truth)
  commands.tsx        all `help`, `experience`, `skills`… commands
public/
  cv.pdf              (optional) place your PDF here for `cv` command
```

## Editing the CV

Open `lib/cv-data.ts`. Everything the terminal renders comes from there
(profile, jobs, certifications, education, skills). Add a new section by:

1. Add data to `lib/cv-data.ts`.
2. Add a command in `lib/commands.tsx` (push it into `COMMANDS`).
3. (Optional) expose it through `cat <name>` and `ls` automatically.

## Available commands

- `help` — list everything
- `whoami` — one-line intro
- `about` — short bio
- `experience [n]` — work history (or detail of role n)
- `skills`, `certifications`, `education`, `contact`, `social`
- `cv` / `pdf` — link to `public/cv.pdf`
- `ls`, `cat <section>`
- `theme crt|off`, `clear` (also `Ctrl+L`), `date`, `banner`
- A couple of easter eggs left for you to find.

Keyboard: `Tab` autocomplete · `↑/↓` history · `Ctrl+L` clear.

## Deploy to Vercel

```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

## License

MIT.

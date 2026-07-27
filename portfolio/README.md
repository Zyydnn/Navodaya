# Tech Universe — Portfolio

Dark-mode personal portfolio for an IT graduate. React + TypeScript + Vite + Tailwind CSS,
Framer Motion for scroll/reveal motion and React Three Fiber for the 3D pieces.

## Features

- Rocket-launch intro rendered with React Three Fiber, handing off to a terminal typing hero (`> Hello, I'm Zidan_`).
- 3D lanyard ID card driven by a verlet physics rig — drag it and it swings and settles.
- About section as a macOS-style terminal running `$ whoami`, `$ cat skills.txt`, `$ cat contact.json` with a typewriter effect.
- Skills: tech badges orbiting an avatar plus a glow-on-hover badge grid.
- Project cards with pointer-tracked 3D tilt and a parallax glare.
- Experience timeline styled as a git commit graph with pulsing nodes and a scroll-linked branch line.
- Contact form with a neon focus border, plus scroll progress bar, smooth scrolling and a terminal-block custom cursor.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle
npm run lint
```

## Customising

All copy lives in [`src/data.ts`](src/data.ts): name, role, ID-card details, skills, projects, timeline
and socials. Replace `public/profile.svg` with your own photo (any square image) and update
`profile.photo`. Palette and fonts are defined in `tailwind.config.js`.

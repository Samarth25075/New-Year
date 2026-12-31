# MIDNIGHT 2027 — A New Beginning

An interactive, cinematic New Year 2027 countdown and celebration website featuring a Three.js deep-space galaxy, metallic chrome-to-gold 2026→2027 transformation, realistic Canvas fireworks, champagne confetti, procedural Web Audio soundscape, private star-wish modal, and WhatsApp-ready personalized greetings.

## Features

- **Exact IST Midnight Sync:** Counts down strictly to `2027-01-01T00:00:00+05:30` using real timestamp differences (`Date.now()`), `requestAnimationFrame`, and `visibilitychange` recovery (with optional same-origin HTTP `Date` offset correction and local fallback).
- **Cinematic Opening (`IntroLoader`):** Under 3 seconds, auto-skipped when fewer than 15 seconds remain, after midnight, or with `prefers-reduced-motion`.
- **3D Deep-Space Environment (`GalaxyBackground`):** React Three Fiber starfield, layered purple/blue/gold nebula clouds, shooting stars, distant glowing horizon, mouse/touch parallax, gravitational collapse in the final second, and a lightweight Canvas 2D fallback when WebGL is unavailable.
- **Final 10-Second Transformation:** Full-screen pulse, expanding energy waves, screen shake, rising glow, escalating heartbeat audio, and gravitational collapse vortex.
- **Midnight Celebration Choreography (`0.0s → 3.5s`):** Golden burst → shockwave → `6` shatters into glowing metallic fragments and reforms into `7` → multicoloured fireworks → golden confetti → 3D metallic `HAPPY NEW YEAR 2027` → heartfelt message.
- **Interactive Celebration:** Click/tap anywhere to launch fireworks, **Make a Wish ✨** modal (private, localStorage-only, ascending particle burst), personalized URL greetings (`?name=Friend`), WhatsApp share, copy link, native share, and replay.
- **Procedural Web Audio Engine:** Space ambience, countdown ticks, collapse riser, midnight boom, firework pops, wish chime, and uplifting celebration music loop — no external audio dependencies.

## Development

```bash
npm install
npm run dev
```

### Testing & Preview URLs

- Normal live IST countdown: `http://localhost:5173/`
- Simulated 15-second countdown into full celebration: `http://localhost:5173/?preview=true`
- Immediate celebration view: `http://localhost:5173/?celebrate=true`
- Personalized greeting: `http://localhost:5173/?name=Friend`
- Personalized celebration preview: `http://localhost:5173/?celebrate=true&name=Friend`

> **Note:** Shared links generated inside the app automatically strip `preview` and `celebrate` parameters.

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this project to a GitHub/GitLab/Bitbucket repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy**. (`vercel.json` is already included.)

Or via CLI:

```bash
npx vercel --prod
```

## Deploy to Netlify

1. Push this project to a Git repository.
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
3. Netlify reads `netlify.toml` automatically (`npm run build` → `dist`).
4. Click **Deploy site**.

Or via CLI:

```bash
npm run build
npx netlify-cli deploy --prod --dir=dist
```

---

Made with ♥ for a brighter 2027

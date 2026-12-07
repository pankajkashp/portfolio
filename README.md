<div align="center">

# Pankaj Kashyap · Portfolio

**Full-Stack & AI Engineer · Final-year B.Tech CSE (AI) · Open to SDE roles, class of 2027**

A one-page portfolio built to show real work fast: a dot-matrix hero, a scroll-driven About, project cards that stack as you scroll, and one-tap contact on email or WhatsApp.

<img src="docs/screenshots/hero.jpg" alt="Hero: dot-matrix portrait next to the intro" width="100%" />

[Sections](#sections) · [Tech stack](#tech-stack) · [Run it locally](#run-it-locally) · [Edit the content](#edit-the-content) · [Structure](#project-structure)

</div>

---

## Sections

### Preloader
A `</>` builds itself out of flickering code characters while a fake `npm run build` log runs alongside. The percentage is tied to real page load.

<img src="docs/screenshots/preloader.jpg" alt="Preloader: a code glyph assembling from characters" width="100%" />

### Hero
The portrait is drawn with thousands of WebGL particles sampled from a photo. Move the cursor through it and the dots scatter, then spring back. On phones the portrait sits under the intro instead of behind it.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/mobile-hero.jpg" alt="Hero on mobile" /></td>
    <td width="50%"><img src="docs/screenshots/mobile-portrait.jpg" alt="Dot portrait on mobile" /></td>
  </tr>
</table>

### About
The word **PANKAJ** is a window: scrolling zooms through the letters into the desk photo, then the story slides in.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/about-portal.jpg" alt="About: zooming through the letters" /></td>
    <td width="50%"><img src="docs/screenshots/about.jpg" alt="About: headline over the desk photo" /></td>
  </tr>
</table>

### Skills
A full-width 3D map of the stack, with every tool linked to the projects that use it. Pick a project to light up exactly what it runs on.

<img src="docs/screenshots/skills.jpg" alt="Skills: 3D stack map" width="100%" />

### Projects
Two doors, closed by default: **Engineering projects** and **Client websites**. Hover opens one a crack; clicking floods the screen black and opens only that category. The browser back button closes the doors again.

Inside, project cards stack on top of each other as you scroll (photo on one side, details on the other). Each screenshot is first shown as a blueprint that a scan line peels away, and on hover a lens shows the blueprint underneath.

<img src="docs/screenshots/doors.jpg" alt="Projects: two category doors" width="100%" />

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/project-card.jpg" alt="Stacked project card" /></td>
    <td width="50%"><img src="docs/screenshots/blueprint-lens.jpg" alt="Blueprint lens on hover" /></td>
  </tr>
</table>

### Client websites (`/business`)
Sites built for businesses get their own light page: a car detailing studio, a video editor's portfolio and a real estate launch template.

<img src="docs/screenshots/business.jpg" alt="Business websites page" width="100%" />

### Certifications and Education
Certifications are credential passes that swing in from alternate sides, each linking to the certificate. Education years start as outlines and fill in as you scroll, latest first.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/certifications.jpg" alt="Certifications as passes" /></td>
    <td width="50%"><img src="docs/screenshots/education.jpg" alt="Education years filling on scroll" /></td>
  </tr>
</table>

### Contact
No form. One tap to email (or copy the address), one tap to a WhatsApp chat with a greeting already typed, and the profiles worth checking. A floating WhatsApp button stays on every page.

<img src="docs/screenshots/contact.jpg" alt="Contact: email, WhatsApp and profiles" width="100%" />

---

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React, TypeScript |
| Styling | Tailwind CSS 4, Bricolage Grotesque + Instrument Serif |
| Motion | Framer Motion, GSAP, Lenis smooth scroll |
| 3D and canvas | three.js, React Three Fiber (skills map), raw WebGL (dot portrait), Canvas 2D (preloader, blueprint) |
| State | Zustand |
| Email API | Resend (`/api/send`) |
| Data | Prisma schema (admin) |

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3001>.

Optional: copy `.env.example` to `.env.local` and set `RESEND_API_KEY` if you use the `/api/send` route. The public site works without it.

```bash
npm run build && npm start
```

## Edit the content

All visible content lives in `src/data/`, so most updates need no component changes.

| File | What it holds |
|---|---|
| `personal.ts` | Name, role, email, **WhatsApp number**, location |
| `projects.ts` | Engineering projects: problem, solution, flow, stack, links |
| `businessSites.ts` | Client websites shown behind the second door and on `/business` |
| `skills.ts`, `stack.ts` | Skills and the 3D stack map |
| `certifications.ts` | Credentials and their verify links |
| `education.ts` | Degrees and schools |
| `socials.ts` | GitHub, LinkedIn, LeetCode, Instagram |
| `seo.ts` | Titles and descriptions |

Images go in `public/` (`public/projects/` for project screenshots, `public/business/<site>/` for client sites).

## Project structure

```text
src/
├── app/            # Pages (/, /business, /admin) and API routes
├── components/
│   ├── layout/     # Navbar, preloader, code glyph
│   ├── sections/   # Hero, About, Skills, Projects, doors, Certifications, Education, Contact
│   ├── three/      # Dot portrait (WebGL)
│   ├── business/   # /business showcase
│   └── ui/         # Blueprint reveal, WhatsApp button, shared pieces
├── data/           # Portfolio content (edit this)
├── hooks/  lib/  providers/  store/
docs/screenshots/   # Images used in this README
```

## Contact

- Email: [pankajkashap26@gmail.com](mailto:pankajkashap26@gmail.com)
- LinkedIn: [pankajkashp](https://www.linkedin.com/in/pankajkashp/)
- GitHub: [pankajkashp](https://github.com/pankajkashp)

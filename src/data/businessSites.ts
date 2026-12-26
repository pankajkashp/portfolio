/**
 * Websites built for businesses (freelance work). Shown on /business, not on the main portfolio.
 * Add the next site (tiles showroom, retail store…) as another entry.
 */
export interface BusinessSite {
  id: string;
  name: string;
  kind: string;
  tagline: string;
  summary: string;
  /** What the site does, in a business owner's words. */
  features: string[];
  rebrand: string;
  stack: string[];
  cover: string;
  githubUrl?: string;
  liveUrl?: string;
  beforeAfter?: { before: string; after: string };
  finishes?: { label: string; src: string }[];
  /** Caption above the finishes switcher. */
  finishesTitle?: string;
}

const base = '/business/noirgloss';

export const businessSites: BusinessSite[] = [
  {
    id: 'noirgloss',
    name: 'NOIR&GLOSS',
    kind: 'Car detailing studio',
    tagline: 'Armor for your paint.',
    summary:
      'A showcase site for a studio that does paint protection film, ceramic coating and paint correction. The scroll works like a camera: it walks from the street, through the showroom glass, into the car, and shows what the film does to every panel.',
    features: [
      'A spinning-wheel intro, then the scroll pushes through the showroom glass to the car',
      'Seven panels lift off one by one, each showing what the film protects it from',
      'A drag-to-compare before and after of real paint',
      'A studio view that switches the car between PPF, ceramic, satin and colour wrap',
      'Every button leads to booking an inspection on WhatsApp or a call',
    ],
    rebrand: 'Name, copy, photos and contact details live in one file, so it can carry your studio’s brand in a day.',
    stack: ['Next.js', 'GSAP ScrollTrigger', 'Lenis', 'Tailwind CSS'],
    cover: `${base}/cover-live.jpg`,
    githubUrl: 'https://github.com/pankajkashp/Car_Detailer',
    liveUrl: 'https://noirgloss.vercel.app/',
    beforeAfter: { before: `${base}/before.webp`, after: `${base}/after.webp` },
    finishes: [
      { label: 'Gloss PPF', src: `${base}/studio_ppf.webp` },
      { label: 'Ceramic', src: `${base}/studio_ceramic.webp` },
      { label: 'Satin PPF', src: `${base}/studio_mate_ppf.webp` },
      { label: 'Colour PPF', src: `${base}/studio_color_ppf.webp` },
      { label: 'Wrap', src: `${base}/studio_wrap.webp` },
    ],
  },
  {
    id: 'khaak',
    name: 'KHAAK',
    kind: 'Sneaker brand · concept',
    tagline: 'Built in dust. Tested in rain.',
    summary:
      'A launch site for a made-up Indian sneaker brand, built as a design and motion study. Scroll walks you down a rainy lane into the store, a sneaker forms out of 60,000 dust points, and each colour re-themes the whole page.',
    features: [
      'A scroll-driven walk from a rainy street into the store',
      'A sneaker made of dust that the cursor blows apart',
      'Four colourways that re-theme the whole page',
      'A drag-to-compare rain test and a design-sketch lens',
    ],
    rebrand: 'Copy, numbers and themes live in config files, so it can carry another product launch.',
    stack: ['Next.js', 'React Three Fiber', 'GSAP ScrollTrigger', 'Lenis', 'matter-js', 'Tailwind CSS'],
    cover: '/business/khaak/cover.jpg',
    githubUrl: 'https://github.com/pankajkashp/khaak',
    liveUrl: 'https://khaak-orcin.vercel.app/',
  },
  {
    id: 'piyush-upadhyay',
    name: 'Piyush Upadhyay',
    kind: 'Video editor portfolio · client site',
    tagline: 'Turning potential into brands.',
    summary:
      'A portfolio for a video editor who pitches to agencies and brands abroad. It is built like a vintage film studio: the visitor sees real work in the first ten seconds and can book a project or open WhatsApp in two clicks from anywhere on the page.',
    features: [
      'A 3D hero with a film reel and clapperboard that follow the cursor',
      'Five category doors: each one opens and plays a preview of that kind of work inside',
      'Selected work in a filterable grid, with a case study for every piece',
      'An editor-style timeline with a monitor, tracks and a playhead',
      'Only one video plays at a time, and nothing loads until it is needed, so the page stays fast on phones',
    ],
    rebrand:
      'Projects, services, stats and contact details live in JSON files, so new work goes up without touching code.',
    stack: ['Next.js', 'React Three Fiber', 'GSAP', 'Lenis', 'Tailwind CSS'],
    cover: '/business/video-portfolio/cover-live.jpg',
    githubUrl: 'https://github.com/pankajkashp/Client_portfolio',
    liveUrl: 'https://piyushupadhyay.me/',
  },
  {
    id: 'mvp-real-estate',
    name: 'MVP · Most Valuable Property',
    kind: 'Real estate launch site · template',
    tagline: 'From the sky, into the flat.',
    summary:
      'A launch site for a residential tower, made as a template for builders and property dealers. The scroll works like a camera: it drops out of the clouds to the tower, onto a balcony and through the home. An AI assistant finds homes for the visitor and books the site visit. The project and listings are a demo.',
    features: [
      'Scroll-scrubbed camera shots: sky, tower, balcony, then a walk through the home',
      'The tower splits into its floors as you scroll',
      'One room in morning, golden-hour and night light, on a time slider',
      'A floor-by-floor home picker with filters and an EMI estimate',
      'MVP AI: a chat assistant that finds homes, moves the tower to them and saves leads to Google Sheets',
    ],
    rebrand:
      'Tower, units, prices and builder details live in data files, so a new project goes live without rebuilding the site.',
    stack: ['Next.js', 'GSAP ScrollTrigger', 'Lenis', 'Tailwind CSS', 'LLM chat (Groq / Gemini)', 'Google Apps Script'],
    cover: '/business/real-estate/cover-live.jpg',
    githubUrl: 'https://github.com/pankajkashp/realestate',
    liveUrl: 'https://mvpproperties.vercel.app/',
    finishesTitle: 'The same room, morning to night.',
    finishes: [
      { label: 'Morning', src: '/business/real-estate/day.webp' },
      { label: 'Golden hour', src: '/business/real-estate/dusk.webp' },
      { label: 'Night', src: '/business/real-estate/night.webp' },
    ],
  },
  {
    id: 'velvet-cocktail',
    name: 'Velvet',
    kind: 'Cocktail bar site',
    tagline: 'Sip the spirit of summer.',
    summary:
      'A one-page site for a cocktail bar. Drink menus online are usually a plain list, but a bar sells a mood, so here the menu unfolds as you scroll: headlines split and slide in, the glass and garnish move with the page, and every drink gets its own moment.',
    features: [
      'Scroll-linked GSAP timelines that reveal the bar section by section',
      'Split-text headlines that animate letter by letter',
      'A cocktail menu that switches drinks with a smooth slide',
      'Layouts tuned for phones, tablets and desktops',
    ],
    rebrand: 'Drinks, prices and copy live in one data file, so it can carry another bar’s menu and name quickly.',
    stack: ['React', 'Vite', 'GSAP', 'ScrollTrigger', 'SplitText', 'Tailwind CSS'],
    cover: '/business/cocktail/cover.jpg',
    githubUrl: 'https://github.com/pankajkashp/cocktail',
    liveUrl: 'https://thecocktail.vercel.app/',
  },
];

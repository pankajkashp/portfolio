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
    cover: `${base}/cover.jpg`,
    githubUrl: 'https://github.com/pankajkashp/Car_Detailer',
    beforeAfter: { before: `${base}/before.webp`, after: `${base}/after.webp` },
    finishes: [
      { label: 'Gloss PPF', src: `${base}/studio_ppf.webp` },
      { label: 'Ceramic', src: `${base}/studio_ceramic.webp` },
      { label: 'Satin PPF', src: `${base}/studio_mate_ppf.webp` },
      { label: 'Colour PPF', src: `${base}/studio_color_ppf.webp` },
      { label: 'Wrap', src: `${base}/studio_wrap.webp` },
    ],
  },
];

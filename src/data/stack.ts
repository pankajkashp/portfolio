import { projects } from './projects';

export interface StackGroup {
  id: string;
  name: string;
  /** One plain sentence on what this layer covers. */
  blurb: string;
}

export interface StackSkill {
  id: string;
  name: string;
  group: string;
  /** Project IDs where this skill was actually used. */
  usedIn: string[];
}

export const stackGroups: StackGroup[] = [
  { id: 'frontend', name: 'Frontend', blurb: 'Interfaces that load fast and move with intent.' },
  { id: 'backend', name: 'Backend & data', blurb: 'APIs, databases and the plumbing between them.' },
  { id: 'ai', name: 'AI & ML', blurb: 'Models that score, classify and review.' },
  { id: 'systems', name: 'Security & systems', blurb: 'Auth, access control and the parts that must not break.' },
  { id: 'cloud', name: 'Cloud & DevOps', blurb: 'Shipping, hosting and keeping history clean.' },
  { id: 'integrations', name: 'Integrations', blurb: 'Payments, media and messaging for real businesses.' },
];

/**
 * `match` lists technology names as written in projects.ts; `extra` adds project IDs
 * where the README shows the skill in use even though it isn't in the tech list.
 */
const raw: { name: string; group: string; match?: string[]; extra?: string[] }[] = [
  // Frontend
  { name: 'React', group: 'frontend', match: ['React', 'Next.js'] },
  { name: 'Next.js', group: 'frontend' },
  { name: 'TypeScript', group: 'frontend' },
  { name: 'JavaScript', group: 'frontend', extra: ['5'] },
  { name: 'Tailwind CSS', group: 'frontend' },
  { name: 'Framer Motion', group: 'frontend' },
  { name: 'GSAP', group: 'frontend', match: ['GSAP', 'ScrollTrigger', 'SplitText'] },
  { name: 'Vite', group: 'frontend' },
  { name: 'HTML & CSS', group: 'frontend' },

  // Backend & data
  { name: 'Node.js', group: 'backend' },
  { name: 'Express', group: 'backend' },
  { name: 'FastAPI', group: 'backend' },
  { name: 'REST APIs', group: 'backend', extra: ['1', '2', '7'] },
  { name: 'PostgreSQL', group: 'backend' },
  { name: 'Prisma', group: 'backend' },
  { name: 'Supabase', group: 'backend' },
  { name: 'MongoDB', group: 'backend' },
  { name: 'SQL', group: 'backend', extra: ['1'] },

  // AI & ML
  { name: 'Python', group: 'ai' },
  { name: 'scikit-learn', group: 'ai' },
  { name: 'Machine learning', group: 'ai', extra: ['1'] },
  { name: 'Gemini API', group: 'ai' },
  { name: 'Data processing', group: 'ai', extra: ['1'] },

  // Security & systems
  { name: 'JWT auth', group: 'systems', match: ['NextAuth.js'], extra: ['7'] },
  { name: 'Webhooks', group: 'systems', extra: ['1'] },
  { name: 'Server-sent events', group: 'systems', extra: ['1'] },
  { name: 'API security', group: 'systems', extra: ['1'] },
  { name: 'Role-based access', group: 'systems', extra: ['7'] },
  { name: 'Multi-tenant systems', group: 'systems' },

  // Cloud & DevOps
  { name: 'Docker', group: 'cloud' },
  { name: 'Vercel', group: 'cloud', extra: ['4'] },
  { name: 'Neon', group: 'cloud' },
  { name: 'AWS', group: 'cloud' },
  { name: 'Git & GitHub', group: 'cloud' },
  { name: 'CI & testing', group: 'cloud', extra: ['7'] },

  // Integrations
  { name: 'Razorpay', group: 'integrations', match: ['Razorpay', 'Razorpay API'] },
  { name: 'Cloudinary', group: 'integrations' },
  { name: 'WhatsApp', group: 'integrations' },
  { name: 'Figma', group: 'integrations' },
  { name: 'Linux', group: 'integrations' },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const stackSkills: StackSkill[] = raw.map((s) => {
  const names = s.match ?? [s.name];
  const used = new Set(projects.filter((p) => p.technologies.some((t) => names.includes(t))).map((p) => p.id));
  s.extra?.forEach((id) => used.add(id));
  return {
    id: slug(s.name),
    name: s.name,
    group: s.group,
    usedIn: projects.map((p) => p.id).filter((id) => used.has(id)),
  };
});

export const stackProjects = projects.map((p) => ({ id: p.id, title: p.title }));

/** The skills I lean on most — shown larger and brighter in the skill container. */
export const coreSkillIds = [
  'react',
  'next-js',
  'typescript',
  'javascript',
  'tailwind-css',
  'node-js',
  'express',
  'mongodb',
  'postgresql',
  'python',
  'fastapi',
  'machine-learning',
];

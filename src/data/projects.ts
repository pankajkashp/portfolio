export interface Project {
  id: string;
  title: string;
  /** One line: what it does, for whom. Shown on cards and in the command palette. */
  description: string;
  /** Short category shown next to the title. */
  kind: string;
  /** What was wrong before this existed. */
  problem: string;
  /** What was built and how it works. */
  solution: string;
  /** The real flow of the product, step by step (from the project README). */
  flow: string[];
  /** Concrete things the project does — no invented metrics. */
  highlights: string[];
  /** Optional honest status, e.g. work in progress. */
  status?: string;
  thumbnail: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export const projectCategories = ['All', 'AI / ML', 'Full Stack', 'Creative Dev', 'Productivity'];

export const projects: Project[] = [
  {
    id: '1',
    title: 'RecoverAI',
    kind: 'Payments + machine learning',
    description: 'Turns failed payments into revenue you can safely win back.',
    problem:
      'When a payment fails, most stores either give up on it or retry blindly. Blind retries on stolen or permanently declined cards trigger fraud flags and bank blocks.',
    solution:
      'A webhook-driven pipeline that classifies every failed Razorpay payment, applies hard safety rules, asks an ML model to score the unclear cases, and sends a recovery link only when a retry is safe.',
    flow: ['Detect', 'Analyze', 'Decide', 'Recover', 'Verify'],
    highlights: [
      'Safety rules stop retries on stolen or permanently declined cards',
      'A scikit-learn model scores unclear failures; 65% or higher retries, the rest go to review',
      'Only payments confirmed by Razorpay webhooks count as recovered',
      'Live dashboard updates over server-sent events',
    ],
    thumbnail: '/projects/recoverai.png',
    technologies: [
      'Next.js',
      'TypeScript',
      'Node.js',
      'Express',
      'Python',
      'FastAPI',
      'scikit-learn',
      'PostgreSQL',
      'Prisma',
      'Razorpay API',
      'Docker',
    ],
    githubUrl: 'https://github.com/pankajkashp/RecoverAI',
    liveUrl: '',
  },
  {
    id: '2',
    title: 'CodeSage',
    kind: 'AI developer tool',
    description: 'Code review that tells you what to change, where, and why.',
    problem:
      'Most AI reviewers either flag syntax nitpicks or rewrite code that already works, so you can’t tell what actually matters.',
    solution:
      'Paste a file and get a score, findings tied to line numbers, a complexity comparison, and an improved version with only the changed lines highlighted. If the code is already good, it says so.',
    flow: ['Paste', 'Review', 'Score', 'Compare', 'Copy'],
    highlights: [
      'Original and improved files side by side, with red/green change highlights',
      'Time and space complexity compared before and after',
      'Every finding explains why the change is needed',
      'Leaves correct code alone instead of inventing a rewrite',
    ],
    thumbnail: '/projects/code.png',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Gemini API', 'Node.js', 'Supabase', 'Framer Motion'],
    githubUrl: 'https://github.com/pankajkashp/CodeReview',
    liveUrl: 'https://codesage.tech',
  },
  {
    id: '4',
    title: 'Raju Kirana Store',
    kind: 'Local e-commerce',
    description: 'An online shop for a neighbourhood grocer, with orders that land straight in WhatsApp.',
    problem:
      'Small kirana shops don’t need a payment gateway or a flashy storefront. They need customers to find staples fast and send a clear order.',
    solution:
      'A practical storefront with category filters, search and a persistent cart. Checkout turns the cart into a ready-to-send WhatsApp message for the shop owner.',
    flow: ['Browse', 'Add to cart', 'Checkout', 'WhatsApp order'],
    highlights: [
      'Checkout writes a formatted WhatsApp order, no payment gateway needed',
      'Cart drawer with live subtotal and delivery charges',
      'Scrolling categories and stacked cards designed for phones',
    ],
    thumbnail: '/projects/kirana.png',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'WhatsApp'],
    githubUrl: 'https://github.com/pankajkashp/kirana-store',
    liveUrl: 'https://smartkirana.vercel.app',
  },
  {
    id: '5',
    title: 'Cocktail',
    kind: 'Motion design',
    description: 'A cocktail bar site where the menu unfolds as you scroll.',
    problem: 'Drink menus online are usually a plain list. A bar sells a mood, and the site should too.',
    solution:
      'A single-page experience driven by GSAP ScrollTrigger and SplitText, with layouts that adapt across screen sizes.',
    flow: ['Scroll', 'Reveal', 'Pour', 'Menu'],
    highlights: [
      'Scroll-linked GSAP timelines and split-text headlines',
      'Responsive layouts tuned per breakpoint with react-responsive',
    ],
    thumbnail: '/projects/cocktail.png',
    technologies: ['React', 'Vite', 'GSAP', 'ScrollTrigger', 'SplitText', 'Tailwind CSS'],
    githubUrl: 'https://github.com/pankajkashp/cocktail.git',
    liveUrl: '',
  },
  {
    id: '6',
    title: 'FocusZen',
    kind: 'Productivity',
    description: 'Plan your day, run deep-focus sessions, and watch your streak grow.',
    problem: 'To-do lists say what to do, but not whether you actually focused on it.',
    solution:
      'A focus workspace that pairs a task planner with a session timer, then turns finished sessions into streaks, goals and a focus history calendar.',
    flow: ['Plan', 'Focus', 'Track', 'Review'],
    highlights: [
      'Only finished focus blocks count as sessions',
      'Weekly and monthly focus history with streaks',
      'Sessions saved locally, so it works offline',
    ],
    thumbnail: '/projects/f2.png',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router'],
    githubUrl: 'https://github.com/pankajkashp/focuszen',
    liveUrl: '',
  },
];

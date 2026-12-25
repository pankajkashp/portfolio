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
  /** Optional measured results, shown on the card. Only numbers that were actually tested. */
  proof?: string[];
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
      'Tuned for recall: 91.3% recall and 71.6% accuracy on 5,000 synthetic payment records',
      'Webhook intake load-tested with 100 concurrent requests, all successful',
    ],
    proof: ['91.3% recall on 5,000 synthetic payments', '100 concurrent webhooks, 100% handled'],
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
    technologies: ['React', 'Node.js', 'Express', 'Gemini API', 'JavaScript', 'Supabase', 'GSAP', 'Vite'],
    githubUrl: 'https://github.com/pankajkashp/CodeReview',
    liveUrl: 'https://codesage.tech',
  },
  {
    id: '7',
    title: 'Krikbuzz Live',
    kind: 'Real-time web app',
    description: 'A live cricket match centre that never misses a ball.',
    problem:
      'Live scores usually lag or skip when the network drops, and fans come back with no idea what they missed.',
    solution:
      'A match centre that saves every ball in order, streams it to all fans over WebSockets, and replays whatever a fan missed when they reconnect. Fans can also predict overs, chat and ask questions about the match.',
    flow: ['Bowl', 'Save', 'Stream', 'Replay', 'Predict'],
    highlights: [
      'Every ball reaches every fan live, and missed balls replay in order after a reconnect',
      'Over predictions with points and a live leaderboard, plus a moderated fan chat',
      'Ask the match by text or voice in English and Hindi; the numbers come from the database, never from the AI',
      'Tested on the live site with 50 fans for 45 seconds: no missed or repeated balls, slowest delivery 275 ms',
    ],
    proof: ['50 fans tested live, 0 balls missed'],
    thumbnail: '/projects/krikbuzz.jpg',
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'WebSockets', 'Express', 'Prisma', 'Redis', 'Tailwind CSS', 'Vite', 'Gemini API'],
    githubUrl: 'https://github.com/pankajkashp/Cricket_buzz',
    liveUrl: 'https://krikbuzz-live-wdc8.onrender.com',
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

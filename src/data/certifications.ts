export interface Certification {
  title: string;
  issuer: string;
  year: string;
  description: string;
  id: string;
  image?: string;
  fileUrl?: string;
  verificationUrl?: string;
}

export const certifications: Certification[] = [
  {
    title: 'AWS AI Practitioner Essentials',
    issuer: 'Amazon Web Services',
    year: '2024',
    description: 'AI and machine learning fundamentals on AWS: generative AI, foundation models and using them responsibly.',
    id: 'AWS-AIP-24',
  },
  {
    title: 'Palo Alto Networks Cybersecurity Foundation',
    issuer: 'Palo Alto Networks',
    year: '2024',
    description: 'Network security, threat prevention and how enterprise firewalls keep systems and data safe.',
    id: 'PA-CYBER-24',
    fileUrl: '/palo.pdf'
  },
  {
    title: "Developer's Night Workshop",
    issuer: 'Tech Community',
    year: '2024',
    description: 'A hands-on build night on full-stack development and cloud architecture, solving problems as a team.',
    id: 'DN-2024',
    fileUrl: '/developers-night.pdf'
  }
];

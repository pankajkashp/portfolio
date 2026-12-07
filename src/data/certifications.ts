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
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    year: '2024',
    description: 'Core AWS services, security, pricing and architecture basics: what it takes to run an app on the cloud responsibly.',
    id: 'AWS-CCP-24',
    verificationUrl: 'https://aws.amazon.com/verification'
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

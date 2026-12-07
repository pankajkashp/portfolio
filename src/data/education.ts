export interface Education {
  degree: string;
  institution: string;
  year: string;
  description: string;
}

export const education: Education[] = [
  {
    degree: 'B.Tech, Computer Science & Engineering (AI)',
    institution: 'KIET Group of Institutions, Ghaziabad',
    year: '2023 – 2027',
    description: 'Specialising in Artificial Intelligence. Most of the products on this site were built alongside the degree, taking what the classroom teaches and putting it to work on real problems.'
  },
  {
    degree: 'Class 12, Science',
    institution: 'GSSS Ranghar Nangal',
    year: '2022',
    description: 'Science stream with Biology, completed with 92.3%.'
  },
  {
    degree: 'Diploma in Computer Applications',
    institution: 'Guru Nanak Dev University',
    year: '2023',
    description: 'Foundations in computer applications, programming basics and internet technologies.',
  },
  {
    degree: 'Class 10',
    institution: 'DAV High School, Batala, Punjab',
    year: '2020',
    description: 'Completed with 89%, with a strong base in mathematics and science.',
  }
];

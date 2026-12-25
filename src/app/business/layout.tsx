import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Websites for businesses | Pankaj Kashyap',
  description:
    'Websites Pankaj designs and builds for local businesses: car detailing studios, showrooms and shops, shaped around how customers buy.',
};

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return children;
}

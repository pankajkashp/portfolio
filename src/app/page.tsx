'use client';

import { useCallback, useState } from 'react';
import { HeroLanding } from '@/components/sections/HeroLanding';
import { About } from '@/components/sections/About';
import { Skills } from '@/components/sections/Skills';
import { Projects } from '@/components/sections/Projects';
import { Certifications } from '@/components/sections/Certifications';
import { Education } from '@/components/sections/Education';
import { Contact } from '@/components/sections/Contact';
import { Preloader } from '@/components/layout/Preloader';
import { Navbar } from '@/components/layout/Navbar';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export default function Home() {
  const [loading, setLoading] = useState(true);
  // The preloader decides when to reveal (real load progress, once per session) — no fixed delay.
  const reveal = useCallback(() => setLoading(false), []);

  return (
    <main className="relative bg-[#06060a] overflow-hidden" id="home">
      <Preloader onReveal={reveal} />
      
      {!loading && (
        <>
          <Navbar />
          <HeroLanding />

          <Skills />
          <Projects />
          <Certifications />
          <Education />
          <About />
          <Contact />
          <WhatsAppButton />
        </>
      )}
    </main>
  );
}

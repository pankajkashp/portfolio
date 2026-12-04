'use client';

import { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { SmoothScrollProvider } from './SmoothScrollProvider';
import { CinematicBackground } from '@/components/effects/CinematicBackground';

import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { usePerformanceProfile } from '@/hooks/usePerformanceProfile';

const CustomCursor = dynamic(() => import('@/components/cursor/CustomCursor').then((mod) => mod.CustomCursor), {
  ssr: false,
});

export function AppProviders({ children }: { children: ReactNode }) {
  const { shouldEnableHeavyEffects } = usePerformanceProfile();
  // /business is its own light-themed site: none of the portfolio's chrome (background, frame, cursor) there.
  const isPortfolio = !usePathname()?.startsWith('/business');

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        {isPortfolio && <CinematicBackground />}
        {isPortfolio && <div className="fixed inset-4 md:inset-6 rounded-[1.8rem] border border-white/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03),0_0_40px_rgba(0,0,0,0.35)] pointer-events-none z-20" />}

        {isPortfolio && shouldEnableHeavyEffects ? <CustomCursor /> : null}
        <Toaster theme="dark" position="top-right" richColors />
        <div className="relative z-10">
          {children}
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

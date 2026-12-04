'use client';

import { useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, GitBranch, ArrowUpRight } from 'lucide-react';
import { Project } from '@/data/projects';
import Image from 'next/image';

interface ProjectModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export const ProjectModal = ({ project, isOpen, onClose }: ProjectModalProps) => {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // ESC key handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, handleKeyDown]);

  if (!isMounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && project && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-5 md:p-8 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/85 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal Dialog Window */}
          <motion.div
            className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#080910] border border-white/10 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden z-10"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} case study`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-6 md:px-8 py-5 bg-[#080910]/95 backdrop-blur-md border-b border-white/10 z-30">
              <div className="flex items-center gap-3 min-w-0">
                <h2 className="type-wide text-lg md:text-2xl font-bold text-white tracking-tight truncate">
                  {project.title}
                </h2>
                <span className="hidden md:inline text-sm text-[var(--mist)] truncate">{project.kind}</span>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#a855f7] hover:bg-[#9333ea] text-white transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                  >
                    <span>Open live site</span>
                    <ExternalLink size={13} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white/5 hover:bg-white/10 text-white/90 border border-white/10 transition-colors"
                  >
                    <GitBranch size={13} />
                    <span>View code</span>
                  </a>
                )}

                <button
                  onClick={onClose}
                  className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/5 hover:bg-white text-white/60 hover:text-black border border-white/10 flex items-center justify-center transition-all duration-200"
                  aria-label="Close project modal"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Body */}
            <div
              className="flex-1 overflow-y-auto modal-scroll px-6 md:px-10 py-7 md:py-9 space-y-8"
              data-lenis-prevent
            >
              {/* Project Image */}
              <div className="relative w-full aspect-video md:aspect-[16/9] rounded-2xl md:rounded-3xl bg-[#090a10] border border-white/10 overflow-hidden">
                <Image
                  src={project.thumbnail}
                  alt={project.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 80vw"
                  priority
                  className="object-contain p-2 md:p-4"
                />
              </div>

              {/* Story */}
              <div className="space-y-4">
                <p className="text-2xl md:text-3xl leading-snug text-[var(--bone)] max-w-[34ch]">
                  {project.description}
                </p>
                {project.status && (
                  <span className="inline-block rounded-full border border-[#a855f7]/40 px-2.5 py-0.5 text-[12px] text-[#d8b4fe]">
                    {project.status}
                  </span>
                )}
              </div>

              <dl className="grid gap-6 md:grid-cols-2 md:gap-10">
                <div>
                  <dt className="mb-2 text-sm text-[var(--mist)]">The problem</dt>
                  <dd className="text-base leading-relaxed text-white/80">{project.problem}</dd>
                </div>
                <div>
                  <dt className="mb-2 text-sm text-[var(--mist)]">What I built</dt>
                  <dd className="text-base leading-relaxed text-white/80">{project.solution}</dd>
                </div>
              </dl>

              <div>
                <h3 className="mb-3 text-sm font-normal tracking-normal text-[var(--mist)]">How it works</h3>
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
                  {project.flow.map((step, i) => (
                    <li key={step} className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-3 text-sm text-white/85">
                        <span className="grid size-6 place-items-center rounded-full bg-[#a855f7] text-[11px] text-white tabular-nums">{i + 1}</span>
                        {step}
                      </span>
                      {i < project.flow.length - 1 && <span aria-hidden className="h-px w-4 bg-white/20" />}
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-normal tracking-normal text-[var(--mist)]">What it does</h3>
                <ul className="grid gap-2.5">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-base leading-relaxed text-white/80">
                      <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-[#a855f7]" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-normal tracking-normal text-[var(--mist)]">Built with</h3>
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech} className="rounded-md border border-white/10 px-2.5 py-1 text-[13px] text-white/75">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prominent Action Links & Close */}
              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#a855f7] hover:bg-[#9333ea] text-white font-semibold text-sm transition-all shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                    >
                      <span>Open live site</span>
                      <ArrowUpRight size={15} />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm border border-white/10 transition-colors"
                    >
                      <GitBranch size={15} />
                      <span>View code</span>
                    </a>
                  )}
                </div>

                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] text-white/60 hover:text-white border border-white/10 text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

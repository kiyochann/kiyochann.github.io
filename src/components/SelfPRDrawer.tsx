import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { PROFILE, SELF_PR } from '../data/portfolio';
import { acquireScrollLock, releaseScrollLock } from '../utils/scrollLock';

interface SelfPRDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SelfPRDrawer({ open, onClose }: SelfPRDrawerProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    acquireScrollLock('self-pr-drawer');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      releaseScrollLock('self-pr-drawer');
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          key="self-pr-drawer-root"
          className="fixed inset-0 z-50 flex justify-end overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pr-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#67323B]/24 cursor-pointer overscroll-none touch-none"
            aria-hidden="true"
          />

          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.2,
              ease: [0.16, 1, 0.3, 1]
            }}
            className="pointer-events-auto relative z-10 flex h-dvh w-[95vw] sm:w-[78vw] md:w-[74vw] lg:w-[68vw] max-w-[1000px] flex-col border-l border-[#67323B]/25 bg-[#ECE0A9]/95 backdrop-blur-[12px] text-[#67323B] shadow-[inset_1px_0_0_rgba(255,254,238,0.55),-14px_0_36px_rgba(103,50,59,0.16)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#67323B]/25 bg-[#745350]/95 px-5 sm:px-6 py-4 text-[#FFFEEE] shrink-0">
              <div className="flex items-center gap-2.5 font-mono-spec text-xs text-[#F2CE79]">
                <span className="inline-block h-[3px] w-4 bg-[#F2CE79]" aria-hidden="true" />
                <span>自己PR・強み・就職活動の軸</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-[#F2CE79]/50 bg-[#67323B]/50 px-2.5 text-xs font-medium text-[#F2CE79] transition-tactile hover:bg-[#F2CE79] hover:text-[#67323B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE79]"
              >
                <span className="hidden sm:inline">閉じる</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-[#C8625C] text-[#FFFEEE] px-6 py-5 border-b border-[#E9DEBB] shrink-0">
              <div className="mb-2 h-[3px] w-10 bg-[#F2CE79]" aria-hidden="true" />
              <h2 id="pr-drawer-title" className="font-display text-2xl sm:text-3xl font-bold text-[#FFFEEE]">
                {PROFILE.name} — 自己PR
              </h2>
              <p className="mt-1 font-mono-spec text-[11px] text-[#FFFEEE]/75">
                {PROFILE.roleTitle} · {PROFILE.affiliation}
              </p>
            </div>

            <div
              data-scroll-allow="self-pr-drawer"
              className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-4"
            >
              <section className="border border-[#745350]/30 bg-[#FFFEEE] p-5 space-y-3">
                <h3 className="font-display text-xl font-bold text-[#67323B] border-b border-[#E9DEBB] pb-2">
                  {SELF_PR.headline}
                </h3>
                {SELF_PR.introParagraphs.map((para) => (
                  <p key={para} className="text-sm leading-[1.85] text-[#67323B]">
                    {para}
                  </p>
                ))}
              </section>

              <section className="space-y-3">
                <h3 className="font-mono-spec text-xs font-semibold text-[#8B6D69] px-1 pt-2">
                  3つの強み
                </h3>
                <div className="space-y-3">
                  {SELF_PR.strengths.map((item) => (
                    <div
                      key={item.title}
                      className="border border-[#745350]/30 bg-[#FFFEEE] p-5 space-y-2"
                    >
                      <h4 className="border-b border-[#E9DEBB] pb-2 text-base font-bold text-[#67323B]">
                        {item.title}
                      </h4>
                      <p className="text-sm leading-[1.8] text-[#67323B]">{item.body}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border border-[#745350]/40 border-t-[3px] border-t-[#C8625C] bg-[#FFFEEE] p-5 space-y-3">
                <h3 className="font-mono-spec text-xs font-semibold text-[#C8625C]">
                  就職活動の軸・将来のビジョン
                </h3>
                {SELF_PR.visionParagraphs.map((para) => (
                  <p key={para} className="text-sm leading-[1.85] text-[#67323B]">
                    {para}
                  </p>
                ))}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

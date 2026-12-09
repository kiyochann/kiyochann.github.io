import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, ExternalLink, Play, X } from 'lucide-react';
import type { WorkItem } from '../data/portfolio';
import { acquireScrollLock, releaseScrollLock } from '../utils/scrollLock';

interface WorkDrawerProps {
  work: WorkItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  currentIndexLabel?: string;
}

export function WorkDrawer({
  work,
  onClose,
  onPrev,
  onNext,
  currentIndexLabel
}: WorkDrawerProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setVideoFailed(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [work?.id]);

  useEffect(() => {
    if (!work) return;
    acquireScrollLock('work-drawer');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      releaseScrollLock('work-drawer');
    };
  }, [work, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {work && (
        <div
          key="project-drawer-root"
          className="fixed inset-0 z-50 flex justify-end overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-drawer-title"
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
            className="pointer-events-auto relative z-10 flex h-dvh w-[95vw] sm:w-[82vw] md:w-[78vw] lg:w-[74vw] xl:w-[70vw] max-w-[1140px] flex-col border-l border-[#67323B]/25 bg-[#ECE0A9]/95 backdrop-blur-[12px] text-[#67323B] shadow-[inset_1px_0_0_rgba(255,254,238,0.55),-14px_0_36px_rgba(103,50,59,0.16)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#67323B]/25 bg-[#745350]/95 px-5 sm:px-8 py-3.5 text-[#FFFEEE] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-block h-[3px] w-4 bg-[#F2CE79] shrink-0" aria-hidden="true" />
                {work.index && (
                  <span className="font-mono-spec text-xs font-semibold text-[#F2CE79] shrink-0">
                    {work.index}
                  </span>
                )}
                {currentIndexLabel && (
                  <span className="font-mono-spec text-[11px] text-[#FFFEEE]/65 shrink-0">
                    ({currentIndexLabel})
                  </span>
                )}
                <span className="font-mono-spec text-xs text-[#FFFEEE]/75 truncate">
                  {work.genre}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(onPrev || onNext) && (
                  <div className="flex items-center border border-[#F2CE79]/40 bg-[#67323B]/50 mr-1">
                    <button
                      type="button"
                      onClick={onPrev}
                      disabled={!onPrev}
                      aria-label="前の作品"
                      className="flex h-8 w-8 items-center justify-center text-[#FFFEEE]/85 transition-tactile hover:bg-[#C8625C] hover:text-[#FFFEEE] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F2CE79]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="h-4 w-[1px] bg-[#F2CE79]/30" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={onNext}
                      disabled={!onNext}
                      aria-label="次の作品"
                      className="flex h-8 w-8 items-center justify-center text-[#FFFEEE]/85 transition-tactile hover:bg-[#C8625C] hover:text-[#FFFEEE] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F2CE79]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="閉じる"
                  className="inline-flex h-8 items-center gap-1.5 border border-[#F2CE79]/50 bg-[#67323B]/50 px-2.5 text-xs font-medium text-[#F2CE79] transition-tactile hover:bg-[#F2CE79] hover:text-[#67323B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE79]"
                >
                  <span className="hidden sm:inline">閉じる</span>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              data-scroll-allow="work-drawer"
              className="flex-1 overflow-y-auto overscroll-contain"
            >
              <div key={work.id} className="animate-content-settle">
                <div className="aspect-video w-full border-b border-[#28282B]/25 bg-[#141415]">
                  {videoFailed ? (
                    work.youtubeId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${work.youtubeId}?rel=0&modestbranding=1`}
                        title={`${work.title} YouTube`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <img
                        src={work.posterSrc}
                        alt={work.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    )
                  ) : (
                    <video
                      key={work.videoSrc}
                      src={work.videoSrc}
                      poster={work.posterSrc}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      onError={() => setVideoFailed(true)}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>

                <div className="bg-[#FFFEEE] text-[#67323B] px-6 sm:px-8 py-5 border-b border-[#E9DEBB]">
                  <h2
                    id="work-drawer-title"
                    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#67323B]"
                  >
                    {work.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 font-mono-spec text-[11px] text-[#8B6D69]">
                    <span>{work.role}</span>
                    {work.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>制作期間 {work.duration}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-5">
                  <section className="border border-[#745350]/25 bg-[#FFFEEE] p-5 sm:p-6 space-y-2.5">
                    <h3 className="font-mono-spec text-[11px] font-medium text-[#8B6D69] border-b border-[#E9DEBB] pb-2">
                      1. 作品概要
                    </h3>
                    <p className="text-sm leading-[1.85] text-[#67323B]">{work.summary}</p>
                  </section>

                  <section className="border border-[#745350]/25 bg-[#FFFEEE] p-5 sm:p-6 space-y-4">
                    <h3 className="font-mono-spec text-[11px] font-medium text-[#8B6D69] border-b border-[#E9DEBB] pb-2">
                      2. 開発環境・担当箇所
                    </h3>
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                      {work.duration && (
                        <div>
                          <dt className="text-[11px] text-[#8B6D69]">制作期間</dt>
                          <dd className="mt-0.5 font-semibold text-[#67323B]">{work.duration}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-[11px] text-[#8B6D69]">担当</dt>
                        <dd className="mt-0.5 font-semibold text-[#67323B]">{work.role}</dd>
                      </div>
                    </dl>
                    <p className="border-t border-[#E9DEBB] pt-3 font-mono-spec text-[11px] text-[#8B6D69]">
                      {work.tags.join(' · ')}
                    </p>
                  </section>

                  <section className="border border-[#745350]/40 border-t-[3px] border-t-[#C8625C] bg-[#FFFEEE] p-5 sm:p-6 space-y-4">
                    <h3 className="font-mono-spec text-xs font-semibold text-[#C8625C]">
                      3. 技術的なこだわり・設計と実装
                    </h3>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="border border-[#745350]/30 border-t-[3px] border-t-[#745350] bg-[#FFFEEE] overflow-hidden">
                        <div className="bg-[#F2CE79]/30 px-4 py-2 border-b border-[#745350]/15">
                          <span className="font-mono-spec text-[11px] font-semibold text-[#67323B]">
                            設計 · Design
                          </span>
                        </div>
                        <ul className="p-4 space-y-3">
                          {work.designPoints.map((item) => (
                            <li key={item.title} className="space-y-0.5">
                              <p className="text-[13px] font-bold text-[#67323B] leading-snug">
                                {item.title}
                              </p>
                              <p className="text-xs leading-[1.65] text-[#8B6D69]">{item.detail}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-[#C8625C]/35 border-t-[3px] border-t-[#C8625C] bg-[#FFFEEE] overflow-hidden">
                        <div className="bg-[#C8625C]/12 px-4 py-2 border-b border-[#C8625C]/20">
                          <span className="font-mono-spec text-[11px] font-semibold text-[#C8625C]">
                            実装 · Implementation
                          </span>
                        </div>
                        <ul className="p-4 space-y-3">
                          {work.implPoints.map((item) => (
                            <li key={item.title} className="space-y-0.5">
                              <p className="text-[13px] font-bold text-[#67323B] leading-snug">
                                {item.title}
                              </p>
                              <p className="text-xs leading-[1.65] text-[#8B6D69]">{item.detail}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>

                  <section className="border border-[#745350]/25 bg-[#E9DEBB]/75 p-5 sm:p-6 space-y-2.5">
                    <h3 className="font-mono-spec text-[11px] font-semibold text-[#745350]">
                      4. 反省点・今後の改善案
                    </h3>
                    <p className="text-sm leading-[1.85] text-[#67323B]">{work.improvement}</p>
                  </section>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#67323B]/25 bg-[#745350]/95 px-5 sm:px-6 py-4 text-[#FFFEEE] shrink-0">
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href={work.videoPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link whitespace-nowrap shrink-0 py-1 text-xs font-medium text-[#FFFEEE]"
                >
                  <Play className="h-3.5 w-3.5 text-[#F2CE79]" />
                  {work.youtubeId ? 'YouTubeで見る' : '動画を開く'}
                </a>
                {work.buildUrl && (
                  <a
                    href={work.buildUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link whitespace-nowrap shrink-0 py-1 text-xs font-medium text-[#FFFEEE]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#F2CE79]" />
                    Build (.zip)
                  </a>
                )}
              </div>

              {work.githubUrl && (
                <a
                  href={work.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-kinako group inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2 text-xs font-semibold"
                >
                  <ExternalLink className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  GitHub
                </a>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Play
} from 'lucide-react';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { FudaButton, FudaWindTransfer, type FudaLandingInfo } from './components/FudaButton';
import { MediaPreview } from './components/MediaPreview';
import { FadeIn, FudaCardReveal, HeroDepthLayer } from './components/SectionReveal';
import { SelfPRDrawer } from './components/SelfPRDrawer';
import { SoftSticky } from './components/SoftSticky';
import { WorkDrawer } from './components/WorkDrawer';
import { ARCH_CASES, PROFILE, SKILLS, WORKS, type WorkItem } from './data/portfolio';

const NAV_CHAPTERS = [
  { id: 'home', label: '00. Top' },
  { id: 'works', label: '01. Works' },
  { id: 'archive', label: '02. Archive' },
  { id: 'architecture', label: '03. Architecture' },
  { id: 'about', label: '04. About' },
  { id: 'contact', label: '05. Contact' }
];

export default function App() {
  const allWorks = WORKS.map((item, idx) => ({
    ...item,
    index: item.index ?? String(idx + 1).padStart(2, '0')
  }));
  const featuredWorks = allWorks.filter((w) => w.featured);
  const archiveWorks = allWorks.filter((w) => !w.featured);
  const pickupWork = allWorks.find((w) => w.isPickup) ?? featuredWorks[0] ?? allWorks[0];

  const [archiveFilter, setArchiveFilter] = useState<'all' | 'team' | 'solo'>('all');
  const [archiveView, setArchiveView] = useState<'gallery' | 'index'>('gallery');
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>(archiveWorks[0]?.id ?? '');
  const [activeWork, setActiveWork] = useState<WorkItem | null>(null);
  const [prOpen, setPrOpen] = useState(false);
  const [activeArchId, setActiveArchId] = useState<string>(ARCH_CASES[0]?.id ?? '');
  const [activeChapter, setActiveChapter] = useState<string>('home');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [aboutPrInView, setAboutPrInView] = useState(false);
  const [fudaImpulse, setFudaImpulse] = useState(0);
  const [cardBreezeKey, setCardBreezeKey] = useState(0);
  const [fudaFlying, setFudaFlying] = useState(false);
  const [headerCatch, setHeaderCatch] = useState<FudaLandingInfo>({
    key: 0,
    tiltDeg: 0,
    yawDeg: 0,
    velocityX: 0,
    velocityY: 0
  });
  const [aboutCatch, setAboutCatch] = useState<FudaLandingInfo>({
    key: 0,
    tiltDeg: 0,
    yawDeg: 0,
    velocityX: 0,
    velocityY: 0
  });
  const aboutFudaRef = useRef<HTMLDivElement>(null);
  const headerFudaSlotRef = useRef<HTMLDivElement>(null);
  const aboutFudaSlotRef = useRef<HTMLDivElement>(null);
  const headerFudaPaperRef = useRef<HTMLButtonElement>(null);
  const aboutFudaPaperRef = useRef<HTMLButtonElement>(null);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);

  const lastCardBreezeRef = useRef(0);

  const nudgeFuda = () => setFudaImpulse((n) => n + 1);
  const triggerCardBreeze = () => {
    const now = performance.now();
    if (now - lastCardBreezeRef.current < 420) return;
    lastCardBreezeRef.current = now;
    setCardBreezeKey((n) => n + 1);
  };

  const teamCount = archiveWorks.filter((w) => w.category === 'team').length;
  const soloCount = archiveWorks.filter((w) => w.category === 'solo').length;
  const filteredArchive =
    archiveFilter === 'all'
      ? archiveWorks
      : archiveWorks.filter((w) => w.category === archiveFilter);
  const activeArchivePreview =
    filteredArchive.find((w) => w.id === selectedArchiveId) ?? filteredArchive[0];
  const currentArchCase = ARCH_CASES.find((c) => c.id === activeArchId) ?? ARCH_CASES[0];

  useEffect(() => {
    const elements = NAV_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = aboutFudaRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setAboutPrInView(entry.isIntersecting);
      },
      { threshold: 0.25, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Subtle reading progress indicator (zero layout thrash via scaleX)
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = scrollProgressRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Calm, custom-eased anchor scrolling that cancels immediately on user input
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animRaf = 0;

    const cancelAnim = () => {
      if (animRaf) {
        window.cancelAnimationFrame(animRaf);
        animRaf = 0;
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetId = hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      cancelAnim();

      const headerHeight = targetId === 'home' ? 0 : (headerBarRef.current?.offsetHeight ?? 56) + 8;
      const startY = window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destY = Math.min(
        maxScroll,
        Math.max(0, targetEl.getBoundingClientRect().top + startY - headerHeight)
      );
      const distance = destY - startY;

      if (prefersReduced || Math.abs(distance) < 4) {
        window.scrollTo(0, destY);
        history.replaceState(null, '', hash);
        return;
      }

      const duration = Math.min(820, Math.max(460, Math.abs(distance) * 0.36));
      const startTime = performance.now();
      const easeInOutQuart = (t: number) =>
        t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

      const triggerArrivalCue = () => {
        const heading = targetEl.querySelector('h1, h2') as HTMLElement | null;
        if (!heading) return;
        heading.classList.remove('section-arrived');
        void heading.offsetWidth;
        heading.classList.add('section-arrived');
        window.setTimeout(() => {
          heading.classList.remove('section-arrived');
        }, 620);
      };

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        window.scrollTo({
          top: startY + distance * easeInOutQuart(progress),
          behavior: 'instant' as ScrollBehavior
        });
        if (progress < 1) {
          animRaf = window.requestAnimationFrame(step);
        } else {
          animRaf = 0;
          history.replaceState(null, '', hash);
          triggerArrivalCue();
        }
      };

      animRaf = window.requestAnimationFrame(step);
    };

    document.addEventListener('click', handleClick);
    window.addEventListener('wheel', cancelAnim, { passive: true });
    window.addEventListener('touchstart', cancelAnim, { passive: true });
    window.addEventListener('keydown', cancelAnim, { passive: true });
    return () => {
      cancelAnim();
      document.removeEventListener('click', handleClick);
      window.removeEventListener('wheel', cancelAnim);
      window.removeEventListener('touchstart', cancelAnim);
      window.removeEventListener('keydown', cancelAnim);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const activeWorkIndex = activeWork ? allWorks.findIndex((w) => w.id === activeWork.id) : -1;

  const openWorkDrawer = (work: WorkItem) => {
    (window as Window & { closeCodeDrawer?: () => void }).closeCodeDrawer?.();
    setPrOpen(false);
    setActiveWork(work);
    nudgeFuda();
    if (archiveWorks.some((w) => w.id === work.id)) {
      setSelectedArchiveId(work.id);
    }
  };

  const openPrDrawer = () => {
    (window as Window & { closeCodeDrawer?: () => void }).closeCodeDrawer?.();
    setActiveWork(null);
    setPrOpen(true);
    nudgeFuda();
  };

  const openCodeDrawer = (work: WorkItem) => {
    setPrOpen(false);
    setActiveWork(null);
    nudgeFuda();
    const opener = (
      window as Window & { openCodeDrawerByWorkTitle?: (title: string) => boolean }
    ).openCodeDrawerByWorkTitle;
    if (opener && opener(work.title)) {
      return;
    }
    if (work.codePageUrl) {
      window.location.href = work.codePageUrl;
    }
  };

  const selectArchiveItem = (work: WorkItem) => {
    setSelectedArchiveId(work.id);
    if (activeWork !== null) {
      setActiveWork(work);
      nudgeFuda();
    }
  };

  const stepWorkDrawer = (dir: 'prev' | 'next') => {
    if (activeWorkIndex < 0) return;
    const nextIdx =
      dir === 'prev'
        ? (activeWorkIndex - 1 + allWorks.length) % allWorks.length
        : (activeWorkIndex + 1) % allWorks.length;
    const nextWork = allWorks[nextIdx];
    setActiveWork(nextWork);
    nudgeFuda();
    if (archiveWorks.some((w) => w.id === nextWork.id)) {
      setSelectedArchiveId(nextWork.id);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#ECE0A9] text-[#67323B]">
      <div className="grain-overlay fixed inset-0 z-30" aria-hidden="true" />

      <header className="sticky top-0 z-40">
        <div
          ref={headerBarRef}
          className="relative z-20 border-b border-[#67323B]/25 bg-[#745350]"
        >
          <div className="px-3 sm:px-6 lg:px-10">
            <div className="relative mx-auto flex max-w-[1100px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12 py-4">
              <a
                href="#home"
                className="font-display text-base font-semibold tracking-tight text-[#FFFEEE] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2CE79]"
              >
                {PROFILE.romanName}
              </a>

              <nav
                aria-label="Primary Navigation"
                className="hidden md:flex items-center gap-5 lg:gap-8 text-[13px] text-[#FFFEEE]/85"
              >
                <a href="#works" className="editorial-link whitespace-nowrap shrink-0 hover:text-[#F2CE79]">
                  Works
                </a>
                <a
                  href="#archive"
                  className="editorial-link whitespace-nowrap shrink-0 hover:text-[#F2CE79]"
                >
                  Archive
                </a>
                <a
                  href="#architecture"
                  className="editorial-link whitespace-nowrap shrink-0 hover:text-[#F2CE79]"
                >
                  Architecture
                </a>
                <a href="#about" className="editorial-link whitespace-nowrap shrink-0 hover:text-[#F2CE79]">
                  About
                </a>
                <a
                  href="#contact"
                  className="editorial-link whitespace-nowrap shrink-0 hover:text-[#F2CE79]"
                >
                  Contact
                </a>
              </nav>

              <div className="absolute right-[-8px] sm:right-[-18px] lg:right-[-34px] min-[1220px]:right-auto min-[1220px]:left-[calc(100%+20px)] xl:left-[calc(100%+26px)] top-1/2 -translate-y-1/2 w-[46px] flex items-center justify-center">
                <button
                  type="button"
                  onClick={openPrDrawer}
                  aria-label="自己PRを開く"
                  className="group inline-flex items-center gap-1 font-mono-spec text-[10px] tracking-wider text-[#F2CE79]/90 transition-colors hover:text-[#FFFEEE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2CE79]"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rounded-full border border-[#F2CE79] bg-[#C8625C] transition-transform duration-150 group-hover:scale-110"
                  />
                  <span>PR</span>
                </button>
              </div>
            </div>
          </div>
          <div
            ref={scrollProgressRef}
            aria-hidden="true"
            style={{ transform: 'scaleX(0)' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#F2CE79]/85"
          />
        </div>

        <div
          style={{ clipPath: 'inset(0px -70px -240px -70px)' }}
          className="pointer-events-none relative z-10 w-full h-0"
        >
          <div className="px-3 sm:px-6 lg:px-10">
            <div className="relative mx-auto max-w-[1100px]">
              <div
                ref={headerFudaSlotRef}
                className="absolute right-[-8px] sm:right-[-18px] lg:right-[-34px] min-[1220px]:right-auto min-[1220px]:left-[calc(100%+20px)] xl:left-[calc(100%+26px)] top-0 w-[46px] flex justify-center"
              >
                <FudaButton
                  variant="header"
                  hasPaper={!aboutPrInView && !fudaFlying}
                  isFlying={fudaFlying}
                  catchInfo={headerCatch}
                  paperRef={headerFudaPaperRef}
                  onClick={openPrDrawer}
                  impulseKey={fudaImpulse}
                  softImpulseKey={cardBreezeKey}
                  tabIndex={aboutPrInView || fudaFlying ? -1 : 0}
                  ariaHidden={aboutPrInView || fudaFlying}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <aside
        aria-label="ページ目次"
        className="fixed right-4 2xl:right-6 top-1/2 z-20 hidden -translate-y-1/2 xl:flex flex-col items-end gap-3"
      >
        {NAV_CHAPTERS.map((chap) => {
          const isCurrent = activeChapter === chap.id;
          return (
            <a
              key={chap.id}
              href={`#${chap.id}`}
              className={`group flex items-center gap-2.5 font-mono-spec text-[11px] transition-tactile ${
                isCurrent
                  ? 'text-[#67323B] font-semibold'
                  : 'text-[#8B6D69]/80 hover:text-[#67323B]'
              }`}
            >
              <span
                className={`bg-[#ECE0A9]/95 px-1.5 py-0.5 transition-all duration-300 ease-out ${
                  isCurrent
                    ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 min-[1420px]:opacity-100 min-[1420px]:translate-x-0'
                    : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {chap.label}
              </span>
              <span
                className={`block h-[2px] transition-all duration-300 ease-out ${
                  isCurrent
                    ? 'w-7 bg-[#C8625C]'
                    : 'w-3 bg-[#745350]/30 group-hover:w-5 group-hover:bg-[#C8625C]'
                }`}
              />
            </a>
          );
        })}
      </aside>

      <main className="px-3 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1100px] border-x-2 border-dashed border-[#C8625C]/55">
          {/* HERO */}
          <section id="home">
            <div className="px-5 sm:px-8 lg:px-12 pt-12 pb-16 lg:pt-16 lg:pb-20">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
                <div className="animate-washi-enter lg:col-span-5 flex flex-col justify-center gap-5">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="font-display leading-snug">
                        <span className="inline-block whitespace-nowrap text-[17px] sm:text-[19px] font-bold tracking-tight text-[#C8625C]">
                          {PROFILE.roleTitle.split('（')[0]}
                        </span>
                        {PROFILE.roleTitle.includes('（') && (
                          <span className="inline-block whitespace-nowrap text-[11.5px] sm:text-[12.5px] font-semibold text-[#7D5E59]">
                            （{PROFILE.roleTitle.split('（')[1]}
                          </span>
                        )}
                      </p>
                      <div>
                        <h1 className="font-display text-4xl sm:text-[3.25rem] font-bold tracking-tight text-[#67323B] leading-[1.1] break-keep">
                          {PROFILE.name}
                        </h1>
                        <p className="mt-2 flex flex-wrap items-center gap-2 font-mono-spec text-[11px] tracking-wider text-[#7D5E59]/85">
                          <span>{PROFILE.romanName}</span>
                          <span aria-hidden="true" className="text-[#7D5E59]/50">
                            ·
                          </span>
                          <span>{PROFILE.graduation}</span>
                        </p>
                      </div>
                    </div>

                    <p className="max-w-[34ch] text-[14.5px] leading-[1.85] text-[#67323B] text-pretty">
                      {PROFILE.lead}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href="#works"
                      className="btn-akane group inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-5 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                    >
                      <span>制作実績を見る</span>
                      <ArrowDown className="h-3.5 w-3.5 text-[#FFFEEE] transition-transform duration-150 group-hover:translate-y-0.5" />
                    </a>
                    <a
                      href={PROFILE.githubMain}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-washi group inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                    >
                      <span>GitHub ({PROFILE.githubMainHandle})</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#745350] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#67323B]" />
                    </a>
                  </div>
                </div>

                {pickupWork && (
                  <HeroDepthLayer className="lg:col-span-7 flex flex-col">
                    <div
                      style={{ animationDelay: '70ms' }}
                      onClick={() => openWorkDrawer(pickupWork)}
                      className={`animate-fuda-enter group flex-1 cursor-pointer border-2 bg-[#FFFEEE] transition-tactile flex flex-col ${
                        activeWork?.id === pickupWork.id
                          ? 'border-[#C8625C] ring-2 ring-[#C8625C]/45 shadow-[8px_8px_0_#C8625C]'
                          : 'border-[#745350]/50 shadow-[6px_6px_0_#745350] hover:border-[#C8625C] hover:shadow-[8px_8px_0_#C8625C]'
                      }`}
                    >
                    <div className="flex items-center justify-between gap-4 bg-[#C8625C] px-4 py-2 font-mono-spec text-[11px] text-[#FFFEEE]">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="inline-block h-[3px] w-4 bg-[#F2CE79]" aria-hidden="true" />
                        PICKUP
                      </span>
                      <span className="text-[#FFFEEE]/80">{pickupWork.genre}</span>
                    </div>

                    <MediaPreview work={pickupWork} hoverActionLabel="仕様と解説を開く" />

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9DEBB] bg-[#FFFEEE] px-4 py-3 text-[#67323B]">
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-bold text-[#67323B] leading-snug">
                          {pickupWork.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#8B6D69] truncate">
                          {pickupWork.pickupCaption ?? pickupWork.role}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openWorkDrawer(pickupWork);
                        }}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[#745350]/40 bg-[#ECE0A9]/55 px-3 py-1.5 font-mono-spec text-[11px] font-semibold text-[#67323B] transition-tactile group-hover:border-[#745350] group-hover:bg-[#C8625C] group-hover:text-[#FFFEEE]"
                      >
                        <span>
                          {activeWork?.id === pickupWork.id ? '詳細表示中' : '仕様と解説を開く'}
                        </span>
                        <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                    </div>
                  </HeroDepthLayer>
                )}
              </div>

              <dl className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PROFILE.keyFacts.map((fact, idx) => (
                  <div
                    key={fact.label}
                    className="flex flex-col justify-between border border-[#745350]/25 bg-[#FFFEEE] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#E9DEBB] pb-1.5">
                      <dt className="font-mono-spec text-[11px] font-normal text-[#8B6D69]">
                        {fact.label}
                      </dt>
                      <span className="font-mono-spec text-[10px] text-[#8B6D69]/75">
                        0{idx + 1}
                      </span>
                    </div>
                    <dd className="font-mono-spec text-xs sm:text-[13px] leading-[1.55] font-semibold text-[#67323B]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 01. SELECTED WORKS */}
          <section id="works" className="scroll-mt-16 border-t border-dashed border-[#C8625C]/40 py-20 lg:py-24">
            <div className="px-5 sm:px-8 lg:px-12 space-y-16">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                <FadeIn className="lg:col-span-5 space-y-2.5" delay={0}>
                  <p className="flex items-center gap-2 font-mono-spec text-[11px] font-normal text-[#7D5E59]">
                    <span className="inline-block h-[1.5px] w-4 bg-[#C8625C]/55" aria-hidden="true" />
                    01. Selected Works
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-[#67323B] break-keep leading-tight">
                    システム・<wbr />基盤設計
                  </h2>
                </FadeIn>
                <FadeIn className="lg:col-span-7 max-w-[56ch] lg:justify-self-end" delay={0.14}>
                  <p className="text-sm leading-[1.85] text-[#7D5E59] text-pretty">
                    汎用会話基盤（DialogueSystem）と、AIを使わずC++/Siv3Dで自力制作した2.5Dシューティング（ShootingGame）の{featuredWorks.length}作品をピックアップしています。
                  </p>
                </FadeIn>
              </div>

              <div className="space-y-16">
                {featuredWorks.map((work, idx) => {
                  const reversed = idx % 2 === 1;
                  return (
                    <article
                      key={work.id}
                      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center border-t border-[#745350]/20 pt-12"
                    >
                      <FudaCardReveal
                        delay={reversed ? 0.14 : 0}
                        tilt={reversed ? 2.9 : -2.9}
                        y={28}
                        rotateX={11}
                        duration={0.44}
                        onReveal={triggerCardBreeze}
                        className={`lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}
                      >
                        <div
                          onClick={() => openWorkDrawer(work)}
                          className={`group cursor-pointer border-2 bg-[#FFFEEE] transition-tactile ${
                            activeWork?.id === work.id
                              ? 'border-[#C8625C] ring-2 ring-[#C8625C]/45 shadow-[8px_8px_0_#C8625C]'
                              : 'border-[#745350]/50 shadow-[6px_6px_0_#745350] hover:border-[#C8625C] hover:shadow-[8px_8px_0_#C8625C]'
                          }`}
                        >
                          <MediaPreview work={work} hoverActionLabel="詳細・改善案を開く" />
                          <div className="flex items-center justify-between gap-4 border-t border-[#E9DEBB] bg-[#FFFEEE] px-4 py-2.5 font-mono-spec text-[11px] text-[#8B6D69]">
                            <span className="truncate">
                              <span className="text-[#C8625C]/80 font-semibold mr-1.5">
                                {work.index}
                              </span>
                              · {work.role}
                            </span>
                            <span className="inline-flex items-center gap-1.5 shrink-0 border border-[#745350]/35 bg-[#ECE0A9]/55 px-2.5 py-1 text-[11px] font-semibold text-[#67323B] transition-tactile group-hover:border-[#745350] group-hover:bg-[#C8625C] group-hover:text-[#FFFEEE]">
                              <span>{activeWork?.id === work.id ? '詳細表示中' : '詳細を開く'}</span>
                              <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          </div>
                        </div>
                      </FudaCardReveal>

                      <FadeIn
                        delay={reversed ? 0 : 0.16}
                        className={`lg:col-span-5 space-y-4 ${
                          reversed ? 'lg:order-1 lg:pr-2' : 'lg:pl-2'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono-spec text-[11px] text-[#7D5E59]">
                            <span className="text-[#C8625C]/80 font-semibold">{work.index}</span>
                            <span aria-hidden="true" className="text-[#7D5E59]/50">
                              ·
                            </span>
                            <span>{work.genre}</span>
                            {work.duration && (
                              <>
                                <span aria-hidden="true" className="text-[#7D5E59]/50">
                                  ·
                                </span>
                                <span>{work.duration}</span>
                              </>
                            )}
                          </div>

                          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#67323B]">
                            {work.title}
                          </h3>
                        </div>

                        <p className="text-[13.5px] leading-[1.8] text-[#7D5E59] text-pretty">
                          {work.summary}
                        </p>

                        <dl className="space-y-2.5 border-y border-[#745350]/20 py-3">
                          {work.designPoints[0] && (
                            <div className="flex items-baseline gap-3 border-l-2 border-[#745350] pl-3">
                              <dt className="font-mono-spec text-[11px] font-semibold text-[#745350] shrink-0">
                                設計
                              </dt>
                              <dd className="text-xs font-semibold text-[#67323B] leading-snug">
                                {work.designPoints[0].title}
                              </dd>
                            </div>
                          )}
                          {work.implPoints[0] && (
                            <div className="flex items-baseline gap-3 border-l-2 border-[#C8625C] pl-3">
                              <dt className="font-mono-spec text-[11px] font-semibold text-[#C8625C] shrink-0">
                                実装
                              </dt>
                              <dd className="text-xs font-semibold text-[#67323B] leading-snug">
                                {work.implPoints[0].title}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <p className="font-mono-spec text-[11px] leading-[1.6] text-[#8B6D69]">
                          {work.tags.slice(0, 4).join(' · ')}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => openWorkDrawer(work)}
                            className="btn-akane group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                          >
                            <span>詳細・改善案</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#FFFEEE] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>

                          {work.codePageUrl && (
                            <button
                              type="button"
                              onClick={() => openCodeDrawer(work)}
                              className="btn-washi group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                            >
                              <span>コード解説</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#C8625C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>
                          )}

                          {work.githubUrl && (
                            <a
                              href={work.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="editorial-link whitespace-nowrap shrink-0 text-xs font-medium text-[#7D5E59] hover:text-[#67323B] pl-1"
                            >
                              GitHub
                              <ExternalLink className="h-3 w-3 text-[#745350]" />
                            </a>
                          )}

                          <a
                            href={work.videoPageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link whitespace-nowrap shrink-0 text-xs font-medium text-[#7D5E59] hover:text-[#67323B] pl-1"
                          >
                            <Play className="h-3 w-3 text-[#C8625C]" />
                            {work.youtubeId ? 'YouTube' : 'Video'}
                          </a>
                        </div>
                      </FadeIn>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 02. ARCHIVE (Contact Sheet Default) */}
          <section id="archive" className="scroll-mt-16 border-t border-dashed border-[#C8625C]/40 py-20 lg:py-24">
            <div className="px-5 sm:px-8 lg:px-12 space-y-10">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <FadeIn className="space-y-2.5" delay={0}>
                  <p className="flex items-center gap-2 font-mono-spec text-[11px] font-normal text-[#7D5E59]">
                    <span className="inline-block h-[1.5px] w-4 bg-[#C8625C]/55" aria-hidden="true" />
                    02. Archive · Games &amp; Prototypes
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-[#67323B] break-keep leading-tight">
                    チーム制作・<wbr />個人制作アーカイブ
                  </h2>
                </FadeIn>

                <FadeIn className="flex flex-wrap items-center gap-6" delay={0.14}>
                  <div className="flex items-center gap-4 text-xs" role="tablist" aria-label="作品種別">
                    {[
                      { id: 'all' as const, label: `すべて (${archiveWorks.length})` },
                      { id: 'team' as const, label: `チーム制作 (${teamCount})` },
                      { id: 'solo' as const, label: `個人制作 (${soloCount})` }
                    ].map((tab) => {
                      const active = archiveFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setArchiveFilter(tab.id)}
                          className={`whitespace-nowrap shrink-0 pb-1 transition-tactile ${
                            active
                              ? 'border-b-2 border-[#C8625C] text-[#67323B] font-semibold'
                              : 'border-b-2 border-transparent text-[#7D5E59] hover:text-[#67323B]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 border-l border-[#745350]/25 pl-5 font-mono-spec text-[11px]">
                    <button
                      type="button"
                      onClick={() => setArchiveView('gallery')}
                      className={`whitespace-nowrap shrink-0 transition-tactile ${
                        archiveView === 'gallery'
                          ? 'font-semibold text-[#67323B]'
                          : 'text-[#7D5E59]/80 hover:text-[#67323B]'
                      }`}
                    >
                      Contact Sheet
                    </button>
                    <span className="text-[#745350]/40">/</span>
                    <button
                      type="button"
                      onClick={() => setArchiveView('index')}
                      className={`whitespace-nowrap shrink-0 transition-tactile ${
                        archiveView === 'index'
                          ? 'font-semibold text-[#67323B]'
                          : 'text-[#7D5E59]/80 hover:text-[#67323B]'
                      }`}
                    >
                      Index View
                    </button>
                  </div>
                </FadeIn>
              </div>

              {archiveView === 'gallery' ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredArchive.map((work, idx) => {
                    const isOpen = activeWork?.id === work.id;
                    return (
                      <FudaCardReveal
                        key={work.id}
                        delay={(idx % 3) * 0.11}
                        tilt={[-3.3, 1.9, 3.1][idx % 3]}
                        y={28}
                        rotateX={12}
                        duration={0.42}
                        onReveal={triggerCardBreeze}
                        className="flex"
                      >
                        <article
                          onClick={() => openWorkDrawer(work)}
                          className={`group flex-1 cursor-pointer border-2 bg-[#FFFEEE] flex flex-col justify-between transition-tactile ${
                            isOpen
                              ? 'border-[#C8625C] ring-2 ring-[#C8625C]/45 shadow-[6px_6px_0_#C8625C]'
                              : 'border-[#745350]/40 shadow-[4px_4px_0_#745350] hover:border-[#C8625C] hover:shadow-[6px_6px_0_#C8625C]'
                          }`}
                        >
                        <div className="flex-1 flex flex-col">
                          <MediaPreview work={work} zoomOnHover hoverActionLabel="詳細を開く" />

                          <div className="flex-1 flex flex-col justify-between gap-2.5 p-4 sm:p-5">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 font-mono-spec text-[11px] text-[#8B6D69]">
                                <span className="truncate">
                                  <span className="text-[#C8625C]/75 font-medium mr-1.5">
                                    {work.index}
                                  </span>
                                  {work.genre}
                                </span>
                                {work.duration && <span className="shrink-0">{work.duration}</span>}
                              </div>

                              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#67323B] leading-snug">
                                {work.title}
                              </h3>
                            </div>

                            <p className="text-xs leading-[1.7] text-[#745350] line-clamp-2 text-pretty">
                              {work.implPoints[0]?.title ?? work.summary}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-[#E9DEBB] px-4 sm:px-5 py-2.5">
                          <p className="font-mono-spec text-[11px] text-[#8B6D69] truncate">
                            {work.tags.slice(0, 3).join(' · ')}
                          </p>
                          <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-mono-spec text-[11px] font-semibold text-[#C8625C] group-hover:translate-x-0.5 transition-transform">
                            <span>詳細</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        </div>
                        </article>
                      </FudaCardReveal>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-5 border border-[#745350]/35 bg-[#FFFEEE] divide-y divide-[#E9DEBB]">
                    {filteredArchive.map((work) => {
                      const active = activeWork
                        ? work.id === activeWork.id
                        : work.id === activeArchivePreview?.id;
                      return (
                        <button
                          key={work.id}
                          type="button"
                          onClick={() => selectArchiveItem(work)}
                          onMouseEnter={() => setSelectedArchiveId(work.id)}
                          className={`group w-full py-4 px-4 text-left transition-tactile focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#67323B] ${
                            active
                              ? 'bg-[#C8625C] text-[#FFFEEE]'
                              : 'bg-[#FFFEEE] hover:bg-[#F2CE79]/35 text-[#67323B]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-4 transition-transform duration-150 group-hover:translate-x-1">
                            <span className="flex items-baseline gap-3 min-w-0">
                              <span
                                className={`font-mono-spec text-xs shrink-0 ${
                                  active ? 'text-[#F2CE79] font-semibold' : 'text-[#8B6D69]'
                                }`}
                              >
                                {work.index}
                              </span>
                              <span className="font-display text-lg font-bold truncate">
                                {work.title}
                              </span>
                            </span>
                            <span
                              className={`font-mono-spec text-[11px] whitespace-nowrap shrink-0 ${
                                active ? 'text-[#FFFEEE]/75' : 'text-[#8B6D69]'
                              }`}
                            >
                              {work.genre}
                            </span>
                          </div>
                          <div
                            className={`mt-1.5 pl-7 font-mono-spec text-[11px] transition-transform duration-150 group-hover:translate-x-1 ${
                              active ? 'text-[#FFFEEE]/75' : 'text-[#8B6D69]/85'
                            }`}
                          >
                            {work.tags.slice(0, 3).join(' · ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeArchivePreview && (
                    <div className="lg:col-span-7 space-y-5">
                      <div
                        onClick={() => openWorkDrawer(activeArchivePreview)}
                        className={`group cursor-pointer border-2 bg-[#FFFEEE] transition-tactile ${
                          activeWork?.id === activeArchivePreview.id
                            ? 'border-[#C8625C] ring-2 ring-[#C8625C]/45 shadow-[8px_8px_0_#C8625C]'
                            : 'border-[#745350]/50 shadow-[6px_6px_0_#745350] hover:border-[#C8625C] hover:shadow-[8px_8px_0_#C8625C]'
                        }`}
                      >
                        <MediaPreview
                          work={activeArchivePreview}
                          hoverActionLabel="詳細・実装ポイントを開く"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9DEBB] bg-[#FFFEEE] px-4 py-2.5 font-mono-spec text-[11px] text-[#8B6D69]">
                          <span>
                            <span className="text-[#C8625C]/80 font-semibold mr-1.5">
                              {activeArchivePreview.index}
                            </span>
                            · {activeArchivePreview.role}
                          </span>
                          <span className="inline-flex items-center gap-1.5 border border-[#745350]/35 bg-[#ECE0A9]/55 px-2.5 py-1 text-[11px] font-semibold text-[#67323B] transition-tactile group-hover:border-[#745350] group-hover:bg-[#C8625C] group-hover:text-[#FFFEEE]">
                            <span>
                              {activeWork?.id === activeArchivePreview.id
                                ? '詳細表示中'
                                : '詳細を開く'}
                            </span>
                            <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>

                      <div
                        key={activeArchivePreview.id}
                        className="animate-fuda-settle border border-[#745350]/35 bg-[#FFFEEE] p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E9DEBB] pb-3">
                          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#67323B]">
                            {activeArchivePreview.title}
                          </h3>
                          <span className="font-mono-spec text-[11px] text-[#8B6D69]">
                            {activeArchivePreview.tags.join(' · ')}
                          </span>
                        </div>
                        <p className="text-sm leading-[1.85] text-[#67323B]">
                          {activeArchivePreview.summary}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-[#E9DEBB] pt-4">
                          <div className="flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              onClick={() => openWorkDrawer(activeArchivePreview)}
                              className="btn-akane group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                            >
                              <span>詳細・実装ポイントを開く</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#FFFEEE] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>
                            {activeArchivePreview.codePageUrl && (
                              <button
                                type="button"
                                onClick={() => openCodeDrawer(activeArchivePreview)}
                                className="btn-washi group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                              >
                                <span>コード解説</span>
                                <ArrowUpRight className="h-3.5 w-3.5 text-[#C8625C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </button>
                            )}
                            <a
                              href={activeArchivePreview.videoPageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="editorial-link whitespace-nowrap shrink-0 text-xs font-medium text-[#7D5E59] hover:text-[#67323B]"
                            >
                              <Play className="h-3 w-3 text-[#C8625C]" />
                              {activeArchivePreview.youtubeId ? 'YouTube' : 'Video'}
                            </a>
                            {activeArchivePreview.buildUrl && (
                              <a
                                href={activeArchivePreview.buildUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="editorial-link whitespace-nowrap shrink-0 text-xs font-medium text-[#7D5E59] hover:text-[#67323B]"
                              >
                                <Download className="h-3 w-3 text-[#C8625C]" />
                                Build (.zip)
                              </a>
                            )}
                          </div>
                          {activeArchivePreview.githubUrl && (
                            <a
                              href={activeArchivePreview.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-washi group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]"
                            >
                              <span>GitHub</span>
                              <ExternalLink className="h-3.5 w-3.5 text-[#745350] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#67323B]" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 03. ARCHITECTURE DIFF */}
          <section
            id="architecture"
            className="scroll-mt-16 border-t border-dashed border-[#C8625C]/40 py-20 lg:py-24"
          >
            <div className="px-5 sm:px-8 lg:px-12 space-y-8">
              <div className="space-y-2.5 max-w-2xl">
                <FadeIn delay={0} className="space-y-2.5">
                  <p className="flex items-center gap-2 font-mono-spec text-[11px] font-normal text-[#7D5E59]">
                    <span className="inline-block h-[1.5px] w-4 bg-[#C8625C]/55" aria-hidden="true" />
                    03. Architecture Diff
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-[#67323B] break-keep leading-tight">
                    設計改善<wbr />アプローチ
                  </h2>
                </FadeIn>
                <FadeIn delay={0.14}>
                  <p className="text-sm leading-[1.85] text-[#7D5E59]">
                    実際の開発で解決したかった課題に対して、「見送った案（案A）」と「採用した設計（案B）」の判断理由を
                    {ARCH_CASES.length}つの事例に整理しています。下のタブで事例を切り替えられます。
                  </p>
                </FadeIn>
              </div>

              <FudaCardReveal
                delay={0.12}
                tilt={-1.2}
                y={22}
                rotateX={6.5}
                duration={0.42}
                onReveal={triggerCardBreeze}
              >
              <div className="border border-[#745350]/40 bg-[#FFFEEE] shadow-[6px_6px_0_#745350]">
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    ARCH_CASES.length >= 3 ? 'lg:grid-cols-3' : ''
                  } gap-[1px] border-b-2 border-[#67323B]/65 bg-[#67323B]/55`}
                  role="tablist"
                  aria-label="設計改善事例の切り替え"
                >
                  {ARCH_CASES.map((archCase, idx) => {
                    const active = archCase.id === activeArchId;
                    return (
                      <button
                        key={archCase.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveArchId(archCase.id)}
                        className={`group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left ${
                          active ? 'arch-tab-active' : 'arch-tab-inactive'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <span
                            className={`block font-mono-spec text-[11px] transition-colors duration-200 ${
                              active ? 'text-[#F2CE79]' : 'text-[#F2CE79]/85'
                            }`}
                          >
                            事例 {String(idx + 1).padStart(2, '0')} · {archCase.projectScope}
                          </span>
                          <span className="block font-display text-lg font-bold truncate text-[#FFFEEE]">
                            {archCase.projectTitle}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 font-mono-spec text-[11px] px-2.5 py-0.5 border transition-colors duration-200 ${
                            active
                              ? 'border-[#F2CE79]/80 bg-[#67323B]/40 text-[#F2CE79]'
                              : 'border-[#F2CE79]/45 text-[#FFFEEE]/90 group-hover:border-[#F2CE79] group-hover:text-[#F2CE79]'
                          }`}
                        >
                          {active ? '表示中' : '切替'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {currentArchCase && (
                  <div key={currentArchCase.id} className="animate-content-settle divide-y divide-[#E9DEBB]">
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E9DEBB] bg-[#FFFEEE]">
                      <div className="p-5 sm:p-6 space-y-2">
                        <p className="font-mono-spec text-[11px] font-semibold text-[#C8625C]">
                          1. 解決したかった課題・目的
                        </p>
                        <p className="text-sm leading-[1.85] text-[#67323B]">
                          {currentArchCase.purpose}
                        </p>
                      </div>
                      <div className="p-5 sm:p-6 space-y-2">
                        <p className="font-mono-spec text-[11px] font-semibold text-[#C8625C]">
                          2. なぜこの設計を選んだか（採用理由）
                        </p>
                        <p className="text-sm leading-[1.85] text-[#67323B]">
                          {currentArchCase.rationale}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-4 bg-[#FFFEEE]">
                      <p className="font-mono-spec text-[11px] font-medium text-[#8B6D69]">
                        3. 設計案の比較（見送り案 vs 採用設計）
                      </p>
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="border border-[#745350]/20 bg-[#E9DEBB]/60 p-5 space-y-4">
                          <div className="border-b border-[#745350]/15 pb-3">
                            <p className="font-mono-spec text-[11px] text-[#8B6D69] mb-1">
                              {currentArchCase.beforeLabel}
                            </p>
                            <h3 className="font-display text-xl font-bold text-[#745350]">
                              {currentArchCase.beforeTitle}
                            </h3>
                          </div>
                          <ul className="space-y-2.5">
                            {currentArchCase.beforePoints.map((pt) => (
                              <li
                                key={pt}
                                className="flex items-start gap-3 text-sm leading-[1.75] text-[#745350]"
                              >
                                <span className="font-mono-spec text-xs text-[#8B6D69] mt-0.5">-</span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="border border-[#745350]/40 border-t-[3px] border-t-[#C8625C] bg-[#FFFEEE] p-5 space-y-4">
                          <div className="border-b border-[#E9DEBB] pb-3">
                            <p className="font-mono-spec text-[11px] font-semibold text-[#C8625C] mb-1">
                              {currentArchCase.afterLabel}
                            </p>
                            <h3 className="font-display text-xl font-bold text-[#67323B]">
                              {currentArchCase.afterTitle}
                            </h3>
                          </div>
                          <ul className="space-y-2.5">
                            {currentArchCase.afterPoints.map((pt) => (
                              <li
                                key={pt}
                                className="flex items-start gap-3 text-sm leading-[1.75] text-[#67323B]"
                              >
                                <span className="font-mono-spec text-xs font-semibold text-[#C8625C] mt-0.5">
                                  +
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              </FudaCardReveal>

              {currentArchCase?.showDiagram && (
                <FudaCardReveal
                  delay={0.1}
                  tilt={1.15}
                  y={20}
                  rotateX={6}
                  duration={0.42}
                  onReveal={triggerCardBreeze}
                >
                  <ArchitectureDiagram />
                </FudaCardReveal>
              )}
            </div>
          </section>

          {/* 04. ABOUT */}
          <section id="about" className="relative z-10 scroll-mt-16 border-t border-dashed border-[#C8625C]/40 py-20 lg:py-24">
            <div className="px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
                <SoftSticky
                  innerRef={aboutFudaRef}
                  className="lg:col-span-4 lg:self-stretch mb-28 lg:mb-0"
                  topOffset={96}
                  bottomClearance={0}
                  topKnee={84}
                  bottomKnee={190}
                >
                  <div className="relative z-20 border border-[#745350]/40 bg-[#FFFEEE] shadow-[6px_6px_0_#745350]">
                    <div className="bg-[#C8625C] text-[#FFFEEE] px-6 py-5 space-y-2">
                      <div className="h-[3px] w-10 bg-[#F2CE79]" aria-hidden="true" />
                      <p className="font-mono-spec text-[11px] font-normal text-[#FFFEEE]/75">
                        04. About
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFEEE]">
                        {PROFILE.name}
                      </h2>
                    </div>

                    <div className="p-6 space-y-1.5">
                      <p className="font-mono-spec text-xs font-semibold text-[#67323B]">
                        {PROFILE.romanName}
                      </p>
                      <p className="text-xs leading-[1.8] text-[#8B6D69]">{PROFILE.affiliation}</p>
                    </div>

                    {/* 紐の留め具 */}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-1/2 z-30 -translate-x-1/2 h-3 w-3 rounded-full border border-[#67323B] bg-[#F2CE79]"
                    />
                  </div>

                  {/* 欄をつけず、カードの下端からそのまま紐と札を垂らす */}
                  <div
                    ref={aboutFudaSlotRef}
                    style={{ clipPath: 'inset(0px -70px -240px -70px)' }}
                    className="pointer-events-none relative z-10 flex justify-center h-0"
                  >
                    <FudaButton
                      variant="about"
                      hasPaper={aboutPrInView && !fudaFlying}
                      isFlying={fudaFlying}
                      catchInfo={aboutCatch}
                      paperRef={aboutFudaPaperRef}
                      onClick={openPrDrawer}
                      impulseKey={fudaImpulse}
                      softImpulseKey={cardBreezeKey}
                      tabIndex={!aboutPrInView || fudaFlying ? -1 : 0}
                      ariaHidden={!aboutPrInView || fudaFlying}
                    />
                  </div>
                </SoftSticky>

                <div className="lg:col-span-8 space-y-12">
                  <div className="space-y-8">
                    <div className="space-y-5">
                      <FadeIn className="space-y-2" delay={0}>
                        <p className="flex items-center gap-2 font-mono-spec text-[11px] font-normal text-[#7D5E59]">
                          <span
                            className="inline-block h-[1.5px] w-4 bg-[#C8625C]/55"
                            aria-hidden="true"
                          />
                          Profile · Introduction
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#67323B]">
                          自己紹介・開発スタイル
                        </h3>
                      </FadeIn>

                      <FadeIn className="space-y-4 max-w-[60ch]" delay={0.12}>
                        {PROFILE.greeting.map((line) => (
                          <p key={line} className="text-[15px] leading-[1.9] text-[#67323B]">
                            {line}
                          </p>
                        ))}
                      </FadeIn>
                    </div>

                    <dl className="divide-y divide-[#E9DEBB] border border-[#745350]/25 bg-[#FFFEEE] text-sm">
                      <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3">
                        <dt className="font-mono-spec text-[11px] font-normal text-[#8B6D69]">
                          志望職種
                        </dt>
                        <dd className="sm:col-span-2 text-[#67323B] font-semibold">
                          {PROFILE.roleTitle}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-3 sm:items-center">
                        <dt className="font-mono-spec text-[11px] font-normal text-[#8B6D69]">
                          GitHub
                        </dt>
                        <dd className="sm:col-span-2 flex flex-wrap items-center gap-3 font-mono-spec text-xs">
                          <a
                            href={PROFILE.githubMain}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-washi group inline-flex items-center gap-1.5 px-3 py-1 font-semibold"
                          >
                            <span>{PROFILE.githubMainHandle}</span>
                            <ExternalLink className="h-3 w-3 text-[#745350] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#67323B]" />
                          </a>
                          <a
                            href={PROFILE.githubSub}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-washi group inline-flex items-center gap-1.5 px-3 py-1 font-semibold"
                          >
                            <span>{PROFILE.githubSubHandle}</span>
                            <ExternalLink className="h-3 w-3 text-[#745350] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#67323B]" />
                          </a>
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3">
                        <dt className="font-mono-spec text-[11px] font-normal text-[#8B6D69]">
                          連絡先
                        </dt>
                        <dd className="sm:col-span-2 font-mono-spec text-xs">
                          <a
                            href={`mailto:${PROFILE.email}`}
                            className="editorial-link font-semibold text-[#67323B]"
                          >
                            {PROFILE.email}
                          </a>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-5">
                    <FadeIn delay={0}>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#67323B]">
                        技術スタック・実装可能領域
                      </h3>
                    </FadeIn>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {SKILLS.map((skill) => (
                        <div
                          key={skill.name}
                          className="border border-[#745350]/25 bg-[#FFFEEE] p-5 space-y-2.5"
                        >
                          <h4 className="border-b border-[#E9DEBB] pb-2 font-mono-spec text-sm font-bold text-[#67323B]">
                            {skill.name}
                          </h4>
                          <p className="text-[13px] leading-[1.8] text-[#7D5E59]">{skill.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 05. CONTACT */}
          <section id="contact" className="scroll-mt-16 border-t border-dashed border-[#C8625C]/40 py-18 lg:py-22">
            <div className="px-5 sm:px-8 lg:px-12">
              <FudaCardReveal
                tilt={-1.05}
                y={22}
                rotateX={6.5}
                duration={0.42}
                onReveal={triggerCardBreeze}
              >
              <div className="border border-[#67323B]/40 bg-[#745350] text-[#FFFEEE] shadow-[6px_6px_0_#67323B] p-6 sm:p-10">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                  <FadeIn className="lg:col-span-6 space-y-4" delay={0}>
                    <p className="flex items-center gap-2 font-mono-spec text-[11px] text-[#F2CE79]/80">
                      <span className="inline-block h-[1.5px] w-4 bg-[#F2CE79]/75" aria-hidden="true" />
                      05. Contact
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#FFFEEE] break-keep leading-tight">
                      お問い合わせ・<wbr />ご連絡
                    </h2>
                    <p className="max-w-md text-sm leading-[1.85] text-[#FFFEEE]/80 text-pretty">
                      作品や採用に関するお問い合わせはお気軽にどうぞ。ソースコードや設計意図の補足説明も随時対応いたします。
                    </p>
                  </FadeIn>

                  <FadeIn className="lg:col-span-6 border border-[#FFFEEE]/25 bg-[#67323B]/45 p-6 space-y-5" delay={0.16}>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="btn-kinako inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE79]"
                      >
                        {PROFILE.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 border border-[#FFFEEE]/40 px-4 py-2.5 text-xs font-medium text-[#FFFEEE] transition-tactile hover:-translate-y-0.5 hover:border-[#F2CE79] hover:text-[#F2CE79] active:translate-y-0 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE79]"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#F2CE79]" />
                            コピー完了
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#F2CE79]" />
                            コピー
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-[#FFFEEE]/20 pt-4 font-mono-spec text-xs">
                      <a
                        href={PROFILE.githubMain}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 border border-[#F2CE79]/55 bg-[#745350] px-3.5 py-2 font-semibold text-[#FFFEEE] transition-tactile hover:-translate-y-0.5 hover:bg-[#F2CE79] hover:text-[#67323B] active:translate-y-0"
                      >
                        <span>GitHub ({PROFILE.githubMainHandle})</span>
                        <ExternalLink className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                      <a
                        href={PROFILE.githubSub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 border border-[#F2CE79]/55 bg-[#745350] px-3.5 py-2 font-semibold text-[#FFFEEE] transition-tactile hover:-translate-y-0.5 hover:bg-[#F2CE79] hover:text-[#67323B] active:translate-y-0"
                      >
                        <span>GitHub ({PROFILE.githubSubHandle})</span>
                        <ExternalLink className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </FadeIn>
                </div>
              </div>
              </FudaCardReveal>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[#67323B]/25 bg-[#745350] text-[#FFFEEE]/80">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-6 text-xs">
          <span>© 2026 {PROFILE.name}.</span>
          <span className="font-mono-spec">{PROFILE.romanName}</span>
        </div>
      </footer>

      <FudaWindTransfer
        target={aboutPrInView ? 'about' : 'header'}
        headerSlotRef={headerFudaSlotRef}
        aboutSlotRef={aboutFudaSlotRef}
        headerPaperRef={headerFudaPaperRef}
        aboutPaperRef={aboutFudaPaperRef}
        onFlightChange={setFudaFlying}
        onLand={(dest, landing) => {
          if (dest === 'header') {
            setHeaderCatch((prev) => ({ key: prev.key + 1, ...landing }));
          } else {
            setAboutCatch((prev) => ({ key: prev.key + 1, ...landing }));
          }
        }}
        onClick={openPrDrawer}
      />

      <WorkDrawer
        work={activeWork}
        onClose={() => {
          setActiveWork(null);
          nudgeFuda();
        }}
        onPrev={() => stepWorkDrawer('prev')}
        onNext={() => stepWorkDrawer('next')}
        currentIndexLabel={
          activeWorkIndex >= 0 ? `${activeWorkIndex + 1} / ${allWorks.length}` : undefined
        }
      />

      <SelfPRDrawer
        open={prOpen}
        onClose={() => {
          setPrOpen(false);
          nudgeFuda();
        }}
      />
    </div>
  );
}

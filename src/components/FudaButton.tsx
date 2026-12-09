import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface FudaButtonProps {
  variant: 'header' | 'about';
  visible: boolean;
  paperHidden?: boolean;
  catchKey?: number;
  onClick: () => void;
  impulseKey?: number;
  tabIndex?: number;
  ariaHidden?: boolean;
  paperRef?: RefObject<HTMLButtonElement | null>;
}

function FudaPaperInner() {
  return (
    <>
      {/* 薄い和紙の内縁ライン */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] border border-[#F2CE79]/65"
      />

      {/* 紐通し穴（中心が上端からちょうど17px） */}
      <span
        aria-hidden="true"
        className="relative z-10 mx-auto mb-2.5 block h-[8px] w-[8px] rounded-full border border-[#745350]/75 bg-[#ECE0A9]"
      />

      <div className="relative z-10 flex flex-col items-center gap-2">
        <span
          style={{ writingMode: 'vertical-rl' }}
          className="font-display text-[13px] font-bold tracking-[0.2em] text-[#67323B] leading-none"
        >
          自己PR
        </span>
        <span
          aria-hidden="true"
          className="inline-block h-1.5 w-1.5 bg-[#C8625C] transition-transform duration-200 group-hover:scale-125"
        />
      </div>
    </>
  );
}

export function FudaButton({
  variant,
  visible,
  paperHidden = false,
  catchKey = 0,
  onClick,
  impulseKey = 0,
  tabIndex,
  ariaHidden,
  paperRef
}: FudaButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const isHeader = variant === 'header';
  const [isInitialLoad, setIsInitialLoad] = useState(isHeader);

  useEffect(() => {
    if (isHeader && !visible) {
      setIsInitialLoad(false);
    }
  }, [isHeader, visible]);

  // Exact pixel alignment between cord end and punched hole center:
  // button border (1px) + pt-[12px] + half of 8px hole (4px) = 17px
  const holeCenterOffset = 17;
  const hiddenTail = isHeader ? 44 : 130;
  const visibleCord = isHeader ? 16 : 20;
  const svgHeight = hiddenTail + visibleCord + holeCenterOffset;
  const cordEndY = svgHeight;
  const knotY = svgHeight - 3;

  // Ambient sway driven by page scroll (with organic randomness), drawer breeze & wind-catch
  const rawSway = useMotionValue(0);
  const smoothSway = useSpring(rawSway, { stiffness: 82, damping: 6.2, mass: 1.0 });
  const rawPaperFlutter = useMotionValue(0);
  const smoothPaperFlutter = useSpring(rawPaperFlutter, {
    stiffness: 150,
    damping: 6.8,
    mass: 0.45
  });
  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const lastGustTimeRef = useRef(0);
  const nextGustGapRef = useRef(85);
  const resetTimerRef = useRef<number | null>(null);
  const prevImpulseRef = useRef(impulseKey);
  const prevCatchRef = useRef(catchKey);

  useEffect(() => {
    if (shouldReduceMotion || !visible || paperHidden) {
      rawSway.set(0);
      rawPaperFlutter.set(0);
      return;
    }

    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      if (document.documentElement.dataset.scrollLocked === '1') {
        lastScrollYRef.current = window.scrollY;
        return;
      }
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;
      if (Math.abs(delta) < 1) return;

      const now = performance.now();
      if (now - lastGustTimeRef.current >= nextGustGapRef.current) {
        lastGustTimeRef.current = now;
        nextGustGapRef.current = 65 + Math.random() * 65;

        const intensity = Math.min(1, Math.abs(delta) / 22);
        const dirBase = Math.max(-4.8, Math.min(4.8, delta * 0.16));
        const randomGust = (Math.random() - 0.5) * (7.5 + intensity * 7.5);
        const swayTarget = Math.max(-10, Math.min(10, dirBase + randomGust));
        const flutterTarget = (Math.random() - 0.5) * (4.8 + intensity * 5.2);

        rawSway.set(swayTarget);
        rawPaperFlutter.set(flutterTarget);
      }

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        rawSway.set(0);
        rawPaperFlutter.set(0);
      }, 115);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, [visible, paperHidden, shouldReduceMotion, rawSway, rawPaperFlutter]);

  useEffect(() => {
    if (impulseKey === prevImpulseRef.current) return;
    prevImpulseRef.current = impulseKey;
    if (shouldReduceMotion || !visible || paperHidden) return;

    const sign = Math.random() > 0.35 ? -1 : 1;
    rawSway.set(sign * (4.5 + Math.random() * 3.5));
    rawPaperFlutter.set(-sign * (2.5 + Math.random() * 2.5));
    const timer = window.setTimeout(() => {
      rawSway.set(0);
      rawPaperFlutter.set(0);
    }, 125);
    return () => window.clearTimeout(timer);
  }, [impulseKey, visible, paperHidden, shouldReduceMotion, rawSway, rawPaperFlutter]);

  useEffect(() => {
    if (catchKey === prevCatchRef.current) return;
    prevCatchRef.current = catchKey;
    if (shouldReduceMotion || !visible) return;

    // Physical CSS rotation: +deg swings bottom left (blown from header->about), -deg swings bottom right (about->header)
    const catchSign = isHeader ? -1 : 1;
    rawSway.set(catchSign * 8.5);
    rawPaperFlutter.set(-catchSign * 6.0);
    const timer = window.setTimeout(() => {
      rawSway.set(0);
      rawPaperFlutter.set(0);
    }, 145);
    return () => window.clearTimeout(timer);
  }, [catchKey, visible, isHeader, shouldReduceMotion, rawSway, rawPaperFlutter]);

  const hiddenAnimate = {
    y: shouldReduceMotion ? 0 : isHeader ? -85 : -125,
    opacity: shouldReduceMotion ? 0 : 1,
    rotate: 0
  };

  const visibleAnimate = {
    y: shouldReduceMotion ? 0 : isInitialLoad ? [-118, 5, -2, 0] : 0,
    opacity: 1,
    rotate: shouldReduceMotion
      ? 0
      : isInitialLoad
        ? [-1.5, 2.2, -4.5, 2.6, -1.2, 0.5, 0]
        : 0
  };

  const showPaper = visible && !paperHidden;

  return (
    <motion.div
      initial={
        isHeader
          ? {
              y: shouldReduceMotion ? 0 : -118,
              opacity: 1,
              rotate: shouldReduceMotion ? 0 : -1.5
            }
          : {
              y: shouldReduceMotion ? 0 : -125,
              opacity: 1,
              rotate: 0
            }
      }
      animate={visible ? visibleAnimate : hiddenAnimate}
      transition={
        visible
          ? isInitialLoad
            ? {
                y: shouldReduceMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 0.95,
                      times: [0, 0.66, 0.85, 1],
                      ease: ['easeIn', 'easeOut', 'easeInOut'],
                      delay: 0.12
                    },
                opacity: { duration: 0.01 },
                rotate: shouldReduceMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 1.9,
                      ease: 'easeInOut',
                      delay: 0.12
                    }
              }
            : {
                y: shouldReduceMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0
                    },
                opacity: { duration: 0.01 },
                rotate: { duration: 0.01 }
              }
          : {
              y: {
                duration: shouldReduceMotion ? 0.01 : 0.26,
                delay: shouldReduceMotion ? 0 : 0.11,
                ease: [0.32, 0, 0.67, 0]
              },
              opacity: { duration: 0.01 },
              rotate: { duration: shouldReduceMotion ? 0.01 : 0.24 }
            }
      }
      style={{
        marginTop: `-${hiddenTail}px`,
        transformOrigin: `50% ${hiddenTail}px`
      }}
      className={`inline-flex flex-col items-center ${
        showPaper ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <motion.div
        style={{
          rotate: smoothSway,
          transformOrigin: `50% ${hiddenTail}px`
        }}
        className="relative flex flex-col items-center"
      >
        {/* 紐：留め具の裏から札の穴の中心まで一直線に接続（ホバー時は動かない） */}
        <svg
          width="20"
          height={svgHeight}
          viewBox={`0 0 20 ${svgHeight}`}
          fill="none"
          aria-hidden="true"
          className="relative z-20 block shrink-0 pointer-events-none"
          style={{ marginBottom: `-${holeCenterOffset}px` }}
        >
          <line
            x1="9.2"
            y1="0"
            x2="9.8"
            y2={cordEndY}
            stroke="#C8625C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="10.8"
            y1="0"
            x2="10.2"
            y2={cordEndY}
            stroke="#67323B"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle
            cx="10"
            cy={knotY}
            r="2"
            fill="#C8625C"
            stroke="#67323B"
            strokeWidth="0.9"
          />
        </svg>

        {/* 札：上下どちらも同じ縦長・薄和紙仕様。ホバー時は穴の中心を支点に札だけが揺れる */}
        <motion.div
          style={{
            rotate: smoothPaperFlutter,
            transformOrigin: `50% ${holeCenterOffset}px`,
            opacity: showPaper ? 1 : 0
          }}
          className="relative z-10"
        >
          <motion.button
            ref={paperRef}
            type="button"
            onClick={onClick}
            tabIndex={showPaper ? tabIndex : -1}
            aria-hidden={!showPaper || ariaHidden}
            aria-label="自己PRを開く"
            whileHover={
              shouldReduceMotion || !showPaper
                ? undefined
                : {
                    rotate: -3.6,
                    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  }
            }
            whileTap={
              shouldReduceMotion || !showPaper
                ? undefined
                : {
                    rotate: -1.5,
                    scale: 0.985,
                    transition: { duration: 0.14 }
                  }
            }
            style={{ transformOrigin: `50% ${holeCenterOffset}px` }}
            className="group relative z-10 w-[36px] cursor-pointer border border-[#745350]/55 bg-[#FFFEEE]/95 pt-[12px] pb-3 text-[#67323B] shadow-[0_6px_14px_rgba(103,50,59,0.14)] transition-colors duration-200 hover:border-[#C8625C] hover:bg-[#FFFDF2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8625C]"
          >
            <FudaPaperInner />
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface FudaWindTransferProps {
  target: 'header' | 'about';
  headerSlotRef: RefObject<HTMLDivElement | null>;
  aboutSlotRef: RefObject<HTMLDivElement | null>;
  headerPaperRef: RefObject<HTMLButtonElement | null>;
  aboutPaperRef: RefObject<HTMLButtonElement | null>;
  onFlightChange: (flying: boolean) => void;
  onLand: (destination: 'header' | 'about') => void;
  onClick: () => void;
}

export function FudaWindTransfer({
  target,
  headerSlotRef,
  aboutSlotRef,
  headerPaperRef,
  aboutPaperRef,
  onFlightChange,
  onLand,
  onClick
}: FudaWindTransferProps) {
  const shouldReduceMotion = useReducedMotion();
  const [flyingTarget, setFlyingTarget] = useState<'header' | 'about' | null>(null);
  const flyingElRef = useRef<HTMLButtonElement>(null);
  const prevTargetRef = useRef<'header' | 'about'>(target);
  const currentPosRef = useRef<{ x: number; y: number; rot: number } | null>(null);
  const initialTransformRef = useRef<string>('translate3d(-9999px, -9999px, 0)');
  const rafRef = useRef<number | null>(null);
  const onFlightChangeRef = useRef(onFlightChange);
  const onLandRef = useRef(onLand);
  onFlightChangeRef.current = onFlightChange;
  onLandRef.current = onLand;

  const getSlotPaperOrigin = (which: 'header' | 'about') => {
    const slotEl = which === 'header' ? headerSlotRef.current : aboutSlotRef.current;
    if (!slotEl) return null;
    const rect = slotEl.getBoundingClientRect();
    const visibleCord = which === 'header' ? 16 : 20;
    return {
      x: rect.left + rect.width / 2 - 18,
      y: rect.top + visibleCord
    };
  };

  useLayoutEffect(() => {
    if (prevTargetRef.current === target) return;
    const fromSide = prevTargetRef.current;
    prevTargetRef.current = target;

    if (shouldReduceMotion) {
      onFlightChangeRef.current(false);
      onLandRef.current(target);
      return;
    }

    let startPos = currentPosRef.current;
    if (!startPos) {
      const fromPaper = fromSide === 'header' ? headerPaperRef.current : aboutPaperRef.current;
      if (fromPaper) {
        const r = fromPaper.getBoundingClientRect();
        startPos = { x: r.left, y: r.top, rot: 0 };
      } else {
        const fallback = getSlotPaperOrigin(fromSide);
        if (fallback) {
          startPos = { x: fallback.x, y: fallback.y, rot: 0 };
        }
      }
    }

    if (!startPos) {
      onFlightChangeRef.current(false);
      onLandRef.current(target);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    initialTransformRef.current = `translate3d(${startPos.x.toFixed(2)}px, ${startPos.y.toFixed(
      2
    )}px, 0) rotate(${startPos.rot.toFixed(2)}deg)`;

    onFlightChangeRef.current(true);
    setFlyingTarget(target);

    const startTime = performance.now();
    const duration = 680;
    const startX = startPos.x;
    const startY = startPos.y;
    const startRot = startPos.rot;
    const goingToAbout = target === 'about';

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);

      const dest = getSlotPaperOrigin(target);
      const endX = dest ? dest.x : startX;
      const endY = dest ? dest.y : startY;

      let u = 0;
      let dx = 0;
      let dy = 0;
      let rot = 0;
      let scaleX = 1;

      if (raw < 0.14) {
        // Phase 1: 予備動作（風を受けてわずかに引き戻される）
        const k = raw / 0.14;
        const h = k * k * (3 - 2 * k);
        u = -0.025 * h;
        dx = (goingToAbout ? 10 : -10) * h;
        dy = (goingToAbout ? -8 : 10) * h;
        rot = (goingToAbout ? -11 : 12) * h;
        scaleX = 1 - 0.07 * h;
      } else if (raw < 0.82) {
        // Phase 2: ひと吹きの突風（途中減速のない単一の加速カーブで紐へ飛ぶ）
        const s = (raw - 0.14) / 0.68;
        const w = Math.pow(s, 1.32);
        const bell = Math.sin(s * Math.PI);
        u = -0.025 + 1.065 * w;
        dx =
          (goingToAbout ? 10 : -10) * (1 - w) +
          (goingToAbout ? 22 : -24) * bell +
          (goingToAbout ? -14 : 14) * w;
        dy =
          (goingToAbout ? -8 : 10) * (1 - w) -
          24 * bell +
          (goingToAbout ? 10 : -10) * w;
        const startTilt = goingToAbout ? -11 : 12;
        const endTilt = goingToAbout ? 18 : -17;
        const flutter = Math.sin(s * Math.PI * 2.5) * bell * 7;
        rot = startTilt * (1 - w) + endTilt * w + (goingToAbout ? 12 : -12) * bell + flutter;
        scaleX = 1 - 0.07 * (1 - w) - 0.18 * bell - 0.04 * w;
      } else {
        // Phase 3: オーバーシュートから紐に捕まって引き戻される
        const c = (raw - 0.82) / 0.18;
        const back = 1 - Math.pow(1 - c, 2.2);
        u = 1.04 * (1 - back) + 1.0 * back;
        dx = (goingToAbout ? -14 : 14) * (1 - back);
        dy = (goingToAbout ? 10 : -10) * (1 - back);
        const snagTilt = goingToAbout ? 18 : -17;
        const settleTilt = goingToAbout ? 6 : -6;
        rot = snagTilt * (1 - back) + settleTilt * back;
        scaleX = 0.96 + 0.04 * back;
      }

      const blendStartRot = startRot * Math.max(0, 1 - raw * 4);
      const finalRot = rot + blendStartRot;
      const x = startX + (endX - startX) * u + dx;
      const y = startY + (endY - startY) * u + dy;

      currentPosRef.current = { x, y, rot: finalRot };

      if (flyingElRef.current) {
        flyingElRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, 0) rotate(${finalRot.toFixed(2)}deg) scaleX(${scaleX.toFixed(3)})`;
      }

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        currentPosRef.current = null;
        setFlyingTarget(null);
        onFlightChangeRef.current(false);
        onLandRef.current(target);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, shouldReduceMotion, headerSlotRef, aboutSlotRef, headerPaperRef, aboutPaperRef]);

  if (!flyingTarget) return null;

  return (
    <button
      ref={flyingElRef}
      type="button"
      onClick={onClick}
      aria-hidden="true"
      tabIndex={-1}
      style={{
        left: 0,
        top: 0,
        transform: initialTransformRef.current,
        transformOrigin: '50% 17px'
      }}
      className="fixed z-40 w-[36px] cursor-pointer border border-[#745350]/55 bg-[#FFFEEE]/95 pt-[12px] pb-3 text-[#67323B] shadow-[0_14px_26px_rgba(103,50,59,0.22)] will-change-transform"
    >
      <FudaPaperInner />
    </button>
  );
}

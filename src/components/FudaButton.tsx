import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

export interface FudaLandingInfo {
  key: number;
  tiltDeg: number;
  yawDeg: number;
  velocityX: number;
  velocityY: number;
}

interface FudaButtonProps {
  variant: 'header' | 'about';
  hasPaper: boolean;
  isFlying?: boolean;
  catchInfo?: FudaLandingInfo;
  onClick: () => void;
  impulseKey?: number;
  softImpulseKey?: number;
  tabIndex?: number;
  ariaHidden?: boolean;
  paperRef?: RefObject<HTMLButtonElement | null>;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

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
  hasPaper,
  isFlying = false,
  catchInfo,
  onClick,
  impulseKey = 0,
  softImpulseKey = 0,
  tabIndex,
  ariaHidden,
  paperRef
}: FudaButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const isHeader = variant === 'header';

  // Exact pixel alignment between cord end and punched hole center:
  // button border (1px) + pt-[12px] + half of 8px hole (4px) = 17px
  const holeCenterOffset = 17;
  const hiddenTail = isHeader ? 44 : 130;
  const visibleCord = isHeader ? 16 : 20;
  const svgHeight = hiddenTail + visibleCord + holeCenterOffset;
  const cordEndY = svgHeight;
  const knotY = svgHeight - 3;

  // Coupled cord + paper pendulum physics
  const rawSway = useMotionValue(0);
  const smoothSway = useSpring(rawSway, { stiffness: 96, damping: 5.2, mass: 0.92 });
  const rawPaperFlutter = useMotionValue(0);
  const smoothPaperFlutter = useSpring(rawPaperFlutter, {
    stiffness: 145,
    damping: 5.8,
    mass: 0.42
  });
  const rawSnagTug = useMotionValue(0);
  const smoothSnagTug = useSpring(rawSnagTug, { stiffness: 280, damping: 14, mass: 0.5 });

  const paperYaw = useTransform(smoothPaperFlutter, (deg) => clamp(deg * 1.5, -24, 24));
  const paperPitch = useTransform(smoothPaperFlutter, (deg) => Math.min(10, Math.abs(deg) * 0.55));

  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const lastGustTimeRef = useRef(0);
  const nextGustGapRef = useRef(75);
  const resetTimerRef = useRef<number | null>(null);
  const prevImpulseRef = useRef(impulseKey);
  const prevSoftImpulseRef = useRef(softImpulseKey);
  const softDirRef = useRef(1);
  const prevCatchKeyRef = useRef(catchInfo?.key ?? 0);
  const prevHasPaperRef = useRef(hasPaper);

  // Scroll breeze affecting both cord (even empty, lightly) and paper
  useEffect(() => {
    if (shouldReduceMotion) {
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
        nextGustGapRef.current = 110 + Math.random() * 50;

        const intensity = Math.min(1, Math.abs(delta) / 36);
        const dirBase = clamp(delta * 0.1, -3.2, 3.2);
        const gentleFlutter = (Math.random() - 0.5) * (2.4 + intensity * 2.2);
        const swayScale = hasPaper ? 1 : 0.35;
        rawSway.set(clamp(dirBase + gentleFlutter, -5.2, 5.2) * swayScale);
        if (hasPaper) {
          rawPaperFlutter.set(clamp(dirBase * 0.8 + (Math.random() - 0.5) * 2.6, -4.5, 4.5));
        }
      }

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        rawSway.set(0);
        rawPaperFlutter.set(0);
      }, 160);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, [hasPaper, shouldReduceMotion, rawSway, rawPaperFlutter]);

  // Drawer breeze impulse
  useEffect(() => {
    if (impulseKey === prevImpulseRef.current) return;
    prevImpulseRef.current = impulseKey;
    if (shouldReduceMotion || !hasPaper) return;

    const sign = Math.random() > 0.35 ? -1 : 1;
    rawSway.set(sign * (4.5 + Math.random() * 3.5));
    rawPaperFlutter.set(-sign * (3 + Math.random() * 2.5));
    const timer = window.setTimeout(() => {
      rawSway.set(0);
      rawPaperFlutter.set(0);
    }, 125);
    return () => window.clearTimeout(timer);
  }, [impulseKey, hasPaper, shouldReduceMotion, rawSway, rawPaperFlutter]);

  // Breeze impulse when cards fade into view (coupled cord + paper lag + faint vertical tug)
  useEffect(() => {
    if (softImpulseKey === prevSoftImpulseRef.current) return;
    prevSoftImpulseRef.current = softImpulseKey;
    if (shouldReduceMotion || !hasPaper) return;

    softDirRef.current *= -1;
    const sign = softDirRef.current;
    rawSway.set(sign * (4.4 + Math.random() * 2.2));
    rawPaperFlutter.set(-sign * (4.8 + Math.random() * 2.8));
    rawSnagTug.set(1.2 + Math.random() * 0.7);
    const tugTimer = window.setTimeout(() => {
      rawSnagTug.set(0);
    }, 85);
    const timer = window.setTimeout(() => {
      rawSway.set(0);
      rawPaperFlutter.set(0);
    }, 155);
    return () => {
      window.clearTimeout(tugTimer);
      window.clearTimeout(timer);
    };
  }, [softImpulseKey, hasPaper, shouldReduceMotion, rawSway, rawPaperFlutter, rawSnagTug]);

  // Gentle cord recoil when wind blows the paper off this cord
  useEffect(() => {
    const wasHolding = prevHasPaperRef.current;
    prevHasPaperRef.current = hasPaper;
    if (shouldReduceMotion) return;

    if (wasHolding && !hasPaper && isFlying) {
      const recoilDir = isHeader ? -1 : 1;
      rawSway.set(recoilDir * 7.5);
      const timer = window.setTimeout(() => {
        rawSway.set(0);
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [hasPaper, isFlying, isHeader, shouldReduceMotion, rawSway]);

  // Catch snag physics: flying tag stops at the hole while body & cord whip from momentum
  useLayoutEffect(() => {
    const nextKey = catchInfo?.key ?? 0;
    if (nextKey === prevCatchKeyRef.current) return;
    prevCatchKeyRef.current = nextKey;
    if (shouldReduceMotion || !hasPaper) return;

    const arrivalTilt = catchInfo?.tiltDeg ?? (isHeader ? -8 : 8);
    const vx = catchInfo?.velocityX ?? (isHeader ? 340 : -340);
    const vy = catchInfo?.velocityY ?? 0;

    // Inertia swings the bottom of the paper along its arrival velocity direction:
    // moving LEFT (vx < 0) => bottom swings LEFT => positive CSS rotateZ; moving RIGHT => negative rotateZ
    const inertiaDir = vx !== 0 ? (vx < 0 ? 1 : -1) : isHeader ? -1 : 1;
    const speedFactor = clamp(Math.abs(vx) / 360, 0.55, 1.35);

    const cordWhip = inertiaDir * 13.5 * speedFactor;
    const paperWhip = inertiaDir * 19.5 * speedFactor;
    const tugPx = clamp(Math.abs(vy) * 0.012 + 2.5, 2, 6.5);

    // Continuity at the exact catch frame, then whip forward and damp out like a real pendulum
    smoothPaperFlutter.jump(arrivalTilt);
    rawSway.set(cordWhip);
    rawPaperFlutter.set(paperWhip);
    rawSnagTug.set(tugPx);

    const tugTimer = window.setTimeout(() => {
      rawSnagTug.set(0);
    }, 85);

    const releaseTimer = window.setTimeout(() => {
      rawSway.set(0);
      rawPaperFlutter.set(0);
    }, 125);

    return () => {
      window.clearTimeout(tugTimer);
      window.clearTimeout(releaseTimer);
    };
  }, [
    catchInfo,
    hasPaper,
    isHeader,
    shouldReduceMotion,
    rawSway,
    rawPaperFlutter,
    rawSnagTug,
    smoothPaperFlutter
  ]);

  return (
    <motion.div
      style={{
        marginTop: `-${hiddenTail}px`,
        transformOrigin: `50% ${hiddenTail}px`,
        y: shouldReduceMotion ? 0 : smoothSnagTug
      }}
      className={`inline-flex flex-col items-center ${
        hasPaper ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <motion.div
        style={{
          rotate: shouldReduceMotion ? 0 : smoothSway,
          transformOrigin: `50% ${hiddenTail}px`
        }}
        className="relative flex flex-col items-center"
      >
        {/* 紐：常に留め具から垂れており、風が吹くと揺れ、飛んできた札を先端で受け止める */}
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

        {/* 札：影なしの薄和紙仕様。ホバー・風揺れ時は穴の中心を支点に3Dで軽やかに揺れる */}
        <div style={{ perspective: '520px' }} className="relative z-10">
          <motion.div
            style={{
              rotateZ: shouldReduceMotion ? 0 : smoothPaperFlutter,
              rotateY: shouldReduceMotion ? 0 : paperYaw,
              rotateX: shouldReduceMotion ? 0 : paperPitch,
              transformOrigin: `50% ${holeCenterOffset}px`,
              opacity: hasPaper ? 1 : 0
            }}
          >
            <motion.button
              ref={paperRef}
              type="button"
              onClick={onClick}
              tabIndex={hasPaper ? tabIndex : -1}
              aria-hidden={!hasPaper || ariaHidden}
              aria-label="自己PRを開く"
              whileHover={
                shouldReduceMotion || !hasPaper
                  ? undefined
                  : {
                      rotateZ: -4.2,
                      rotateY: 11,
                      transition: { type: 'spring', stiffness: 170, damping: 8.5, mass: 0.55 }
                    }
              }
              whileTap={
                shouldReduceMotion || !hasPaper
                  ? undefined
                  : {
                      rotateZ: -1.5,
                      scale: 0.98,
                      transition: { duration: 0.12 }
                    }
              }
              style={{ transformOrigin: `50% ${holeCenterOffset}px` }}
              className="fuda-paper group relative z-10 w-[36px] cursor-pointer border border-[#745350]/60 pt-[12px] pb-3 text-[#67323B] transition-colors duration-200 hover:border-[#C8625C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8625C]"
            >
              <FudaPaperInner />
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface FlightSimState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  age: number;
  durationEst: number;
  phaseA: number;
  phaseB: number;
  phaseC: number;
  lastDest: { x: number; y: number };
  destVx: number;
  destVy: number;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

interface FudaWindTransferProps {
  target: 'header' | 'about';
  headerSlotRef: RefObject<HTMLDivElement | null>;
  aboutSlotRef: RefObject<HTMLDivElement | null>;
  headerPaperRef: RefObject<HTMLButtonElement | null>;
  aboutPaperRef: RefObject<HTMLButtonElement | null>;
  onFlightChange: (flying: boolean) => void;
  onLand: (
    destination: 'header' | 'about',
    landing: { tiltDeg: number; yawDeg: number; velocityX: number; velocityY: number }
  ) => void;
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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const flyingElRef = useRef<HTMLButtonElement>(null);
  const prevTargetRef = useRef<'header' | 'about'>(target);
  const simRef = useRef<FlightSimState | null>(null);
  const initialWrapperTransformRef = useRef<string>('translate3d(-9999px, -9999px, 0)');
  const initialPaperTransformRef = useRef<string>(
    'rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'
  );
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
      simRef.current = null;
      onFlightChangeRef.current(false);
      onLandRef.current(target, { tiltDeg: 0, yawDeg: 0, velocityX: 0, velocityY: 0 });
      return;
    }

    const destOrigin = getSlotPaperOrigin(target);
    const goingToAbout = target === 'about';

    let sim = simRef.current;
    if (sim) {
      // Mid-air wind shift when scroll direction reverses during flight
      sim.age = 0.08;
      sim.vy -= 120;
      sim.vx += goingToAbout ? -110 : 110;
      if (destOrigin) {
        const dist = Math.hypot(destOrigin.x - sim.x, destOrigin.y - sim.y);
        sim.durationEst = clamp(0.72 + dist / 2600, 0.72, 0.98);
        sim.lastDest = destOrigin;
      }
    } else {
      let startOrigin: { x: number; y: number } | null = null;
      const fromPaper = fromSide === 'header' ? headerPaperRef.current : aboutPaperRef.current;
      if (fromPaper) {
        const r = fromPaper.getBoundingClientRect();
        startOrigin = { x: r.left + r.width / 2 - 18, y: r.top };
      } else {
        startOrigin = getSlotPaperOrigin(fromSide);
      }

      if (!startOrigin || !destOrigin) {
        onFlightChangeRef.current(false);
        onLandRef.current(target, { tiltDeg: 0, yawDeg: 0, velocityX: 0, velocityY: 0 });
        return;
      }

      const dist0 = Math.hypot(destOrigin.x - startOrigin.x, destOrigin.y - startOrigin.y);
      const jitter = 0.9 + Math.random() * 0.2;

      // Strong gusty launch lifting the light tag off the cord into the wind stream
      const initVx = goingToAbout
        ? (-220 - Math.min(120, dist0 * 0.14)) * jitter
        : (210 + Math.min(120, dist0 * 0.14)) * jitter;
      const initVy = goingToAbout
        ? (-210 - Math.min(90, dist0 * 0.08)) * jitter
        : (-280 - Math.min(100, dist0 * 0.09)) * jitter;

      sim = {
        x: startOrigin.x,
        y: startOrigin.y,
        vx: initVx,
        vy: initVy,
        rx: goingToAbout ? 14 : -12,
        ry: goingToAbout ? -24 : 24,
        rz: goingToAbout ? -10 : 10,
        age: 0,
        durationEst: clamp(0.75 + dist0 / 2600, 0.78, 1.02),
        phaseA: Math.random() * Math.PI * 2,
        phaseB: Math.random() * Math.PI * 2,
        phaseC: Math.random() * Math.PI * 2,
        lastDest: destOrigin,
        destVx: 0,
        destVy: 0
      };
      simRef.current = sim;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    initialWrapperTransformRef.current = `translate3d(${sim.x.toFixed(2)}px, ${sim.y.toFixed(
      2
    )}px, 0)`;
    initialPaperTransformRef.current = `rotateX(${sim.rx.toFixed(2)}deg) rotateY(${sim.ry.toFixed(
      2
    )}deg) rotateZ(${sim.rz.toFixed(2)}deg) scale(1)`;

    onFlightChangeRef.current(true);
    setFlyingTarget(target);

    let lastNow = performance.now();

    const tick = (now: number) => {
      const state = simRef.current;
      if (!state) return;

      const dt = clamp((now - lastNow) / 1000, 0.001, 0.032);
      lastNow = now;
      state.age += dt;

      const liveDest = getSlotPaperOrigin(target);
      if (liveDest) {
        const rawDvx = clamp((liveDest.x - state.lastDest.x) / dt, -1400, 1400);
        const rawDvy = clamp((liveDest.y - state.lastDest.y) / dt, -1400, 1400);
        state.destVx += (rawDvx - state.destVx) * 0.35;
        state.destVy += (rawDvy - state.destVy) * 0.35;
        state.lastDest = liveDest;
      }
      const dest = state.lastDest;

      const prevX = state.x;
      const prevY = state.y;

      const ex = dest.x - state.x;
      const ey = dest.y - state.y;
      const dist = Math.hypot(ex, ey);
      const invDist = dist > 0.001 ? 1 / dist : 0;
      const ux = ex * invDist;
      const uy = ey * invDist;

      // Relative velocity against possibly-scrolling cord slot
      const rvx = state.vx - state.destVx;
      const rvy = state.vy - state.destVy;
      const vRad = rvx * ux + rvy * uy;
      const vTanX = rvx - vRad * ux;
      const vTanY = rvy - vRad * uy;

      const u = clamp(state.age / state.durationEst, 0, 1);
      const smoothU = u * u * (3 - 2 * u);
      const overtime = Math.max(0, state.age - state.durationEst);

      // Wind stream carries the paper briskly right into the cord without magnetic braking
      const desiredSpeed = clamp(
        240 + dist * (1.2 + 2.8 * smoothU) + overtime * 900,
        260,
        1500
      );
      const radialAccel = (desiredSpeed - vRad) * (1.8 + 5.5 * smoothU + overtime * 12);
      const crossDrag = 1.6 + 8.5 * smoothU + overtime * 16;

      // Gusty wind eddies mid-flight that taper cleanly before cord capture
      const gustEnv = Math.sin(u * Math.PI) * (1 - smoothstep(0.75, 1.0, u));
      const gustX =
        (Math.sin(state.age * 4.5 + state.phaseA) * 260 +
          Math.cos(state.age * 9.1 + state.phaseB) * 140) *
        gustEnv;
      const gustY = (Math.cos(state.age * 5.0 + state.phaseC) * 200 - 120) * gustEnv;

      const ax = ux * radialAccel - vTanX * crossDrag + gustX;
      const ay = uy * radialAccel - vTanY * crossDrag + gustY;

      state.vx += ax * dt;
      state.vy += ay * dt;
      state.x += state.vx * dt;
      state.y += state.vy * dt;

      const speed = Math.hypot(state.vx, state.vy);
      const speedEnv = clamp(speed / 460, 0.25, 1.15);
      const flutterEnv = Math.max(0.35 * speedEnv, gustEnv * 0.95);

      const dragRz = clamp(state.vx * 0.036, -30, 30);
      const waveRz = Math.sin(state.age * 8.6 + state.phaseA) * 15 * gustEnv;
      const targetRz = dragRz + waveRz;

      const targetRy =
        (Math.sin(state.age * 6.8 + state.phaseB) * 44 - clamp(state.vx * 0.032, -26, 26)) *
        flutterEnv;
      const targetRx =
        (Math.cos(state.age * 7.5 + state.phaseC) * 26 + clamp(-state.vy * 0.03, -24, 24)) *
        flutterEnv;

      const rotAlpha = 1 - Math.exp(-15 * dt);
      state.rx += (targetRx - state.rx) * rotAlpha;
      state.ry += (targetRy - state.ry) * rotAlpha;
      state.rz += (targetRz - state.rz) * rotAlpha;

      // Continuous segment-to-point check so fast motion never tunnels past or teleports
      const segDx = state.x - prevX;
      const segDy = state.y - prevY;
      const segLenSq = segDx * segDx + segDy * segDy;
      const tProj =
        segLenSq > 0.0001
          ? clamp(((dest.x - prevX) * segDx + (dest.y - prevY) * segDy) / segLenSq, 0, 1)
          : 0;
      const closestX = prevX + segDx * tProj;
      const closestY = prevY + segDy * tProj;
      const closestDist = Math.hypot(dest.x - closestX, dest.y - closestY);

      const scale = 1 + 0.04 * gustEnv;

      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(
          2
        )}px, 0)`;
      }
      if (flyingElRef.current) {
        flyingElRef.current.style.transform = `rotateX(${state.rx.toFixed(
          2
        )}deg) rotateY(${state.ry.toFixed(2)}deg) rotateZ(${state.rz.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
      }

      const caught = state.age > 0.35 && closestDist <= 8;

      if (!caught) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        const landing = {
          tiltDeg: clamp(state.rz, -22, 22),
          yawDeg: clamp(state.ry, -26, 26),
          velocityX: state.vx,
          velocityY: state.vy
        };
        simRef.current = null;
        setFlyingTarget(null);
        onFlightChangeRef.current(false);
        onLandRef.current(target, landing);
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
    <div
      ref={wrapperRef}
      style={{
        left: 0,
        top: 0,
        transform: initialWrapperTransformRef.current,
        perspective: '620px'
      }}
      className="pointer-events-none fixed z-40 will-change-transform"
    >
      <button
        ref={flyingElRef}
        type="button"
        onClick={onClick}
        aria-hidden="true"
        tabIndex={-1}
        style={{
          transform: initialPaperTransformRef.current,
          transformOrigin: '50% 17px',
          transformStyle: 'preserve-3d'
        }}
        className="fuda-paper pointer-events-auto relative w-[36px] cursor-pointer border border-[#745350]/60 pt-[12px] pb-3 text-[#67323B] will-change-transform"
      >
        <FudaPaperInner />
      </button>
    </div>
  );
}

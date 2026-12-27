import { type ReactNode, type RefObject, useEffect, useRef } from 'react';

interface SoftStickyProps {
  children: ReactNode;
  className?: string;
  innerRef?: RefObject<HTMLDivElement | null>;
  topOffset?: number;
  bottomClearance?: number;
  topKnee?: number;
  bottomKnee?: number;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function computeSoftStickyY(
  raw: number,
  maxTravel: number,
  topKneePref: number,
  bottomKneePref: number
): number {
  if (maxTravel <= 0) return 0;

  const kneeTop = Math.min(topKneePref, maxTravel * 0.2);
  const kneeBottom = Math.min(bottomKneePref, maxTravel * 0.48);

  if (raw <= -kneeTop) return 0;

  if (kneeTop > 0 && raw < kneeTop) {
    const u = (raw + kneeTop) / (2 * kneeTop);
    return kneeTop * u * u;
  }

  if (raw <= maxTravel - kneeBottom) {
    return raw;
  }

  if (kneeBottom > 0 && raw < maxTravel + kneeBottom) {
    const u = (raw - (maxTravel - kneeBottom)) / (2 * kneeBottom);
    return maxTravel - kneeBottom + kneeBottom * (1 - (1 - u) * (1 - u));
  }

  return maxTravel;
}

export function SoftSticky({
  children,
  className = '',
  innerRef,
  topOffset = 96,
  bottomClearance = 136,
  topKnee = 84,
  bottomKnee = 190
}: SoftStickyProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fallbackInnerRef = useRef<HTMLDivElement>(null);
  const cardRef = innerRef ?? fallbackInnerRef;

  useEffect(() => {
    const track = trackRef.current;
    const card = cardRef.current;
    if (!track || !card) return;

    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = 0;
    let lastTime = 0;
    let currentY = 0;
    let targetY = 0;
    let initialized = false;

    const applyTransform = (y: number) => {
      if (!mqDesktop.matches || y === 0) {
        card.style.transform = '';
      } else {
        card.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
    };

    const measureTarget = () => {
      if (!mqDesktop.matches) return 0;
      const trackRect = track.getBoundingClientRect();
      const cardH = card.offsetHeight;
      const maxTravel = Math.max(0, track.offsetHeight - cardH - bottomClearance);
      const raw = topOffset - trackRect.top;
      return clamp(computeSoftStickyY(raw, maxTravel, topKnee, bottomKnee), 0, maxTravel);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!mqDesktop.matches) {
        currentY = 0;
        targetY = 0;
        applyTransform(0);
        return;
      }

      targetY = measureTarget();

      if (!initialized || mqReduced.matches) {
        currentY = targetY;
        initialized = true;
        applyTransform(currentY);
        lastTime = now;
        return;
      }

      const dt = lastTime > 0 ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const diff = targetY - currentY;
      if (Math.abs(diff) <= 0.15) {
        currentY = targetY;
        applyTransform(currentY);
        return;
      }

      const alpha = 1 - Math.exp(-16 * dt);
      currentY += diff * alpha;
      applyTransform(currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncImmediate = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      targetY = measureTarget();
      currentY = targetY;
      initialized = true;
      applyTransform(currentY);
    };

    syncImmediate();

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', syncImmediate, { passive: true });
    mqDesktop.addEventListener('change', syncImmediate);
    mqReduced.addEventListener('change', syncImmediate);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        scheduleTick();
      });
      ro.observe(track);
      ro.observe(card);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', syncImmediate);
      mqDesktop.removeEventListener('change', syncImmediate);
      mqReduced.removeEventListener('change', syncImmediate);
      ro?.disconnect();
      card.style.transform = '';
    };
  }, [cardRef, topOffset, bottomClearance, topKnee, bottomKnee]);

  return (
    <div ref={trackRef} className={`relative ${className}`}>
      <div ref={cardRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

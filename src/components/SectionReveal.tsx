import type { ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function SectionReveal({ children, className, delay = 0 }: SectionRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 'some', margin: '0px 0px -20px 0px' }}
      transition={{ duration: 0.82, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

export function FadeIn({
  children,
  className,
  delay = 0,
  y = 14,
  duration = 0.85
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 'some', margin: '0px 0px -24px 0px' }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface HeroDepthLayerProps {
  children: ReactNode;
  className?: string;
}

export function HeroDepthLayer({ children, className }: HeroDepthLayerProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 620], [0, 18]);

  return (
    <motion.div style={shouldReduceMotion ? undefined : { y }} className={className}>
      {children}
    </motion.div>
  );
}

interface FudaCardRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  tilt?: number;
  y?: number;
  rotateX?: number;
  duration?: number;
  onReveal?: () => void;
}

export function FudaCardReveal({
  children,
  className,
  delay = 0,
  tilt = -2.8,
  y = 26,
  rotateX = 11,
  duration = 0.42,
  onReveal
}: FudaCardRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialYaw = tilt === 0 ? 0 : tilt > 0 ? -Math.min(5.5, tilt * 1.45) : Math.max(-5.5, tilt * 1.45);

  return (
    <motion.div
      initial={{
        opacity: 0,
        y,
        rotateZ: tilt,
        rotateX,
        rotateY: initialYaw,
        scale: 0.962,
        transformPerspective: 920
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        rotateZ: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        transformPerspective: 920
      }}
      onViewportEnter={onReveal}
      viewport={{ once: false, amount: 'some', margin: '0px 0px -24px 0px' }}
      transition={{
        opacity: { duration, delay, ease: [0.22, 1, 0.36, 1] },
        y: { type: 'spring', stiffness: 175, damping: 14.5, mass: 0.85, delay },
        rotateZ: { type: 'spring', stiffness: 112, damping: 7.8, mass: 0.72, delay },
        rotateX: { type: 'spring', stiffness: 142, damping: 9.8, mass: 0.62, delay },
        rotateY: { type: 'spring', stiffness: 126, damping: 8.8, mass: 0.58, delay },
        scale: { type: 'spring', stiffness: 195, damping: 17, mass: 0.75, delay }
      }}
      style={{ transformOrigin: '50% 6%' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}


import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { Sparkles } from 'lucide-react';

interface CosmicBackdropProps {
  intense?: boolean;
}

const FLOATING_PARTICLES = [
  { top: '12%', left: '9%', size: 'w-1.5 h-1.5', color: 'bg-cyan-400/70', delay: '0s' },
  { top: '24%', left: '24%', size: 'w-1 h-1', color: 'bg-purple-400/70', delay: '0.8s' },
  { top: '16%', left: '54%', size: 'w-1.5 h-1.5', color: 'bg-blue-400/70', delay: '1.5s' },
  { top: '65%', left: '14%', size: 'w-1 h-1', color: 'bg-violet-400/70', delay: '0.4s' },
  { top: '78%', left: '42%', size: 'w-1.5 h-1.5', color: 'bg-cyan-300/70', delay: '1.2s' },
  { top: '22%', left: '86%', size: 'w-1.5 h-1.5', color: 'bg-pink-400/70', delay: '2.0s' },
  { top: '68%', left: '90%', size: 'w-1 h-1', color: 'bg-indigo-300/70', delay: '0.6s' },
  { top: '86%', left: '76%', size: 'w-1.5 h-1.5', color: 'bg-purple-400/70', delay: '1.8s' },
];

export function CosmicBackdrop({ intense = false }: CosmicBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Light mode subtle atmospheric wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(6,182,212,0.08),transparent_50%)] dark:hidden" />

      {/* Dark mode cosmic midnight gradient */}
      <div
        className={`hidden dark:block absolute inset-0 ${
          intense
            ? 'bg-[radial-gradient(ellipse_at_top_left,#1f1147_0%,#090e26_48%,#050816_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,#151238_0%,#070b1e_55%,#050816_100%)]'
        }`}
      />

      {/* Ambient drifting nebula orbs (dark mode primarily, subtle in light) */}
      <div
        className={`animate-welcome-drift absolute -top-40 -left-24 w-[32rem] h-[32rem] rounded-full bg-gradient-to-br from-purple-600/20 via-indigo-600/15 to-transparent blur-[120px] ${
          intense ? 'dark:from-purple-600/30 dark:via-violet-600/20' : 'dark:from-purple-600/18 dark:via-blue-700/12'
        }`}
      />
      <div
        className={`animate-welcome-drift absolute top-1/4 -right-28 w-[30rem] h-[30rem] rounded-full bg-gradient-to-bl from-cyan-500/15 via-blue-600/12 to-transparent blur-[120px] ${
          intense ? 'dark:from-cyan-500/25 dark:via-blue-600/20' : 'dark:from-cyan-500/14 dark:via-indigo-600/12'
        }`}
        style={{ animationDelay: '-4s' }}
      />
      {intense && (
        <div
          className="animate-welcome-drift hidden dark:block absolute -bottom-32 left-1/3 w-[28rem] h-[28rem] rounded-full bg-gradient-to-tr from-pink-500/20 via-purple-600/15 to-transparent blur-[130px]"
          style={{ animationDelay: '-8s' }}
        />
      )}

      {/* Perspective subtle tech grid */}
      <div className="bg-tech-grid absolute inset-0 opacity-60 dark:opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />

      {/* Twinkling particles */}
      {FLOATING_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{ top: p.top, left: p.left, animationDelay: p.delay }}
          className={`hidden dark:block animate-welcome-particle absolute rounded-full ${p.size} ${p.color}`}
        />
      ))}
    </div>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  onClick?: () => void;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  onClick,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={
        prefersReduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: 'preserve-3d',
            }
      }
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ duration: 0.2 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface GlowingOrbProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
  className?: string;
}

export function GlowingOrb({ size = 'md', active = false, className = '' }: GlowingOrbProps) {
  const prefersReduced = useReducedMotion();
  const dimensions =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
      ? 'w-16 h-16'
      : 'w-11 h-11';

  const iconSize =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'sm'
      ? 'w-4 h-4'
      : size === 'lg'
      ? 'w-7 h-7'
      : 'w-5 h-5';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dimensions} ${className}`}>
      {/* Outer energy ring */}
      <motion.span
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : active
            ? { scale: [1, 1.24, 1], opacity: [0.55, 0.9, 0.55] }
            : { scale: [1, 1.08, 1], opacity: [0.35, 0.6, 0.35] }
        }
        transition={{
          duration: active ? 1.4 : 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 blur-md"
      />
      {/* Rotating orbital hairline */}
      <span
        aria-hidden="true"
        className={`absolute -inset-0.5 rounded-full border border-cyan-300/40 border-t-pink-400/80 border-r-purple-400/60 ${
          active && !prefersReduced ? 'animate-orb-spin' : ''
        }`}
      />
      {/* Core sphere */}
      <span className="relative w-full h-full rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-purple-500/30 border border-white/25">
        <Sparkles className={iconSize} />
      </span>
    </div>
  );
}

interface PageTransitionProps {
  children: React.ReactNode;
  transitionKey: string;
}

export function PageTransition({ children, transitionKey }: PageTransitionProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      key={transitionKey}
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.05,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      variants={
        prefersReduced
          ? undefined
          : {
              hidden: { opacity: 0, y: 12 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}


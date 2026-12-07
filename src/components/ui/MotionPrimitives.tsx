import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { Sparkles } from 'lucide-react';

interface CosmicBackdropProps {
  intense?: boolean;
}

const FLOATING_PARTICLES = [
  { top: '11%', left: '8%', size: 'w-2 h-2', color: 'bg-[#FFF0A8]/90 shadow-[0_0_10px_#FFF0A8]', delay: '0s' },
  { top: '23%', left: '22%', size: 'w-1.5 h-1.5', color: 'bg-[#B8DFFF]/90 shadow-[0_0_8px_#B8DFFF]', delay: '0.8s' },
  { top: '15%', left: '54%', size: 'w-2 h-2', color: 'bg-[#F6C5E8]/85 shadow-[0_0_10px_#F6C5E8]', delay: '1.5s' },
  { top: '63%', left: '12%', size: 'w-1.5 h-1.5', color: 'bg-[#DCD2FF]/90', delay: '0.4s' },
  { top: '76%', left: '41%', size: 'w-2 h-2', color: 'bg-[#B8DFFF]/85 shadow-[0_0_10px_#B8DFFF]', delay: '1.2s' },
  { top: '20%', left: '87%', size: 'w-1.5 h-1.5', color: 'bg-[#FFF0A8]/90', delay: '2.0s' },
  { top: '66%', left: '91%', size: 'w-1.5 h-1.5', color: 'bg-[#FCFAFF]/85', delay: '0.6s' },
  { top: '86%', left: '75%', size: 'w-2 h-2', color: 'bg-[#F6C5E8]/85 shadow-[0_0_10px_#F6C5E8]', delay: '1.8s' },
  { top: '44%', left: '94%', size: 'w-1.5 h-1.5', color: 'bg-[#DCD2FF]/80', delay: '1.1s' },
  { top: '39%', left: '4%', size: 'w-1.5 h-1.5', color: 'bg-[#FFF0A8]/85', delay: '2.3s' },
];

const DOODLES = [
  { label: '{ }', top: '18%', left: '14%', rotate: -12, accent: 'text-[#44315F]/20 dark:text-[#DCD2FF]/35', delay: 0 },
  { label: '</>', top: '27%', left: '85%', rotate: 10, accent: 'text-[#44315F]/20 dark:text-[#B8DFFF]/35', delay: 0.7 },
  { label: '=>', top: '74%', left: '18%', rotate: -6, accent: 'text-[#44315F]/20 dark:text-[#F6C5E8]/35', delay: 1.3 },
  { label: '✦', top: '52%', left: '89%', rotate: 18, accent: 'text-[#6D4DA8]/30 dark:text-[#FFF0A8]/45', delay: 0.4 },
  { label: '01*', top: '83%', left: '62%', rotate: -4, accent: 'text-[#44315F]/20 dark:text-[#DDE0EB]/30', delay: 1.8 },
];

export function CosmicBackdrop({ intense = false }: CosmicBackdropProps) {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxSlow = useTransform(scrollY, [0, 1200], [0, -70]);
  const parallaxFast = useTransform(scrollY, [0, 1200], [0, -130]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Light mode dreamy Cloud White + Pastel Wonderland mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(220,210,255,0.55),transparent_52%),radial-gradient(ellipse_at_top_right,rgba(184,223,255,0.45),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(246,197,232,0.42),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(255,240,168,0.28),transparent_48%)] dark:hidden" />

      {/* Dark mode Deep Violet Y2K Dreamscape */}
      <div
        className={`hidden dark:block absolute inset-0 ${
          intense
            ? 'bg-[radial-gradient(ellipse_at_top_left,#44315F_0%,#2E1E47_54%,#1E1331_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,#44315F_0%,#2D1E45_58%,#221636_100%)]'
        }`}
      />

      {/* Dreamy Cloud-Like Organic Morphing Pastel Blobs with Scroll Parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxSlow }}
        className="absolute inset-0"
      >
        <div
          className={`animate-morph-blob absolute -top-36 -left-24 w-[34rem] h-[34rem] bg-gradient-to-br from-[#DCD2FF]/45 via-[#B8DFFF]/35 to-transparent blur-[110px] ${
            intense ? 'dark:from-[#DCD2FF]/26 dark:via-[#B8DFFF]/22' : 'dark:from-[#DCD2FF]/18 dark:via-[#44315F]/40'
          }`}
        />
        <div
          className={`animate-morph-blob absolute top-1/4 -right-28 w-[32rem] h-[32rem] bg-gradient-to-bl from-[#F6C5E8]/42 via-[#FFF0A8]/25 to-transparent blur-[115px] ${
            intense ? 'dark:from-[#F6C5E8]/24 dark:via-[#FFF0A8]/16' : 'dark:from-[#F6C5E8]/16 dark:via-[#B8DFFF]/14'
          }`}
          style={{ animationDelay: '-5s' }}
        />
        {intense && (
          <div
            className="animate-morph-blob hidden dark:block absolute -bottom-32 left-1/3 w-[30rem] h-[30rem] bg-gradient-to-tr from-[#B8DFFF]/22 via-[#DCD2FF]/18 to-transparent blur-[125px]"
            style={{ animationDelay: '-10s' }}
          />
        )}
      </motion.div>

      {/* Perspective Y2K grid */}
      <div className="bg-tech-grid absolute inset-0 opacity-65 dark:opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_82%)]" />

      {/* Holographic Code Symbols & Sparkles with Faster Parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxFast }}
        className="absolute inset-0"
      >
        {DOODLES.map((d, idx) => (
          <motion.span
            key={idx}
            initial={prefersReduced ? false : { opacity: 0.55 }}
            animate={
              prefersReduced
                ? undefined
                : {
                    y: [0, -10, 0],
                    rotate: [d.rotate, d.rotate + 4, d.rotate],
                  }
            }
            transition={{
              duration: 7 + idx,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: d.delay,
            }}
            style={{ top: d.top, left: d.left }}
            className={`hidden md:block absolute font-mono font-bold text-sm select-none ${d.accent}`}
          >
            {d.label}
          </motion.span>
        ))}

        {/* Twinkling Chrome & Pastel Stars */}
        {FLOATING_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{ top: p.top, left: p.left, animationDelay: p.delay }}
            className={`hidden dark:block animate-welcome-particle absolute rounded-full ${p.size} ${p.color}`}
          />
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Lightweight desktop pointer aura spotlight in Y2K Baby Blue, Lavender & Bubblegum Pink.
 */
export function CursorAura() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const smoothX = useSpring(x, { stiffness: 180, damping: 28 });
  const smoothY = useSpring(y, { stiffness: 180, damping: 28 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX - 180);
      y.set(e.clientY - 180);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [prefersReduced, x, y]);

  if (!enabled || prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: smoothX, y: smoothY }}
      className="pointer-events-none fixed top-0 left-0 w-[360px] h-[360px] rounded-full z-0 hidden dark:block opacity-35 blur-[80px] bg-[radial-gradient(circle,rgba(184,223,255,0.34)_0%,rgba(246,197,232,0.22)_45%,transparent_72%)]"
    />
  );
}

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  strength?: number;
}

export function MagneticButton({
  children,
  onClick,
  className = '',
  type = 'button',
  disabled = false,
  strength = 0.24,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 20 });
  const sy = useSpring(my, { stiffness: 260, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    my.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !prefersReduced && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    }
    onClick?.(e);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={prefersReduced ? undefined : { x: sx, y: sy }}
      whileHover={prefersReduced || disabled ? undefined : { scale: 1.025 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className={`relative overflow-hidden ${className}`}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{ left: r.x, top: r.y }}
          className="animate-ripple pointer-events-none absolute w-10 h-10 rounded-full bg-white/45"
        />
      ))}
      {children}
    </motion.button>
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
  maxTilt = 5,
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
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.22 }}
      className={`creative-card-border ${className}`}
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
      {/* Outer pastel energy ring */}
      <motion.span
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : active
            ? { scale: [1, 1.24, 1], opacity: [0.6, 0.95, 0.6] }
            : { scale: [1, 1.08, 1], opacity: [0.4, 0.7, 0.4] }
        }
        transition={{
          duration: active ? 1.4 : 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#DCD2FF] via-[#F6C5E8] to-[#B8DFFF] blur-md"
      />
      {/* Rotating orbital chrome hairline */}
      <span
        aria-hidden="true"
        className={`absolute -inset-0.5 rounded-full border border-[#DDE0EB]/70 border-t-[#FFF0A8] border-r-[#F6C5E8] ${
          active && !prefersReduced ? 'animate-orb-spin' : ''
        }`}
      />
      {/* Core glossy 3D sphere */}
      <span className="relative w-full h-full rounded-full bg-gradient-to-tr from-[#FCFAFF] via-[#DCD2FF] to-[#B8DFFF] flex items-center justify-center text-[#44315F] shadow-lg shadow-[#44315F]/35 border border-[#FCFAFF]">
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
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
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

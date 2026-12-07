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
  { top: '11%', left: '8%', size: 'w-1.5 h-1.5', color: 'bg-[#D5FF72]/80 shadow-[0_0_8px_#D5FF72]', delay: '0s' },
  { top: '23%', left: '22%', size: 'w-1 h-1', color: 'bg-[#B9A1E8]/80', delay: '0.8s' },
  { top: '15%', left: '54%', size: 'w-2 h-2', color: 'bg-[#D5FF72]/70 shadow-[0_0_10px_#D5FF72]', delay: '1.5s' },
  { top: '63%', left: '12%', size: 'w-1.5 h-1.5', color: 'bg-[#8E7AAE]/80', delay: '0.4s' },
  { top: '76%', left: '41%', size: 'w-1.5 h-1.5', color: 'bg-[#D5FF72]/75 shadow-[0_0_8px_#D5FF72]', delay: '1.2s' },
  { top: '20%', left: '87%', size: 'w-1.5 h-1.5', color: 'bg-[#B9A1E8]/85', delay: '2.0s' },
  { top: '66%', left: '91%', size: 'w-1 h-1', color: 'bg-[#F8F5F0]/75', delay: '0.6s' },
  { top: '86%', left: '75%', size: 'w-2 h-2', color: 'bg-[#D5FF72]/70 shadow-[0_0_10px_#D5FF72]', delay: '1.8s' },
  { top: '44%', left: '94%', size: 'w-1.5 h-1.5', color: 'bg-[#B9A1E8]/70', delay: '1.1s' },
  { top: '39%', left: '4%', size: 'w-1 h-1', color: 'bg-[#D5FF72]/80', delay: '2.3s' },
];

const DOODLES = [
  { label: '{ }', top: '18%', left: '15%', rotate: -12, accent: 'text-[#B9A1E8]/20 dark:text-[#B9A1E8]/25', delay: 0 },
  { label: '</>', top: '28%', left: '84%', rotate: 10, accent: 'text-[#8E7AAE]/25 dark:text-[#D5FF72]/20', delay: 0.7 },
  { label: '=>', top: '74%', left: '19%', rotate: -6, accent: 'text-[#8E7AAE]/25 dark:text-[#D5FF72]/20', delay: 1.3 },
  { label: '✦', top: '52%', left: '89%', rotate: 18, accent: 'text-[#B9A1E8]/30 dark:text-[#B9A1E8]/30', delay: 0.4 },
  { label: 'npm run', top: '83%', left: '62%', rotate: -4, accent: 'text-[#8E7AAE]/20 dark:text-[#8E7AAE]/25', delay: 1.8 },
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
      {/* Light mode warm atmospheric canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(185,161,232,0.22),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(213,255,114,0.14),transparent_50%)] dark:hidden" />

      {/* Dark mode Deep Plum + Midnight Purple gradient wash */}
      <div
        className={`hidden dark:block absolute inset-0 ${
          intense
            ? 'bg-[radial-gradient(ellipse_at_top_left,#30253A_0%,#211A29_55%,#181220_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,#30253A_0%,#211A29_60%,#1B1423_100%)]'
        }`}
      />

      {/* Organic Morphing Blobs with Scroll Parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxSlow }}
        className="absolute inset-0"
      >
        <div
          className={`animate-morph-blob absolute -top-36 -left-24 w-[32rem] h-[32rem] bg-gradient-to-br from-[#B9A1E8]/20 via-[#8E7AAE]/15 to-transparent blur-[120px] ${
            intense ? 'dark:from-[#B9A1E8]/28 dark:via-[#8E7AAE]/20' : 'dark:from-[#B9A1E8]/18 dark:via-[#30253A]/35'
          }`}
        />
        <div
          className={`animate-morph-blob absolute top-1/4 -right-28 w-[30rem] h-[30rem] bg-gradient-to-bl from-[#D5FF72]/14 via-[#B9A1E8]/14 to-transparent blur-[120px] ${
            intense ? 'dark:from-[#D5FF72]/20 dark:via-[#B9A1E8]/16' : 'dark:from-[#D5FF72]/12 dark:via-[#8E7AAE]/14'
          }`}
          style={{ animationDelay: '-5s' }}
        />
        {intense && (
          <div
            className="animate-morph-blob hidden dark:block absolute -bottom-32 left-1/3 w-[28rem] h-[28rem] bg-gradient-to-tr from-[#8E7AAE]/24 via-[#B9A1E8]/16 to-transparent blur-[130px]"
            style={{ animationDelay: '-10s' }}
          />
        )}
      </motion.div>

      {/* Perspective subtle tech grid */}
      <div className="bg-tech-grid absolute inset-0 opacity-60 dark:opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_32%,transparent_82%)]" />

      {/* Developer Doodles & Sparkles with Faster Parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxFast }}
        className="absolute inset-0"
      >
        {DOODLES.map((d, idx) => (
          <motion.span
            key={idx}
            initial={prefersReduced ? false : { opacity: 0.45 }}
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

        {/* Twinkling Stars & Acid Lime Particles */}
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
 * Lightweight desktop pointer aura spotlight in soft Lavender & Acid Lime.
 * Automatically disables on touch devices and prefers-reduced-motion.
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
      className="pointer-events-none fixed top-0 left-0 w-[360px] h-[360px] rounded-full z-0 hidden dark:block opacity-35 blur-[80px] bg-[radial-gradient(circle,rgba(185,161,232,0.32)_0%,rgba(213,255,114,0.16)_45%,transparent_72%)]"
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
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.97 }}
      className={`relative overflow-hidden ${className}`}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{ left: r.x, top: r.y }}
          className="animate-ripple pointer-events-none absolute w-10 h-10 rounded-full bg-white/35"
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
      {/* Outer energy ring */}
      <motion.span
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : active
            ? { scale: [1, 1.24, 1], opacity: [0.55, 0.9, 0.55] }
            : { scale: [1, 1.08, 1], opacity: [0.35, 0.65, 0.35] }
        }
        transition={{
          duration: active ? 1.4 : 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#B9A1E8] via-[#8E7AAE] to-[#D5FF72] blur-md"
      />
      {/* Rotating orbital hairline */}
      <span
        aria-hidden="true"
        className={`absolute -inset-0.5 rounded-full border border-[#B9A1E8]/50 border-t-[#D5FF72]/90 border-r-[#B9A1E8]/70 ${
          active && !prefersReduced ? 'animate-orb-spin' : ''
        }`}
      />
      {/* Core sphere */}
      <span className="relative w-full h-full rounded-full bg-gradient-to-tr from-[#30253A] via-[#8E7AAE] to-[#D5FF72] flex items-center justify-center text-[#211A29] shadow-lg shadow-[#211A29]/60 border border-[#F8F5F0]/30">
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

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface BuddyMascotProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'friendly' | 'thinking' | 'celebrating';
  speechText?: string;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export function BuddyMascot({
  size = 'md',
  mood = 'friendly',
  speechText,
  interactive = true,
  onClick,
  className = '',
}: BuddyMascotProps) {
  const prefersReduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reacting, setReacting] = useState(false);

  // Natural blinking interval
  useEffect(() => {
    if (prefersReduced) return;
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 150);
    }, 3600);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, [prefersReduced]);

  const dims =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
      ? 'w-10 h-10'
      : size === 'lg'
      ? 'w-20 h-20'
      : size === 'xl'
      ? 'w-28 h-28'
      : 'w-12 h-12';

  const handleInteraction = () => {
    if (!interactive) return;
    setReacting(true);
    window.setTimeout(() => setReacting(false), 650);
    onClick?.();
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      onClick={handleInteraction}
    >
      {/* Optional Animated Speech Bubble */}
      <AnimatePresence>
        {speechText && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 px-3 py-1.5 rounded-xl bg-[#30253A] border border-[#B9A1E8]/40 text-[#F8F5F0] text-[11px] font-semibold shadow-lg shadow-[#211A29]/60 pointer-events-none"
          >
            {speechText}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#30253A] border-r border-b border-[#B9A1E8]/40"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={
          prefersReduced
            ? undefined
            : reacting || mood === 'celebrating'
            ? { y: [0, -7, 0], rotate: [0, -7, 7, 0], scale: [1, 1.07, 1] }
            : mood === 'thinking'
            ? { y: [0, -3, 0], rotate: [-2, 2, -2] }
            : hovered
            ? { y: -3, rotate: -4, scale: 1.05 }
            : { y: [0, -3, 0] }
        }
        transition={{
          duration: reacting || mood === 'celebrating' ? 0.65 : mood === 'thinking' ? 1.4 : 3.4,
          repeat: reacting || hovered ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        className={`relative flex items-center justify-center ${dims} ${
          interactive ? 'cursor-pointer' : ''
        }`}
      >
        {/* Soft Plum / Lavender / Acid Lime Aura */}
        <span
          aria-hidden="true"
          className={`absolute -inset-1 rounded-2xl blur-md transition-opacity ${
            mood === 'thinking'
              ? 'bg-gradient-to-tr from-[#D5FF72]/55 via-[#B9A1E8]/55 to-[#8E7AAE]/55 opacity-95'
              : mood === 'celebrating'
              ? 'bg-gradient-to-tr from-[#D5FF72]/70 via-[#B9A1E8]/60 to-[#F8F5F0]/40 opacity-100'
              : 'bg-gradient-to-tr from-[#B9A1E8]/45 via-[#8E7AAE]/35 to-[#D5FF72]/30 opacity-80'
          }`}
        />

        {/* Interactive Layered SVG Character */}
        <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#B9A1E8]/50 bg-[#211A29] shadow-lg shadow-[#211A29]/70 flex items-center justify-center">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            role="img"
            aria-label="Hackathon Buddy AI Mascot"
          >
            <defs>
              <linearGradient id="buddyHeadGrad" x1="8" y1="14" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B2D49" />
                <stop offset="100%" stopColor="#211A29" />
              </linearGradient>
              <linearGradient id="buddyVisorGrad" x1="16" y1="24" x2="48" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1D1625" />
                <stop offset="100%" stopColor="#2B2136" />
              </linearGradient>
            </defs>

            {/* Antenna Stem */}
            <path d="M32 14V7" stroke="#B9A1E8" strokeWidth="2.8" strokeLinecap="round" />
            {/* Antenna Glowing Beacon */}
            <motion.circle
              cx="32"
              cy="6"
              r="3.4"
              fill={mood === 'thinking' || hovered || reacting ? '#D5FF72' : '#B9A1E8'}
              animate={
                prefersReduced
                  ? undefined
                  : mood === 'thinking'
                  ? { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
                  : { opacity: [0.8, 1, 0.8] }
              }
              transition={{ duration: mood === 'thinking' ? 0.9 : 2.2, repeat: Infinity }}
            />

            {/* Side Ear Pods */}
            <rect x="6" y="27" width="6" height="14" rx="3" fill="#B9A1E8" />
            <rect x="52" y="27" width="6" height="14" rx="3" fill="#B9A1E8" />

            {/* Robot Rounded Head */}
            <rect
              x="11"
              y="14"
              width="42"
              height="38"
              rx="14"
              fill="url(#buddyHeadGrad)"
              stroke="#B9A1E8"
              strokeWidth="2.2"
            />

            {/* Visor Screen */}
            <rect
              x="16"
              y="22"
              width="32"
              height="22"
              rx="8"
              fill="url(#buddyVisorGrad)"
              stroke="#8E7AAE"
              strokeWidth="1.4"
            />

            {/* Expressive Eyes */}
            {mood === 'celebrating' ? (
              <>
                <path
                  d="M21 34C22.2 30.8 25.8 30.8 27 34"
                  stroke="#D5FF72"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M37 34C38.2 30.8 41.8 30.8 43 34"
                  stroke="#D5FF72"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </>
            ) : blinking ? (
              <>
                <line x1="21" y1="32" x2="27" y2="32" stroke="#D5FF72" strokeWidth="2.6" strokeLinecap="round" />
                <line x1="37" y1="32" x2="43" y2="32" stroke="#D5FF72" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <motion.circle
                  cx="24"
                  cy="31"
                  r="3"
                  fill="#D5FF72"
                  animate={prefersReduced ? undefined : { cx: [23, 25, 23] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
                <motion.circle
                  cx="40"
                  cy="31"
                  r="3"
                  fill="#D5FF72"
                  animate={prefersReduced ? undefined : { cx: [39, 41, 39] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              </>
            ) : (
              <>
                <circle cx="24" cy="31.5" r="3.2" fill="#D5FF72" />
                <circle cx="40" cy="31.5" r="3.2" fill="#D5FF72" />
                {/* Specular highlights */}
                <circle cx="25" cy="30.3" r="1" fill="#F8F5F0" />
                <circle cx="41" cy="30.3" r="1" fill="#F8F5F0" />
              </>
            )}

            {/* Friendly Smile / Thinking Mouth */}
            {mood === 'thinking' ? (
              <circle cx="32" cy="38.5" r="1.8" fill="#B9A1E8" />
            ) : (
              <path
                d="M27.5 38.2C29.4 40.4 34.6 40.4 36.5 38.2"
                stroke={hovered || reacting || mood === 'celebrating' ? '#D5FF72' : '#B9A1E8'}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            )}

            {/* Cheek Sparkles */}
            <circle cx="19.5" cy="37" r="1.4" fill="#B9A1E8" fillOpacity="0.45" />
            <circle cx="44.5" cy="37" r="1.4" fill="#B9A1E8" fillOpacity="0.45" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

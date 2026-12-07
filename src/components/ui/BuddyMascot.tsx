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
    }, 3400);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, [prefersReduced]);

  const dims =
    size === 'xs'
      ? 'w-8 h-8'
      : size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-20 h-20'
      : size === 'xl'
      ? 'w-28 h-28'
      : 'w-13 h-13';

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
      {/* Glossy Y2K Animated Speech Bubble */}
      <AnimatePresence>
        {speechText && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-[#FCFAFF] via-[#DCD2FF] to-[#B8DFFF] border border-[#FCFAFF] text-[#44315F] text-[11px] font-bold font-rounded shadow-lg shadow-[#44315F]/25 pointer-events-none"
          >
            {speechText}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#DCD2FF] border-r border-b border-[#FCFAFF]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={
          prefersReduced
            ? undefined
            : reacting || mood === 'celebrating'
            ? { y: [0, -8, 0], rotate: [0, -7, 7, 0], scale: [1, 1.08, 1] }
            : mood === 'thinking'
            ? { y: [0, -4, 0], rotate: [-2.5, 2.5, -2.5] }
            : hovered
            ? { y: -4, rotate: -5, scale: 1.07 }
            : { y: [0, -4, 0] }
        }
        transition={{
          duration: reacting || mood === 'celebrating' ? 0.65 : mood === 'thinking' ? 1.4 : 3.2,
          repeat: reacting || hovered ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        className={`relative flex items-center justify-center ${dims} ${
          interactive ? 'cursor-pointer' : ''
        }`}
      >
        {/* Dreamy Pastel Halo Aura */}
        <span
          aria-hidden="true"
          className={`absolute -inset-1.5 rounded-2xl blur-md transition-opacity ${
            mood === 'thinking'
              ? 'bg-gradient-to-tr from-[#B8DFFF]/70 via-[#FFF0A8]/65 to-[#F6C5E8]/65 opacity-95'
              : mood === 'celebrating'
              ? 'bg-gradient-to-tr from-[#FFF0A8]/80 via-[#F6C5E8]/75 to-[#B8DFFF]/75 opacity-100'
              : 'bg-gradient-to-tr from-[#DCD2FF]/65 via-[#F6C5E8]/55 to-[#B8DFFF]/65 opacity-85'
          }`}
        />

        {/* Glossy Lavender & White 3D Robot Character */}
        <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#FCFAFF]/80 bg-gradient-to-br from-[#FCFAFF] via-[#DCD2FF] to-[#B8DFFF] shadow-lg shadow-[#44315F]/35 flex items-center justify-center">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            role="img"
            aria-label="Hackathon Buddy 3D Robot Mascot"
          >
            <defs>
              <linearGradient id="buddyHead3D" x1="10" y1="12" x2="54" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FCFAFF" />
                <stop offset="52%" stopColor="#DCD2FF" />
                <stop offset="100%" stopColor="#B8DFFF" />
              </linearGradient>
              <linearGradient id="buddyChromePod" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FCFAFF" />
                <stop offset="50%" stopColor="#DDE0EB" />
                <stop offset="100%" stopColor="#9E94B8" />
              </linearGradient>
              <linearGradient id="buddyVisorDeep" x1="16" y1="23" x2="48" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#44315F" />
                <stop offset="100%" stopColor="#2A1D40" />
              </linearGradient>
            </defs>

            {/* Chrome Antenna Stem */}
            <path d="M32 15V7" stroke="#DDE0EB" strokeWidth="2.8" strokeLinecap="round" />
            <motion.circle
              cx="32"
              cy="6"
              r="3.6"
              fill={mood === 'thinking' || hovered || reacting ? '#FFF0A8' : '#F6C5E8'}
              stroke="#FCFAFF"
              strokeWidth="1"
              animate={
                prefersReduced
                  ? undefined
                  : mood === 'thinking'
                  ? { scale: [1, 1.35, 1], opacity: [0.75, 1, 0.75] }
                  : { opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: mood === 'thinking' ? 0.9 : 2.2, repeat: Infinity }}
            />

            {/* Glossy Chrome Side Ear Pods */}
            <rect x="6" y="26" width="6.5" height="15" rx="3.2" fill="url(#buddyChromePod)" stroke="#FCFAFF" strokeWidth="1" />
            <rect x="51.5" y="26" width="6.5" height="15" rx="3.2" fill="url(#buddyChromePod)" stroke="#FCFAFF" strokeWidth="1" />

            {/* Glossy Lavender & White 3D Rounded Head */}
            <rect
              x="11"
              y="14"
              width="42"
              height="38"
              rx="15"
              fill="url(#buddyHead3D)"
              stroke="#FCFAFF"
              strokeWidth="2"
            />
            {/* Top 3D Specular Sheen */}
            <ellipse cx="26" cy="18.5" rx="9" ry="2.2" fill="#FCFAFF" fillOpacity="0.82" />

            {/* Deep Violet Glass Visor */}
            <rect
              x="16"
              y="22"
              width="32"
              height="22"
              rx="9"
              fill="url(#buddyVisorDeep)"
              stroke="#DDE0EB"
              strokeWidth="1.5"
            />

            {/* Expressive Glowing Eyes */}
            {mood === 'celebrating' ? (
              <>
                <path
                  d="M21 34C22.2 30.6 25.8 30.6 27 34"
                  stroke="#FFF0A8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M37 34C38.2 30.6 41.8 30.6 43 34"
                  stroke="#FFF0A8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </>
            ) : blinking ? (
              <>
                <line x1="21" y1="32" x2="27" y2="32" stroke="#B8DFFF" strokeWidth="2.6" strokeLinecap="round" />
                <line x1="37" y1="32" x2="43" y2="32" stroke="#B8DFFF" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <motion.circle
                  cx="24"
                  cy="31"
                  r="3.2"
                  fill="#FFF0A8"
                  animate={prefersReduced ? undefined : { cx: [23, 25, 23] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
                <motion.circle
                  cx="40"
                  cy="31"
                  r="3.2"
                  fill="#FFF0A8"
                  animate={prefersReduced ? undefined : { cx: [39, 41, 39] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              </>
            ) : (
              <>
                <circle cx="24" cy="31.5" r="3.4" fill="#B8DFFF" />
                <circle cx="40" cy="31.5" r="3.4" fill="#B8DFFF" />
                {/* Specular highlights */}
                <circle cx="25.2" cy="30.2" r="1.2" fill="#FCFAFF" />
                <circle cx="41.2" cy="30.2" r="1.2" fill="#FCFAFF" />
              </>
            )}

            {/* Friendly Smile / Thinking Mouth */}
            {mood === 'thinking' ? (
              <circle cx="32" cy="38.5" r="1.8" fill="#F6C5E8" />
            ) : (
              <path
                d="M27.5 38.2C29.4 40.4 34.6 40.4 36.5 38.2"
                stroke={hovered || reacting || mood === 'celebrating' ? '#FFF0A8' : '#F6C5E8'}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}

            {/* Bubblegum Pink Cheek Sparkles */}
            <ellipse cx="19.5" cy="37" rx="2" ry="1.3" fill="#F6C5E8" fillOpacity="0.72" />
            <ellipse cx="44.5" cy="37" rx="2" ry="1.3" fill="#F6C5E8" fillOpacity="0.72" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

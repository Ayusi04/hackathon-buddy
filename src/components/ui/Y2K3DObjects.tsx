import { motion, useReducedMotion } from 'motion/react';

interface ObjectProps {
  className?: string;
}

/**
 * Glossy Chrome & Iridescent Y2K Butterfly
 */
export function ChromeButterfly({ className = 'w-11 h-11' }: ObjectProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      animate={
        prefersReduced
          ? undefined
          : { y: [0, -5, 0], rotate: [-4, 4, -4], scale: [1, 1.04, 1] }
      }
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_8px_14px_rgba(68,49,95,0.35)] ${className}`}
    >
      <defs>
        <linearGradient id="y2kButterflyWingL" x1="8" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="35%" stopColor="#DDE0EB" />
          <stop offset="70%" stopColor="#DCD2FF" />
          <stop offset="100%" stopColor="#F6C5E8" />
        </linearGradient>
        <linearGradient id="y2kButterflyWingR" x1="56" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="35%" stopColor="#B8DFFF" />
          <stop offset="70%" stopColor="#DDE0EB" />
          <stop offset="100%" stopColor="#DCD2FF" />
        </linearGradient>
      </defs>
      {/* Left upper & lower wings */}
      <path
        d="M31 28C24 12 8 10 9 23C10 31 20 33 29 33C20 35 13 42 17 49C21 55 29 49 31 39Z"
        fill="url(#y2kButterflyWingL)"
        stroke="#FCFAFF"
        strokeWidth="1.6"
      />
      {/* Right upper & lower wings */}
      <path
        d="M33 28C40 12 56 10 55 23C54 31 44 33 35 33C44 35 51 42 47 49C43 55 35 49 33 39Z"
        fill="url(#y2kButterflyWingR)"
        stroke="#FCFAFF"
        strokeWidth="1.6"
      />
      {/* Chrome body & antennae */}
      <rect x="30" y="21" width="4" height="23" rx="2" fill="#44315F" />
      <path d="M31 21C29 15 26 13 24 13" stroke="#DDE0EB" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M33 21C35 15 38 13 40 13" stroke="#DDE0EB" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="23.5" cy="13" r="1.5" fill="#FFF0A8" />
      <circle cx="40.5" cy="13" r="1.5" fill="#FFF0A8" />
      {/* Specular gleam */}
      <ellipse cx="18" cy="21" rx="3.2" ry="1.6" transform="rotate(-24 18 21)" fill="#FCFAFF" fillOpacity="0.8" />
      <ellipse cx="46" cy="21" rx="3.2" ry="1.6" transform="rotate(24 46 21)" fill="#FCFAFF" fillOpacity="0.8" />
    </motion.svg>
  );
}

/**
 * 3D Bevelled Glossy Y2K Star
 */
export function GlossyStar({
  className = 'w-9 h-9',
  tone = 'lemon',
}: ObjectProps & { tone?: 'lemon' | 'pink' | 'blue' | 'chrome' }) {
  const prefersReduced = useReducedMotion();
  const c1 =
    tone === 'pink'
      ? '#F6C5E8'
      : tone === 'blue'
      ? '#B8DFFF'
      : tone === 'chrome'
      ? '#DDE0EB'
      : '#FFF0A8';
  const c2 =
    tone === 'pink'
      ? '#DCD2FF'
      : tone === 'blue'
      ? '#DCD2FF'
      : tone === 'chrome'
      ? '#B8DFFF'
      : '#F6C5E8';
  const gradId = `glossyStar-${tone}`;

  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { rotate: [-6, 6, -6], scale: [1, 1.07, 1] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_6px_12px_rgba(68,49,95,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="45%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <path
        d="M24 4L29.6 15.8L42.6 17.5L33 26.5L35.5 39.4L24 33.1L12.5 39.4L15 26.5L5.4 17.5L18.4 15.8L24 4Z"
        fill={`url(#${gradId})`}
        stroke="#FCFAFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <ellipse cx="20" cy="17" rx="3.4" ry="1.8" transform="rotate(-25 20 17)" fill="#FCFAFF" fillOpacity="0.85" />
    </motion.svg>
  );
}

/**
 * Floating 3D Pastel Ringed Planet
 */
export function PastelPlanet({ className = 'w-14 h-14' }: ObjectProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { y: [0, -6, 0], rotate: [-3, 3, -3] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_10px_18px_rgba(68,49,95,0.3)] ${className}`}
    >
      <defs>
        <radialGradient id="y2kPlanetSphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="40%" stopColor="#B8DFFF" />
          <stop offset="85%" stopColor="#DCD2FF" />
          <stop offset="100%" stopColor="#44315F" stopOpacity="0.45" />
        </radialGradient>
        <linearGradient id="y2kPlanetRing" x1="6" y1="26" x2="58" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6C5E8" />
          <stop offset="50%" stopColor="#FCFAFF" />
          <stop offset="100%" stopColor="#FFF0A8" />
        </linearGradient>
      </defs>
      {/* Back ring */}
      <path
        d="M11 35C8 30 16 23 32 21C48 19 57 24 54 30"
        stroke="url(#y2kPlanetRing)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Planet Sphere */}
      <circle cx="32" cy="32" r="16" fill="url(#y2kPlanetSphere)" stroke="#FCFAFF" strokeWidth="1.4" />
      <ellipse cx="26" cy="24" rx="4.5" ry="2.2" transform="rotate(-24 26 24)" fill="#FCFAFF" fillOpacity="0.75" />
      {/* Front ring */}
      <path
        d="M11 35C14 41 26 42 38 39C49 36 56 32 54 30"
        stroke="url(#y2kPlanetRing)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

/**
 * Translucent Y2K Glass Sphere / Bubble Orb
 */
export function GlassSphere({
  className = 'w-10 h-10',
  tint = 'pink',
}: ObjectProps & { tint?: 'pink' | 'blue' | 'lavender' }) {
  const prefersReduced = useReducedMotion();
  const stopColor = tint === 'blue' ? '#B8DFFF' : tint === 'lavender' ? '#DCD2FF' : '#F6C5E8';
  const id = `glassOrb-${tint}`;
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_8px_16px_rgba(68,49,95,0.22)] ${className}`}
    >
      <defs>
        <radialGradient id={id} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FCFAFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor={stopColor} stopOpacity="0.78" />
          <stop offset="100%" stopColor="#DCD2FF" stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="18" fill={`url(#${id})`} stroke="#FCFAFF" strokeWidth="1.5" />
      <ellipse cx="17" cy="15" rx="4.5" ry="2.3" transform="rotate(-30 17 15)" fill="#FCFAFF" fillOpacity="0.9" />
      <circle cx="31" cy="31" r="2.2" fill="#FFF0A8" fillOpacity="0.7" />
    </motion.svg>
  );
}

/**
 * Cute Glossy Mini Rocket
 */
export function MiniRocket3D({ className = 'w-11 h-11' }: ObjectProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { y: [0, -6, 0], rotate: [2, -2, 2] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_8px_16px_rgba(68,49,95,0.3)] ${className}`}
    >
      <defs>
        <linearGradient id="y2kRocketBody" x1="18" y1="10" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="55%" stopColor="#DCD2FF" />
          <stop offset="100%" stopColor="#B8DFFF" />
        </linearGradient>
      </defs>
      {/* Exhaust puff */}
      <path d="M24 41C24 46 28 50 28 50C28 50 32 46 32 41Z" fill="#FFF0A8" />
      {/* Fins */}
      <path d="M19 31L12 39L20 38Z" fill="#F6C5E8" stroke="#FCFAFF" strokeWidth="1.2" />
      <path d="M37 31L44 39L36 38Z" fill="#F6C5E8" stroke="#FCFAFF" strokeWidth="1.2" />
      {/* Rocket hull */}
      <path
        d="M28 7C35 14 38 25 36 39H20C18 25 21 14 28 7Z"
        fill="url(#y2kRocketBody)"
        stroke="#FCFAFF"
        strokeWidth="1.6"
      />
      {/* Nose cone */}
      <path d="M28 7C31.5 10.5 33.5 14 34.4 17H21.6C22.5 14 24.5 10.5 28 7Z" fill="#F6C5E8" />
      {/* Porthole */}
      <circle cx="28" cy="26" r="5" fill="#44315F" stroke="#DDE0EB" strokeWidth="1.8" />
      <circle cx="26.5" cy="24.5" r="1.5" fill="#B8DFFF" />
    </motion.svg>
  );
}

/**
 * Dreamy Puffy 3D Cloud
 */
export function PuffyCloud3D({ className = 'w-14 h-9' }: ObjectProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 72 44"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { x: [0, 6, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_8px_14px_rgba(68,49,95,0.18)] ${className}`}
    >
      <defs>
        <linearGradient id="y2kCloudGrad" x1="12" y1="6" x2="60" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="70%" stopColor="#DCD2FF" />
          <stop offset="100%" stopColor="#B8DFFF" />
        </linearGradient>
      </defs>
      <path
        d="M18 36H54C60.6 36 66 30.8 66 24.5C66 18.7 61.5 13.9 55.6 13.1C53.2 7.2 47.4 3 40.6 3C33 3 26.6 8.3 25 15.4C23.5 14.7 21.8 14.3 20 14.3C13.4 14.3 8 19.4 8 25.7C8 31.4 12.5 36 18 36Z"
        fill="url(#y2kCloudGrad)"
        stroke="#FCFAFF"
        strokeWidth="1.6"
      />
    </motion.svg>
  );
}

/**
 * Soft Lemon 3D Idea Lightbulb
 */
export function Lightbulb3D({ className = 'w-10 h-10' }: ObjectProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { y: [0, -5, 0], rotate: [-4, 4, -4] }}
      transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`drop-shadow-[0_8px_14px_rgba(255,240,168,0.45)] ${className}`}
    >
      <defs>
        <radialGradient id="y2kBulbGlow" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FCFAFF" />
          <stop offset="55%" stopColor="#FFF0A8" />
          <stop offset="100%" stopColor="#F6C5E8" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <path d="M24 4V7M10 10L12.5 12.5M38 10L35.5 12.5M6 21H9M39 21H42" stroke="#FFF0A8" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M24 10C17.4 10 12 15.2 12 21.6C12 25.8 14.4 29.4 18 31.4V34.5H30V31.4C33.6 29.4 36 25.8 36 21.6C36 15.2 30.6 10 24 10Z"
        fill="url(#y2kBulbGlow)"
        stroke="#FCFAFF"
        strokeWidth="1.6"
      />
      <rect x="18.5" y="34.5" width="11" height="4" rx="1.8" fill="#DDE0EB" stroke="#44315F" strokeWidth="1" />
      <rect x="20" y="39" width="8" height="3" rx="1.5" fill="#B8DFFF" stroke="#44315F" strokeWidth="1" />
      <ellipse cx="19" cy="18" rx="2.6" ry="1.4" transform="rotate(-30 19 18)" fill="#FCFAFF" fillOpacity="0.9" />
    </motion.svg>
  );
}

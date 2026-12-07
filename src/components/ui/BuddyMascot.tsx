import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Bot } from 'lucide-react';
import buddyAvatar from '../../assets/images/buddy_ai_mascot_1796654450087.jpg';

interface BuddyMascotProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'friendly' | 'thinking' | 'celebrating';
  className?: string;
}

export function BuddyMascot({
  size = 'md',
  mood = 'friendly',
  className = '',
}: BuddyMascotProps) {
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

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

  return (
    <motion.div
      animate={
        prefersReduced
          ? undefined
          : mood === 'celebrating'
          ? { y: [0, -6, 0], rotate: [0, -4, 4, 0] }
          : mood === 'thinking'
          ? { scale: [1, 1.05, 1] }
          : { y: [0, -3, 0] }
      }
      transition={{
        duration: mood === 'celebrating' ? 0.9 : mood === 'thinking' ? 1.2 : 3.6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${dims} ${className}`}
    >
      {/* Soft orbital halo */}
      <span
        aria-hidden="true"
        className={`absolute -inset-1 rounded-2xl blur-md transition-opacity ${
          mood === 'thinking'
            ? 'bg-gradient-to-tr from-cyan-400/60 via-blue-500/50 to-emerald-400/50 opacity-90'
            : mood === 'celebrating'
            ? 'bg-gradient-to-tr from-emerald-400/60 via-cyan-400/50 to-violet-500/50 opacity-90'
            : 'bg-gradient-to-tr from-cyan-400/35 via-blue-500/30 to-violet-500/30 opacity-75'
        }`}
      />
      <div className="relative w-full h-full rounded-2xl overflow-hidden border border-cyan-400/40 bg-[#080d22] shadow-lg shadow-cyan-950/50 flex items-center justify-center">
        {!imgFailed ? (
          <img
            src={buddyAvatar}
            alt="Buddy AI Companion Mascot"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white">
            <Bot className="w-1/2 h-1/2" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

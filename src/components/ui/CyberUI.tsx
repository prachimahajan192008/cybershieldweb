import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  accent?: 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
  onClick?: () => void;
  interactive?: boolean;
}

const ACCENT_RADIAL: Record<NonNullable<SpotlightCardProps['accent']>, string> = {
  blue: 'rgba(18, 176, 232, 0.14)',
  cyan: 'rgba(14, 165, 233, 0.14)',
  emerald: 'rgba(16, 185, 129, 0.14)',
  amber: 'rgba(245, 158, 11, 0.15)',
  rose: 'rgba(225, 29, 72, 0.13)',
  violet: 'rgba(131, 88, 246, 0.14)',
};

const ACCENT_BORDER_HOVER: Record<NonNullable<SpotlightCardProps['accent']>, string> = {
  blue: 'hover:border-[#0356E8]/35',
  cyan: 'hover:border-sky-500/40',
  emerald: 'hover:border-emerald-500/40',
  amber: 'hover:border-amber-500/45',
  rose: 'hover:border-rose-500/40',
  violet: 'hover:border-violet-500/40',
};

/**
 * Warp Studio surface card: crisp white elevated sheet on #F0F0F0 stage
 * with soft cursor-tracked optical glow and spring lift.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  accent = 'blue',
  onClick,
  interactive = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const liftEnabled = Boolean(onClick) || interactive;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      onClick={onClick}
      whileHover={liftEnabled ? { y: -3 } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      className={`relative overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.12)] transition-colors duration-200 ${ACCENT_BORDER_HOVER[accent]} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, ${ACCENT_RADIAL[accent]}, transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

interface ProgressBarProps {
  value: number;
  label?: string;
  valueLabel?: string;
  tone?: 'sky' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
}

const TONE_BAR: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  sky: 'bg-gradient-to-r from-[#0356E8] to-[#30AFFF]',
  cyan: 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8]',
  emerald: 'bg-gradient-to-r from-emerald-600 to-teal-400',
  amber: 'bg-gradient-to-r from-amber-500 to-orange-400',
  rose: 'bg-gradient-to-r from-rose-600 to-pink-500',
  violet: 'bg-gradient-to-r from-[#6F15B9] to-[#A668FF]',
};

export const CyberProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  valueLabel,
  tone = 'sky',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="w-full">
      {(label || valueLabel) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {label && <span className="text-slate-600">{label}</span>}
          {valueLabel && (
            <span className="font-mono tabular-nums text-slate-500">{valueLabel}</span>
          )}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className={`h-full rounded-full ${TONE_BAR[tone]}`}
        />
      </div>
    </div>
  );
};

/**
 * Smoothly animates numeric KPI values (XP, Threat Index, Scores) when they update.
 */
export const AnimatedNumber: React.FC<{
  value: number;
  suffix?: string;
  className?: string;
}> = ({ value, suffix = '', className = '' }) => {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    prevRef.current = value;
    if (start === end) return;

    const duration = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
};

export const StaggerSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export const EducationalDemoNotice: React.FC<{ message?: string }> = ({ message }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25 }}
    className="flex items-start gap-2.5 rounded-xl border border-[#0356E8]/20 bg-[#0356E8]/[0.06] px-4 py-3 text-xs text-slate-700"
  >
    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0356E8]" />
    <span>
      {message ||
        'Safe Educational Simulation: Uses fictional accounts, domains, and payment screens. Never enter real passwords, OTPs, UPI PINs, or bank credentials.'}
    </span>
  </motion.div>
);

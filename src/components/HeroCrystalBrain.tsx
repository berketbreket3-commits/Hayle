import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock } from 'lucide-react';
import { THEMES } from '../data/themes';
import type { AttendanceRecord, SubjectData, ThemeId } from '../types/study';
import { computeSubjectAvg } from '../utils/analytics';

interface HeroCrystalBrainProps {
  overallAvg: number;
  targetPct: number;
  themeId: ThemeId;
  subjects: SubjectData[];
  todayAttendance?: AttendanceRecord;
  nextClassLabel: string;
  onQuickCheckIn: () => void;
  onOpenSubjects: () => void;
}

const RULER_TICKS = [100, 90, 80, 75, 70, 60, 50];

export const HeroCrystalBrain: React.FC<HeroCrystalBrainProps> = ({
  overallAvg,
  targetPct,
  themeId,
  subjects,
  todayAttendance,
  nextClassLabel,
  onQuickCheckIn,
  onOpenSubjects,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const theme = THEMES[themeId] ?? THEMES.ocean;
  const clampedAvg = Math.max(0, Math.min(100, overallAvg));

  // Build crisp mini sparkline path from available subjects
  const vals = subjects
    .slice(0, 8)
    .map((s) => computeSubjectAvg(s, 'full') ?? 75);
  const minV = Math.min(...vals, 60);
  const maxV = Math.max(...vals, 95);
  const span = Math.max(10, maxV - minV);
  const sparkPoints = vals
    .map((v, i) => {
      const x = (i / Math.max(1, vals.length - 1)) * 78;
      const y = 24 - ((v - minV) / span) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="relative flex items-center justify-center w-full h-[256px] select-none overflow-visible my-1">
      {/* Soft radial refractive glow directly behind crystal brain */}
      <div
        className="pointer-events-none absolute w-[220px] h-[220px] rounded-full blur-3xl opacity-55"
        style={{
          background: theme.isDark
            ? `radial-gradient(circle, ${theme.accent}66 0%, rgba(139,92,246,0.28) 52%, transparent 74%)`
            : `radial-gradient(circle, ${theme.accent}38 0%, rgba(56,189,248,0.22) 55%, transparent 76%)`,
        }}
      />

      {/* Left Vertical Tick Ruler (100 to 50) — z-20 so "75" is never clipped or overlapped */}
      <div className="absolute left-0 top-5 bottom-5 z-20 flex flex-col justify-between items-start w-12 pointer-events-none">
        {RULER_TICKS.map((tick) => {
          const isPin = tick === 75;
          return (
            <div key={tick} className="flex items-center gap-1.5 w-full">
              <span
                className={`text-[10px] leading-none tabular-nums font-medium ${
                  isPin
                    ? 'font-bold text-[var(--accent)]'
                    : 'text-slate-500 dark:text-slate-300/80'
                }`}
              >
                {tick}
              </span>
              <span
                className={`block rounded-full ${
                  isPin
                    ? 'h-[2px] w-4 bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]'
                    : 'h-[1px] w-2 bg-slate-400/50 dark:bg-slate-400/45'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Giant Floating 3D Crystal Brain (NO circle box, NO square border) */}
      <motion.div
        animate={{ y: [-5, 5, -5] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex items-center justify-center ml-4"
        style={{ width: 264, height: 264 }}
      >
        {!imgFailed ? (
          <img
            src="/src/assets/images/crystal_brain_hero_1797685243116.jpg"
            alt="3D refractive crystal brain representing academic focus"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-[262px] h-[262px] object-contain crystal-brain-mask pointer-events-none transition-[filter] duration-500 ${
              theme.isDark ? 'mix-blend-screen' : 'mix-blend-multiply'
            }`}
            style={{
              filter: theme.isDark ? theme.brainDarkFilter : theme.brainFilter,
            }}
          />
        ) : (
          <svg
            viewBox="0 0 220 200"
            className="w-[230px] h-[210px] drop-shadow-[0_18px_28px_var(--accent-glow)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="fbBrain" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="45%" stopColor={theme.accentSoft} />
                <stop offset="100%" stopColor={theme.accentStrong} />
              </linearGradient>
            </defs>
            <polygon points="110,18 168,42 192,98 160,152 110,168 62,152 28,98 52,42" fill="url(#fbBrain)" fillOpacity="0.88" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
            <polygon points="110,18 168,42 110,92" fill="#FFFFFF" fillOpacity="0.45" />
            <polygon points="110,18 52,42 110,92" fill="#E0F2FE" fillOpacity="0.35" />
            <polygon points="110,92 192,98 160,152" fill={theme.accentStrong} fillOpacity="0.35" />
            <polygon points="110,92 28,98 62,152" fill={theme.accent} fillOpacity="0.3" />
          </svg>
        )}
      </motion.div>

      {/* Tilted Floating OVERALL AVG Glass Sparkline Card (offset cleanly past left ruler) */}
      <motion.button
        type="button"
        onClick={onOpenSubjects}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.96 }}
        style={{ rotate: '-2.5deg' }}
        className="absolute left-12 top-3 z-30 glass-crystal-sm rounded-[20px] px-3 py-2.5 w-[132px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        aria-label="Open subjects overview"
      >
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-semibold tracking-[0.06em] text-slate-600 dark:text-slate-300">
            OVERALL AVG
          </span>
          <span className="text-[9px] font-medium tabular-nums text-[var(--accent)]">
            {targetPct}%
          </span>
        </div>
        <div className="flex items-baseline justify-between mt-0.5">
          <span className="text-[20px] font-bold leading-tight tabular-nums text-slate-900 dark:text-slate-50 font-display">
            {overallAvg.toFixed(1)}%
          </span>
          <svg width="52" height="22" viewBox="0 0 80 28" className="overflow-visible shrink-0" aria-hidden="true">
            <polyline
              points={sparkPoints}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {/* Exact dynamic percentage bar (0% when empty, never stuck at 100%) */}
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-900/10 dark:bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${clampedAvg}%`,
              background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent})`,
            }}
          />
        </div>
      </motion.button>

      {/* Compact Dark Smoked-Glass Pill: Today's Check-In / Next Class */}
      <motion.button
        type="button"
        onClick={onQuickCheckIn}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.96 }}
        className="absolute right-0 bottom-3 z-30 glass-smoked !rounded-full px-3.5 py-2 flex items-center gap-2 text-white cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        aria-label="Quick attendance check-in"
      >
        {todayAttendance?.status === 'present' ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-[11px] font-semibold whitespace-nowrap tabular-nums">
              Today · Present
            </span>
          </>
        ) : todayAttendance?.status === 'absent' ? (
          <>
            <span className="text-rose-400 text-[11px] font-bold leading-none">✕</span>
            <span className="text-[11px] font-semibold whitespace-nowrap">
              Today · Absent
            </span>
          </>
        ) : (
          <>
            <Clock className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="text-[11px] font-semibold whitespace-nowrap max-w-[138px] truncate">
              {nextClassLabel}
            </span>
          </>
        )}
      </motion.button>
    </div>
  );
};

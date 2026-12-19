import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Flame, Target, TrendingUp } from 'lucide-react';
import type { AttendanceRecord, SemesterFilter, SubjectData } from '../types/study';
import { computeSemesterAvg, computeSubjectAvg } from '../utils/analytics';
import { addDaysISO, formatEthiopianShort, toISODate } from '../utils/ethiopianDate';

interface EqualizerProps {
  subjects: SubjectData[];
  semester: SemesterFilter;
  overallAvg: number;
  onOpenSubjects: () => void;
}

/* Chart 1: Vertical Equalizer Pill Chart (All 13 Subjects) */
export const EqualizerPillChart: React.FC<EqualizerProps> = ({
  subjects,
  semester,
  overallAvg,
  onOpenSubjects,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const items = useMemo(
    () =>
      subjects.map((s) => ({
        id: s.id,
        name: s.name,
        short: s.shortCode,
        val: computeSubjectAvg(s, semester),
      })),
    [subjects, semester]
  );

  const activeItem = selectedIdx !== null ? items[selectedIdx] : null;
  const above75 = items.filter((i) => (i.val ?? 0) >= 75).length;

  return (
    <div className="glass-crystal p-4 press-shimmer relative">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
            All 13 Subjects
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <h3 className="text-[24px] font-bold tracking-tight tabular-nums text-slate-900 dark:text-slate-50 font-display leading-none">
              {activeItem?.val !== null && activeItem?.val !== undefined
                ? `${activeItem.val.toFixed(1)}%`
                : `${overallAvg.toFixed(1)}%`}
            </h3>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-300 truncate max-w-[155px]">
              {activeItem ? activeItem.name : `${above75}/13 above 75%`}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSubjects}
          className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-90"
          aria-label="Explore all 13 subjects"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Equalizer Capsules */}
      <div className="relative h-[108px] pt-2 pb-5 px-1">
        {/* Dashed 75% Benchmark Line */}
        <div
          className="absolute left-0 right-0 border-t border-dashed border-[var(--accent)]/45 pointer-events-none flex justify-end"
          style={{ bottom: `calc(20px + ${0.75 * 78}px)` }}
        >
          <span className="text-[9px] font-semibold tabular-nums text-[var(--accent)] -mt-3.5 bg-[var(--canvas)]/80 px-1 rounded">
            75%
          </span>
        </div>

        <div className="relative z-10 flex items-end justify-between h-full gap-1">
          {items.map((item, idx) => {
            const pct = item.val ?? 0;
            const barH = item.val === null ? 10 : Math.max(12, Math.round((pct / 100) * 78));
            const isSelected = selectedIdx === idx;
            const isStrong = pct >= 75;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIdx(isSelected ? null : idx)}
                className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer focus-visible:outline-none"
                aria-label={`${item.name}: ${item.val !== null ? `${item.val}%` : 'no marks'}`}
              >
                <div className="w-full flex items-end justify-center h-[80px]">
                  <motion.div
                    initial={{ height: 8 }}
                    animate={{ height: barH }}
                    transition={{ duration: 0.45, delay: idx * 0.02, ease: [0.16, 1, 0.3, 1] }}
                    className={`w-2.5 rounded-full transition-all ${
                      isSelected
                        ? 'scale-x-125 shadow-[0_0_14px_var(--accent-glow)]'
                        : isStrong
                        ? 'opacity-95 group-hover:opacity-100'
                        : 'bg-slate-300/75 dark:bg-slate-600/70'
                    }`}
                    style={
                      isSelected || isStrong
                        ? {
                            background: isSelected
                              ? 'var(--accent)'
                              : 'linear-gradient(180deg, var(--accent-soft) 0%, var(--accent) 100%)',
                          }
                        : undefined
                    }
                  />
                </div>
                <span
                  className={`text-[9px] mt-1.5 font-semibold tracking-tight tabular-nums ${
                    isSelected
                      ? 'text-[var(--accent)]'
                      : 'text-slate-500 dark:text-slate-300/80'
                  }`}
                >
                  {item.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface DriftChartProps {
  subjects: SubjectData[];
  onOpenSubjects: () => void;
}

/* Chart 2: Compact Semester Drift (S1 -> S2) Vibrant Bento Card */
export const SemesterDriftChart: React.FC<DriftChartProps> = ({ subjects, onOpenSubjects }) => {
  const [focused, setFocused] = useState<number | null>(null);

  const data = useMemo(
    () =>
      subjects.map((s) => {
        const s1 = computeSemesterAvg(s.sem1);
        const s2 = computeSemesterAvg(s.sem2);
        return {
          id: s.id,
          name: s.name,
          short: s.shortCode,
          s1,
          s2,
          delta: s1 !== null && s2 !== null ? Math.round((s2 - s1) * 10) / 10 : null,
        };
      }),
    [subjects]
  );

  const avgDelta = useMemo(() => {
    const deltas = data.map((d) => d.delta).filter((v): v is number => v !== null);
    if (deltas.length === 0) return 0;
    return Math.round((deltas.reduce((a, b) => a + b, 0) / deltas.length) * 10) / 10;
  }, [data]);

  const active = focused !== null ? data[focused] : null;
  const minBound = 55;
  const maxBound = 100;
  const toY = (val: number) => {
    const clamped = Math.max(minBound, Math.min(maxBound, val));
    return ((clamped - minBound) / (maxBound - minBound)) * 100;
  };

  return (
    <div className="glass-vibrant p-4 text-white relative">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="flex items-center gap-1.5 text-white/85">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Semester Drift (S1 → S2)</span>
          </div>
          <p className="text-[18px] font-bold tabular-nums mt-0.5 font-display leading-tight">
            {active
              ? `${active.name}: ${active.s1?.toFixed(0) ?? '—'} → ${active.s2?.toFixed(0) ?? '—'}%`
              : `${avgDelta >= 0 ? '+' : ''}${avgDelta.toFixed(1)}% avg drift`}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSubjects}
          className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0 cursor-pointer shadow-sm active:scale-90 transition-transform"
          aria-label="Inspect semester drift details"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Compact h-36 floating vertical range capsule plot */}
      <div className="relative h-32 pt-2 pb-5">
        {/* Horizontal subtle guide lines */}
        {[100, 80, 60].map((tick) => (
          <div
            key={tick}
            className="absolute left-0 right-0 border-t border-white/15 pointer-events-none"
            style={{ bottom: `calc(20px + ${toY(tick) * 0.88}%)` }}
          />
        ))}
        <div className="relative z-10 flex items-end justify-between h-full gap-1">
          {data.map((d, idx) => {
            const hasBoth = d.s1 !== null && d.s2 !== null;
            const low = hasBoth ? Math.min(d.s1!, d.s2!) : d.s1 ?? d.s2 ?? 70;
            const high = hasBoth ? Math.max(d.s1!, d.s2!) : low + 1;
            const lowPct = toY(low);
            const heightPct = Math.max(8, toY(high) - lowPct);
            const improved = (d.delta ?? 0) >= 0;
            const isSel = focused === idx;

            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setFocused(isSel ? null : idx)}
                className="flex-1 flex flex-col items-center justify-end h-full cursor-pointer focus-visible:outline-none"
                aria-label={`${d.name} drift`}
              >
                <div className="relative w-full h-[88px]">
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 w-2.5 rounded-full transition-all ${
                      isSel ? 'scale-x-125 bg-white/55' : 'bg-white/24'
                    }`}
                    style={{
                      bottom: `${lowPct * 0.88}%`,
                      height: `${heightPct * 0.88}%`,
                    }}
                  >
                    {/* S1 Marker */}
                    {d.s1 !== null && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white/65 border border-white/90"
                        style={{
                          bottom: d.s2 !== null && d.s2 >= d.s1 ? '0px' : 'auto',
                          top: d.s2 !== null && d.s2 < d.s1 ? '0px' : 'auto',
                        }}
                      />
                    )}
                    {/* S2 Glowing Marker */}
                    {d.s2 !== null && (
                      <span
                        className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.9)] ${
                          improved ? 'bg-white' : 'bg-amber-200'
                        }`}
                        style={{
                          top: d.s1 !== null && d.s2 >= d.s1 ? '-2px' : 'auto',
                          bottom: d.s1 !== null && d.s2 < d.s1 ? '-2px' : 'auto',
                        }}
                      />
                    )}
                  </div>
                </div>
                <span className="text-[9px] font-semibold text-white/90 mt-1 tabular-nums">
                  {d.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center justify-between text-[10px] text-white/80 mt-0.5">
        <span>Hollow dot: Sem 1 · Bright orb: Sem 2</span>
        <span className="tabular-nums">Ma–HP</span>
      </div>
    </div>
  );
};

interface TargetOrbProps {
  overallAvg: number;
  targetPct: number;
  onEditTarget: () => void;
}

/* Chart 3: Glowing Orb Target Progress Card */
export const TargetOrbCard: React.FC<TargetOrbProps> = ({
  overallAvg,
  targetPct,
  onEditTarget,
}) => {
  const pct = Math.max(0, Math.min(100, overallAvg));
  const gap = Math.round((targetPct - overallAvg) * 10) / 10;

  return (
    <div className="glass-crystal p-4 press-shimmer">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300">
            <Target className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="text-[11px] font-medium">Target Goal Trajectory</span>
          </div>
          <p className="text-[17px] font-bold text-slate-900 dark:text-slate-50 mt-0.5 tabular-nums font-display">
            {gap <= 0 ? (
              <span>Target {targetPct}% achieved!</span>
            ) : (
              <span>
                {gap.toFixed(1)}% to reach {targetPct}%
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onEditTarget}
          className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
          aria-label="Open grade predictor"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Gradient Track with Glowing White-Halo Orb */}
      <div className="relative h-4 w-full rounded-full bg-slate-900/8 dark:bg-white/12 mt-4 mb-2">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, var(--accent-soft) 0%, var(--accent) 100%)',
          }}
        />
        {/* Target vertical notch */}
        <div
          className="absolute top-[-4px] bottom-[-4px] w-[2px] rounded-full bg-slate-700/60 dark:bg-white/70"
          style={{ left: `${Math.min(99, Math.max(2, targetPct))}%` }}
        />
        {/* Glowing Orb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-[3px] border-[var(--accent)] shadow-[0_0_0_5px_var(--accent-glow),0_4px_12px_rgba(15,23,42,0.28)] transition-[left] duration-500"
          style={{ left: `${Math.min(96, Math.max(4, pct))}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-300 tabular-nums mt-2">
        <span>0%</span>
        <span>Current {overallAvg.toFixed(1)}%</span>
        <span>Goal {targetPct}%</span>
        <span>100%</span>
      </div>
    </div>
  );
};

interface HeatmapProps {
  attendance: Record<string, AttendanceRecord>;
  streak: number;
  onOpenAttendance: () => void;
}

/* Chart 4: 30-Day Consistency & Attendance Heatmap */
export const ConsistencyHeatmap: React.FC<HeatmapProps> = ({
  attendance,
  streak,
  onOpenAttendance,
}) => {
  const todayISO = toISODate(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const days = useMemo(() => {
    const arr: Array<{ iso: string; status: AttendanceRecord['status'] | 'none' }> = [];
    for (let i = 29; i >= 0; i--) {
      const iso = addDaysISO(todayISO, -i);
      arr.push({ iso, status: attendance[iso]?.status ?? 'none' });
    }
    return arr;
  }, [attendance, todayISO]);

  const activeInfo = selectedDay
    ? `${selectedDay} (${formatEthiopianShort(selectedDay)}) · ${
        attendance[selectedDay]?.status ?? 'no entry'
      }`
    : `${streak}-day streak · last 30 days`;

  return (
    <div className="glass-crystal p-4 press-shimmer">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[11px] font-medium">30-Day Consistency Heatmap</span>
          </div>
          <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-50 mt-0.5 tabular-nums capitalize truncate max-w-[245px]">
            {activeInfo}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAttendance}
          className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
          aria-label="Open attendance calendar"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-10 gap-1.5">
        {days.map((d) => {
          const isSel = selectedDay === d.iso;
          let tileClass = 'bg-slate-900/8 dark:bg-white/10';
          if (d.status === 'present') tileClass = 'bg-[var(--accent)] shadow-[0_2px_8px_var(--accent-glow)]';
          else if (d.status === 'absent') tileClass = 'bg-rose-500';
          else if (d.status === 'holiday') tileClass = 'bg-amber-400';

          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setSelectedDay(isSel ? null : d.iso)}
              className={`h-6 rounded-[7px] transition-transform active:scale-90 cursor-pointer ${tileClass} ${
                isSel ? 'ring-2 ring-slate-900 dark:ring-white' : ''
              }`}
              aria-label={`${d.iso}: ${d.status}`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-300 mt-3">
        <span>30d ago</span>
        <div className="flex items-center gap-3">
          <span>Present</span>
          <span>Absent</span>
          <span>Holiday</span>
        </div>
        <span>Today</span>
      </div>
    </div>
  );
};

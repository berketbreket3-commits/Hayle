import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Atom,
  Calculator,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  FileText,
  Globe2,
  GraduationCap,
  Layers,
  School,
  Timer,
  TrendingUp,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type { AppState, NavTab, SemesterFilter, SubjectId } from '../types/study';
import {
  computeAttendanceStats,
  computeOverallAvg,
  computeStreamAvg,
  computeStreamSubtitle,
  computeSubjectAvg,
  evaluateTrophies,
  getPeriodTimes,
} from '../utils/analytics';
import { daysUntil, getWeekdayKey, toISODate } from '../utils/ethiopianDate';
import {
  ConsistencyHeatmap,
  EqualizerPillChart,
  SemesterDriftChart,
  TargetOrbCard,
} from './Charts';
import { HeroCrystalBrain } from './HeroCrystalBrain';
import { SubjectIcon3D } from './SubjectIcons3D';

interface OverviewTabProps {
  state: AppState;
  semester: SemesterFilter;
  onChangeSemester: (sem: SemesterFilter) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenSubject: (id: SubjectId) => void;
  onOpenPlannerSubTab: (sub: 'tasks' | 'attendance' | 'timetable' | 'sprint') => void;
  onOpenModal: (
    modal:
      | 'quickadd'
      | 'calculator'
      | 'predictor'
      | 'report'
      | 'trophies'
      | 'milestones'
  ) => void;
  onQuickCheckInPresent: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  state,
  semester,
  onChangeSemester,
  onNavigate,
  onOpenSubject,
  onOpenPlannerSubTab,
  onOpenModal,
  onQuickCheckInPresent,
}) => {
  const overallAvg = computeOverallAvg(state.subjects, semester);
  const naturalAvg = computeStreamAvg(state.subjects, 'natural', semester);
  const socialAvg = computeStreamAvg(state.subjects, 'social', semester);
  const streamSub = computeStreamSubtitle(naturalAvg, socialAvg);
  const att = computeAttendanceStats(state);
  const todayISO = toISODate(new Date());
  const todayAtt = state.attendance[todayISO];
  const openTasksCount = state.tasks.filter((t) => !t.completed).length;
  const trophies = evaluateTrophies(state);
  const unlockedCount = trophies.filter((t) => t.unlocked).length;

  // Smart Priority Advisor: <75% subjects & upcoming exams within 7 days
  const lowSubjects = state.subjects
    .map((s) => ({ subject: s, avg: computeSubjectAvg(s, semester) }))
    .filter((x) => x.avg !== null && x.avg < 75)
    .sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0));

  const upcomingExams = state.tasks
    .filter((t) => !t.completed && t.type === 'exam' && daysUntil(t.dueDate) >= 0 && daysUntil(t.dueDate) <= 7)
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));

  // Today's Timetable
  const weekdayKey = getWeekdayKey(new Date()) ?? 'Mon';
  const isActuallyWeekend = getWeekdayKey(new Date()) === null;
  const periodTimes = getPeriodTimes(state.profile.shift);
  const todayPeriods = state.timetable[weekdayKey];

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  let nextClassLabel = 'Next · ' + weekdayKey;
  for (let i = 0; i < todayPeriods.length; i++) {
    const slot = todayPeriods[i];
    const tm = periodTimes[i];
    if (!slot.subjectId || !tm) continue;
    if (nowMinutes < toMinutes(tm.end)) {
      const sub = state.subjects.find((s) => s.id === slot.subjectId);
      nextClassLabel = `${sub?.shortCode ?? 'Class'} · ${tm.start}`;
      break;
    }
  }
  if (isActuallyWeekend) {
    const first = todayPeriods[0];
    const sub = state.subjects.find((s) => s.id === first?.subjectId);
    nextClassLabel = sub ? `Mon · ${sub.shortCode} ${periodTimes[0].start}` : 'Weekend · Rest';
  }

  const semTabs: Array<{ id: SemesterFilter; label: string }> = [
    { id: 'sem1', label: 'Semester 1' },
    { id: 'sem2', label: 'Semester 2' },
    { id: 'full', label: 'Full Year' },
  ];

  const quickTiles = [
    {
      label: 'Focus 25/5',
      sub: `${state.focusLogs.length} sessions`,
      icon: Timer,
      color: '#1D61FF',
      action: () => onNavigate('focus'),
    },
    {
      label: 'Scientific Calc',
      sub: 'Trig, Log & Powers',
      icon: Calculator,
      color: '#7C3AED',
      action: () => onOpenModal('calculator'),
    },
    {
      label: 'Timetable Today',
      sub: `${weekdayKey} · 8 periods`,
      icon: CalendarClock,
      color: '#0284C7',
      action: () => onOpenPlannerSubTab('timetable'),
    },
    {
      label: 'Grade Predictor',
      sub: 'What-If Simulator',
      icon: TrendingUp,
      color: '#059669',
      action: () => onOpenModal('predictor'),
    },
    {
      label: 'Report Card',
      sub: 'Print & Export CSV',
      icon: FileText,
      color: '#D97706',
      action: () => onOpenModal('report'),
    },
    {
      label: 'Trophy Room',
      sub: `${unlockedCount}/${trophies.length} unlocked`,
      icon: Trophy,
      color: '#E11D48',
      action: () => onOpenModal('trophies'),
    },
    {
      label: 'School Dates',
      sub: `Entry & Transfer`,
      icon: School,
      color: '#0891B2',
      action: () => onOpenModal('milestones'),
    },
    {
      label: 'Open Tasks',
      sub: `${openTasksCount} pending`,
      icon: CheckSquare,
      color: '#4F46E5',
      action: () => onOpenPlannerSubTab('tasks'),
    },
  ];

  return (
    <div className="space-y-4 pb-32">
      {/* Hero Headline fitting cleanly on ONE crisp single line */}
      <div className="flex items-baseline gap-2 flex-nowrap overflow-hidden pt-1">
        <h2 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-slate-50 font-display whitespace-nowrap shrink-0">
          Overview
        </h2>
        <span className="text-[18px] font-light text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
          Academic Health
        </span>
      </div>

      {/* Semester Segmented Switcher */}
      <div className="glass-crystal-sm p-1 rounded-full grid grid-cols-3 gap-1">
        {semTabs.map((t) => {
          const active = semester === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeSemester(t.id)}
              className={`relative min-h-[38px] rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="semSwitchPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full shadow-[0_4px_14px_var(--accent-glow)]"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent) 0%, var(--accent-soft) 100%)',
                  }}
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Giant Floating 3D Crystal Brain Hero Centerpiece */}
      <HeroCrystalBrain
        overallAvg={overallAvg}
        targetPct={state.profile.targetPct}
        themeId={state.profile.themeId}
        subjects={state.subjects}
        todayAttendance={todayAtt}
        nextClassLabel={nextClassLabel}
        onQuickCheckIn={() => {
          if (!todayAtt) onQuickCheckInPresent();
          else onOpenPlannerSubTab('attendance');
        }}
        onOpenSubjects={() => onNavigate('subjects')}
      />

      {/* Signature Vibrant Bento Card: Snapshot (tight compact 2x2 grid) */}
      <div className="glass-vibrant p-4 text-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[11px] font-medium text-white/80">Snapshot</p>
            <h3 className="text-[16px] font-bold font-display leading-tight">
              Grade 10 Pulse
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('report')}
            className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0 cursor-pointer shadow-sm active:scale-90 transition-transform"
            aria-label="Open report card"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Overall Avg', value: `${overallAvg.toFixed(1)}%`, icon: GraduationCap },
            { label: 'Natural Sci', value: `${naturalAvg.toFixed(1)}%`, icon: Atom },
            { label: 'Social Sci', value: `${socialAvg.toFixed(1)}%`, icon: Globe2 },
            { label: 'Attendance', value: `${att.pct}%`, icon: UserCheck },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className="rounded-[18px] bg-white/18 backdrop-blur-md border border-white/25 px-3 py-2.5 flex items-center gap-2.5"
              >
                <div className="w-9 h-9 rounded-full bg-white text-[var(--accent)] flex items-center justify-center shrink-0 shadow-sm">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-white/80 truncate">
                    {tile.label}
                  </p>
                  <p className="text-[17px] font-bold tabular-nums leading-tight font-display">
                    {tile.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Texture 1: Frosted Crystal — Stream Readiness Analyzer */}
      <div className="glass-crystal p-4 press-shimmer">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
              Stream Readiness Analyzer
            </p>
            <h3 className="text-[15px] font-bold text-slate-900 dark:text-slate-50 mt-0.5 leading-snug">
              {streamSub}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('predictor')}
            className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
            aria-label="Open predictor"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {[
            { label: 'Natural Science (Math, Phy, Chm, Bio, IT)', value: naturalAvg, accent: 'var(--accent)' },
            { label: 'Social Science (Geo, His, Cit, Eco, Eng)', value: socialAvg, accent: '#64748B' },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
                  {row.label}
                </span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-slate-50 shrink-0">
                  {row.value.toFixed(1)}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-900/8 dark:bg-white/12 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, row.value))}%`,
                    background:
                      row.accent === 'var(--accent)'
                        ? 'linear-gradient(90deg, var(--accent-soft), var(--accent))'
                        : 'linear-gradient(90deg, #94A3B8, #475569)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Texture 3A: Dark Smoked-Glass — Smart Priority Advisor */}
      <div className="glass-smoked p-4 text-white">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-[11px] font-semibold">Smart Priority Advisor</span>
            </div>
            <h3 className="text-[16px] font-bold font-display mt-0.5">
              {lowSubjects.length > 0 || upcomingExams.length > 0
                ? 'Focus areas this week'
                : 'You are on top of everything'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenPlannerSubTab('sprint')}
            className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
            aria-label="Open exam sprint planner"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {lowSubjects.slice(0, 2).map(({ subject, avg }) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => onOpenSubject(subject.id)}
              className="w-full rounded-2xl bg-white/10 hover:bg-white/15 border border-white/12 px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <SubjectIcon3D subjectId={subject.id} size={32} />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold truncate">{subject.name}</p>
                  <p className="text-[10px] text-white/70">Below 75% benchmark</p>
                </div>
              </div>
              <span className="text-[14px] font-bold tabular-nums text-amber-300 shrink-0">
                {avg?.toFixed(1)}%
              </span>
            </button>
          ))}
          {upcomingExams.slice(0, 2).map((exam) => {
            const left = daysUntil(exam.dueDate);
            const sub = state.subjects.find((s) => s.id === exam.subjectId);
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => onOpenPlannerSubTab('tasks')}
                className="w-full rounded-2xl bg-white/10 hover:bg-white/15 border border-white/12 px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/25 border border-sky-300/30 flex items-center justify-center shrink-0">
                    <CalendarDays className="w-4 h-4 text-sky-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold truncate">{exam.title}</p>
                    <p className="text-[10px] text-white/70">{sub?.name ?? 'Exam'}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-sky-300 shrink-0 whitespace-nowrap">
                  {left === 0 ? 'Today' : `In ${left}d`}
                </span>
              </button>
            );
          })}
          {lowSubjects.length === 0 && upcomingExams.length === 0 && (
            <p className="text-[12px] text-white/75 py-1">
              All graded subjects are ≥ 75% and no exams fall within the next 7 days.
            </p>
          )}
        </div>
      </div>

      {/* Texture 3B: Diagonal-Hatched Frosted Card — Today's Timetable */}
      <div className="glass-hatched p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {isActuallyWeekend ? `Monday Preview` : `Today’s Timetable · ${weekdayKey}`} ·{' '}
              <span className="capitalize">{state.profile.shift} Shift</span>
            </p>
            <h3 className="text-[16px] font-bold text-slate-900 dark:text-slate-50 font-display">
              {todayPeriods.filter((p) => p.subjectId).length} Periods Scheduled
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenPlannerSubTab('timetable')}
            className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
            aria-label="Open full timetable"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {todayPeriods.map((p, idx) => {
            const sub = state.subjects.find((s) => s.id === p.subjectId);
            const tm = periodTimes[idx];
            if (!sub || !tm) return null;
            const isNow =
              !isActuallyWeekend &&
              nowMinutes >= toMinutes(tm.start) &&
              nowMinutes <= toMinutes(tm.end);
            return (
              <button
                key={p.period}
                type="button"
                onClick={() => onOpenSubject(sub.id)}
                className={`min-w-[104px] rounded-2xl p-2.5 text-left border transition-transform active:scale-95 shrink-0 cursor-pointer ${
                  isNow
                    ? 'bg-[var(--accent)] text-white border-white/30 shadow-[0_6px_16px_var(--accent-glow)]'
                    : 'bg-white/65 dark:bg-white/10 text-slate-900 dark:text-slate-100 border-white/80 dark:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <SubjectIcon3D subjectId={sub.id} size={26} />
                  <span
                    className={`text-[9px] font-bold tabular-nums ${
                      isNow ? 'text-white/90' : 'text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    P{p.period}
                  </span>
                </div>
                <p className="text-[11px] font-bold truncate">{sub.name}</p>
                <p
                  className={`text-[9px] tabular-nums mt-0.5 ${
                    isNow ? 'text-white/85' : 'text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {tm.start} · {p.room ?? 'Room'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Signature Custom Charts */}
      <EqualizerPillChart
        subjects={state.subjects}
        semester={semester}
        overallAvg={overallAvg}
        onOpenSubjects={() => onNavigate('subjects')}
      />

      <SemesterDriftChart
        subjects={state.subjects}
        onOpenSubjects={() => onNavigate('subjects')}
      />

      <TargetOrbCard
        overallAvg={overallAvg}
        targetPct={state.profile.targetPct}
        onEditTarget={() => onOpenModal('predictor')}
      />

      <ConsistencyHeatmap
        attendance={state.attendance}
        streak={att.streak}
        onOpenAttendance={() => onOpenPlannerSubTab('attendance')}
      />

      {/* Quick Tiles Grid */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h3 className="text-[14px] font-bold text-slate-900 dark:text-slate-50 font-display flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[var(--accent)]" />
            Quick Workspace
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Tap any tool
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {quickTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.label}
                type="button"
                onClick={tile.action}
                className="glass-crystal-sm rounded-[22px] p-3.5 text-left flex items-center gap-3 press-shimmer cursor-pointer min-h-[64px]"
              >
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${tile.color}CC 0%, ${tile.color} 100%)`,
                  }}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50 truncate">
                    {tile.label}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-300 truncate mt-0.5 tabular-nums">
                    {tile.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import type {
  AppState,
  MarkSlot,
  SemesterFilter,
  ShiftMode,
  SprintDayPlan,
  SubjectData,
  SubjectId,
} from '../types/study';
import { addDaysISO, daysUntil, toISODate } from './ethiopianDate';

export function computeSemesterAvg(slots: MarkSlot[]): number | null {
  let earnedSum = 0;
  let maxSum = 0;
  for (const s of slots) {
    if (s.earned !== null && s.maxWeight > 0) {
      earnedSum += s.earned;
      maxSum += s.maxWeight;
    }
  }
  if (maxSum === 0) return null;
  return Math.round((earnedSum / maxSum) * 1000) / 10;
}

export function computeSubjectAvg(
  subject: SubjectData,
  semester: SemesterFilter
): number | null {
  const s1 = computeSemesterAvg(subject.sem1);
  const s2 = computeSemesterAvg(subject.sem2);
  if (semester === 'sem1') return s1;
  if (semester === 'sem2') return s2;
  if (s1 !== null && s2 !== null) return Math.round(((s1 + s2) / 2) * 10) / 10;
  return s1 ?? s2;
}

export function computeOverallAvg(
  subjects: SubjectData[],
  semester: SemesterFilter
): number {
  const vals = subjects
    .map((sub) => computeSubjectAvg(sub, semester))
    .filter((v): v is number => v !== null);
  if (vals.length === 0) return 0;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

export function computeStreamAvg(
  subjects: SubjectData[],
  stream: 'natural' | 'social',
  semester: SemesterFilter
): number {
  const natIds: SubjectId[] = ['mathematics', 'physics', 'chemistry', 'biology', 'it'];
  const socIds: SubjectId[] = ['geography', 'history', 'citizenship', 'economics', 'english'];
  const targetIds = stream === 'natural' ? natIds : socIds;
  const vals = subjects
    .filter((s) => targetIds.includes(s.id))
    .map((s) => computeSubjectAvg(s, semester))
    .filter((v): v is number => v !== null);
  if (vals.length === 0) return 0;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

export function computeStreamSubtitle(naturalAvg: number, socialAvg: number): string {
  if (naturalAvg === 0 && socialAvg === 0) {
    return 'Add marks to analyze your stream strength';
  }
  const diff = Math.round((naturalAvg - socialAvg) * 10) / 10;
  if (Math.abs(diff) < 2) {
    return 'Balanced performance across both streams';
  }
  if (diff > 0) {
    return `Natural Science leads by +${diff.toFixed(1)}% right now`;
  }
  return `Social Science leads by +${Math.abs(diff).toFixed(1)}% right now`;
}

export function computeAttendanceStats(state: AppState): {
  present: number;
  absent: number;
  holiday: number;
  totalSchoolDays: number;
  pct: number;
  streak: number;
} {
  const records = Object.values(state.attendance);
  let present = 0;
  let absent = 0;
  let holiday = 0;
  for (const r of records) {
    if (r.status === 'present') present++;
    else if (r.status === 'absent') absent++;
    else holiday++;
  }
  const totalSchoolDays = present + absent;
  const pct = totalSchoolDays === 0 ? 100 : Math.round((present / totalSchoolDays) * 100);

  // Streak: consecutive present days going backward from today (skipping weekends/holidays)
  let streak = 0;
  const todayISO = toISODate(new Date());
  for (let i = 0; i < 60; i++) {
    const iso = addDaysISO(todayISO, -i);
    const rec = state.attendance[iso];
    if (!rec) {
      if (i === 0) continue; // today not ticked yet
      break;
    }
    if (rec.status === 'holiday') continue;
    if (rec.status === 'present') streak++;
    else break;
  }

  return { present, absent, holiday, totalSchoolDays, pct, streak };
}

export function getPeriodTimes(shift: ShiftMode): Array<{ period: number; start: string; end: string }> {
  if (shift === 'afternoon') {
    return [
      { period: 1, start: '12:30', end: '13:10' },
      { period: 2, start: '13:15', end: '13:55' },
      { period: 3, start: '14:00', end: '14:40' },
      { period: 4, start: '14:55', end: '15:35' },
      { period: 5, start: '15:40', end: '16:20' },
      { period: 6, start: '16:25', end: '17:05' },
      { period: 7, start: '17:10', end: '17:45' },
      { period: 8, start: '17:50', end: '18:20' },
    ];
  }
  if (shift === 'fullday') {
    return [
      { period: 1, start: '08:15', end: '09:00' },
      { period: 2, start: '09:05', end: '09:50' },
      { period: 3, start: '10:10', end: '10:55' },
      { period: 4, start: '11:00', end: '11:45' },
      { period: 5, start: '13:15', end: '14:00' },
      { period: 6, start: '14:05', end: '14:50' },
      { period: 7, start: '15:05', end: '15:50' },
      { period: 8, start: '15:55', end: '16:35' },
    ];
  }
  // Morning shift (default Ethiopian Grade 10 standard)
  return [
    { period: 1, start: '08:00', end: '08:40' },
    { period: 2, start: '08:45', end: '09:25' },
    { period: 3, start: '09:30', end: '10:10' },
    { period: 4, start: '10:30', end: '11:10' },
    { period: 5, start: '11:15', end: '11:55' },
    { period: 6, start: '12:00', end: '12:40' },
    { period: 7, start: '12:45', end: '13:20' },
    { period: 8, start: '13:25', end: '14:00' },
  ];
}

export interface TrophyDefinition {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  unlocked: boolean;
  progress: number; // 0..100
  metricLabel: string;
}

export function evaluateTrophies(state: AppState): TrophyDefinition[] {
  const att = computeAttendanceStats(state);
  const fullScores = state.subjects
    .map((s) => computeSubjectAvg(s, 'full'))
    .filter((v): v is number => v !== null);
  const count90 = fullScores.filter((v) => v >= 90).length;
  const totalFocusMins = state.focusLogs.reduce((sum, l) => sum + l.minutes, 0);
  const totalFocusHours = Math.round((totalFocusMins / 60) * 10) / 10;
  const openTasks = state.tasks.filter((t) => !t.completed);
  const overdueTasks = openTasks.filter((t) => daysUntil(t.dueDate) < 0);
  const sciAvg = computeStreamAvg(state.subjects, 'natural', 'full');

  return [
    {
      id: 'perfect-week',
      title: 'Perfect Week',
      subtitle: '5+ consecutive present school days',
      accent: '#10B981',
      unlocked: att.streak >= 5,
      progress: Math.min(100, Math.round((att.streak / 5) * 100)),
      metricLabel: `${att.streak} / 5 days`,
    },
    {
      id: 'ninety-club',
      title: '90%+ Club',
      subtitle: 'Reach 90% or higher in any subject',
      accent: '#1D61FF',
      unlocked: count90 >= 1,
      progress: count90 >= 1 ? 100 : Math.min(99, Math.round((Math.max(0, ...fullScores) / 90) * 100)),
      metricLabel: `${count90} subject${count90 === 1 ? '' : 's'} ≥ 90%`,
    },
    {
      id: 'deep-focus-10h',
      title: '10h Deep Focus',
      subtitle: 'Log 10 hours of distraction-free study',
      accent: '#8B5CF6',
      unlocked: totalFocusHours >= 10,
      progress: Math.min(100, Math.round((totalFocusHours / 10) * 100)),
      metricLabel: `${totalFocusHours} / 10 hrs`,
    },
    {
      id: 'zero-missed',
      title: 'Zero Missed Tasks',
      subtitle: 'Keep overdue tasks strictly at zero',
      accent: '#F59E0B',
      unlocked: overdueTasks.length === 0 && state.tasks.some((t) => t.completed),
      progress: overdueTasks.length === 0 ? 100 : 40,
      metricLabel: overdueTasks.length === 0 ? 'All clear' : `${overdueTasks.length} overdue`,
    },
    {
      id: 'science-star',
      title: 'Science Star',
      subtitle: 'Natural Science average at 85%+',
      accent: '#06B6D4',
      unlocked: sciAvg >= 85,
      progress: Math.min(100, Math.round((sciAvg / 85) * 100)),
      metricLabel: `${sciAvg.toFixed(1)}% / 85%`,
    },
  ];
}

export function generateExamSprint(
  subjects: SubjectData[],
  examStartDate: string,
  dailyHours: number
): SprintDayPlan[] {
  const todayISO = toISODate(new Date());
  const days = Math.max(3, Math.min(14, daysUntil(examStartDate)));
  const dailyMinutes = Math.max(60, Math.round(dailyHours * 60));

  // Prioritize lowest-scoring subjects first
  const sorted = [...subjects].sort((a, b) => {
    const avgA = computeSubjectAvg(a, 'full') ?? 75;
    const avgB = computeSubjectAvg(b, 'full') ?? 75;
    return avgA - avgB;
  });

  const plan: SprintDayPlan[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDaysISO(todayISO, i);
    const sessionsCount = dailyMinutes >= 180 ? 3 : 2;
    const perSession = Math.round(dailyMinutes / sessionsCount / 5) * 5;
    const tasks: SprintDayPlan['tasks'] = [];
    for (let s = 0; s < sessionsCount; s++) {
      // Weighted cycle giving more slots to weakest 5 subjects
      const pickIdx = (i * sessionsCount + s) % (sorted.length + 5);
      const sub = pickIdx < sorted.length ? sorted[pickIdx] : sorted[pickIdx - sorted.length];
      const avg = computeSubjectAvg(sub, 'full') ?? 75;
      tasks.push({
        subjectId: sub.id,
        minutes: perSession,
        focusTopic:
          avg < 75
            ? 'Core concepts & past mistakes'
            : avg < 85
            ? 'Problem solving & flashcards'
            : 'Timed mock review',
      });
    }
    plan.push({ date, tasks });
  }
  return plan;
}

export function getNeededScoreForTarget(
  slots: MarkSlot[],
  remainingMaxWeight: number,
  targetPct: number
): number | null {
  let earned = 0;
  let usedWeight = 0;
  for (const s of slots) {
    if (s.earned !== null && s.maxWeight > 0) {
      earned += s.earned;
      usedWeight += s.maxWeight;
    }
  }
  const totalWeight = usedWeight + remainingMaxWeight;
  if (remainingMaxWeight <= 0 || totalWeight <= 0) return null;
  const needed = (targetPct / 100) * totalWeight - earned;
  return Math.round(needed * 10) / 10;
}

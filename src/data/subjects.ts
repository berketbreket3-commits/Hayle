import type {
  AppState,
  AttendanceRecord,
  MarkSlot,
  SubjectData,
  SubjectId,
  TimetableMap,
} from '../types/study';
import { addDaysISO, isWeekend, toISODate } from '../utils/ethiopianDate';

export const SUBJECT_META: Array<{
  id: SubjectId;
  name: string;
  shortCode: string;
  amharicName: string;
  stream: SubjectData['stream'];
  accent: string;
}> = [
  { id: 'mathematics', name: 'Mathematics', shortCode: 'Ma', amharicName: 'ሂሳብ', stream: 'natural', accent: '#1D61FF' },
  { id: 'english', name: 'English', shortCode: 'En', amharicName: 'እንግሊዝኛ', stream: 'language', accent: '#4F46E5' },
  { id: 'amharic', name: 'Amharic', shortCode: 'Am', amharicName: 'አማርኛ', stream: 'language', accent: '#D97706' },
  { id: 'afaan-oromo', name: 'Afaan Oromo', shortCode: 'AO', amharicName: 'አፋን ኦሮሞ', stream: 'language', accent: '#059669' },
  { id: 'physics', name: 'Physics', shortCode: 'Ph', amharicName: 'ፊዚክስ', stream: 'natural', accent: '#0284C7' },
  { id: 'chemistry', name: 'Chemistry', shortCode: 'Ch', amharicName: 'ኬሚስትሪ', stream: 'natural', accent: '#7C3AED' },
  { id: 'biology', name: 'Biology', shortCode: 'Bi', amharicName: 'ባዮሎጂ', stream: 'natural', accent: '#10B981' },
  { id: 'geography', name: 'Geography', shortCode: 'Ge', amharicName: 'ጂኦግራፊ', stream: 'social', accent: '#0D9488' },
  { id: 'history', name: 'History', shortCode: 'Hi', amharicName: 'ታሪክ', stream: 'social', accent: '#B45309' },
  { id: 'citizenship', name: 'Citizenship', shortCode: 'Ci', amharicName: 'ስነ-ዜጋ', stream: 'social', accent: '#2563EB' },
  { id: 'economics', name: 'Economics', shortCode: 'Ec', amharicName: 'ኢኮኖሚክስ', stream: 'social', accent: '#E11D48' },
  { id: 'it', name: 'IT', shortCode: 'IT', amharicName: 'ኢንፎርሜሽን ቴክኖሎጂ', stream: 'natural', accent: '#0891B2' },
  { id: 'hpe', name: 'HPE', shortCode: 'HP', amharicName: 'ስፖርት እና ጤና', stream: 'core', accent: '#EA580C' },
];

const DEFAULT_SLOT_TEMPLATES = [
  { label: 'Quiz 1', maxWeight: 10 },
  { label: 'Assignment', maxWeight: 10 },
  { label: 'Mid Exam', maxWeight: 20 },
  { label: 'Lab / Oral', maxWeight: 10 },
  { label: 'Quiz 2', maxWeight: 10 },
  { label: 'Project', maxWeight: 10 },
  { label: 'Worksheet', maxWeight: 10 },
  { label: 'Final Exam', maxWeight: 20 },
];

export function buildEmptySlots(prefix: string): MarkSlot[] {
  return DEFAULT_SLOT_TEMPLATES.map((tpl, idx) => ({
    id: `${prefix}-${idx + 1}`,
    label: tpl.label,
    earned: null,
    maxWeight: tpl.maxWeight,
  }));
}

function buildSeededSlots(prefix: string, pctTargets: Array<number | null>, baseDate: string): MarkSlot[] {
  return DEFAULT_SLOT_TEMPLATES.map((tpl, idx) => {
    const pct = pctTargets[idx];
    return {
      id: `${prefix}-${idx + 1}`,
      label: tpl.label,
      earned: pct === null ? null : Math.round((pct / 100) * tpl.maxWeight * 2) / 2,
      maxWeight: tpl.maxWeight,
      date: pct === null ? undefined : addDaysISO(baseDate, idx * 9),
    };
  });
}

export const DEFAULT_TIMETABLE: TimetableMap = {
  Mon: [
    { period: 1, subjectId: 'mathematics', room: 'R-204' },
    { period: 2, subjectId: 'physics', room: 'Lab-1' },
    { period: 3, subjectId: 'english', room: 'R-204' },
    { period: 4, subjectId: 'chemistry', room: 'Lab-2' },
    { period: 5, subjectId: 'amharic', room: 'R-204' },
    { period: 6, subjectId: 'geography', room: 'R-204' },
    { period: 7, subjectId: 'it', room: 'ICT-A' },
    { period: 8, subjectId: 'hpe', room: 'Field' },
  ],
  Tue: [
    { period: 1, subjectId: 'biology', room: 'Lab-3' },
    { period: 2, subjectId: 'mathematics', room: 'R-204' },
    { period: 3, subjectId: 'history', room: 'R-204' },
    { period: 4, subjectId: 'afaan-oromo', room: 'R-204' },
    { period: 5, subjectId: 'economics', room: 'R-204' },
    { period: 6, subjectId: 'physics', room: 'R-204' },
    { period: 7, subjectId: 'english', room: 'R-204' },
    { period: 8, subjectId: 'citizenship', room: 'R-204' },
  ],
  Wed: [
    { period: 1, subjectId: 'chemistry', room: 'Lab-2' },
    { period: 2, subjectId: 'english', room: 'R-204' },
    { period: 3, subjectId: 'mathematics', room: 'R-204' },
    { period: 4, subjectId: 'geography', room: 'R-204' },
    { period: 5, subjectId: 'it', room: 'ICT-A' },
    { period: 6, subjectId: 'biology', room: 'R-204' },
    { period: 7, subjectId: 'amharic', room: 'R-204' },
    { period: 8, subjectId: 'economics', room: 'R-204' },
  ],
  Thu: [
    { period: 1, subjectId: 'physics', room: 'Lab-1' },
    { period: 2, subjectId: 'mathematics', room: 'R-204' },
    { period: 3, subjectId: 'citizenship', room: 'R-204' },
    { period: 4, subjectId: 'history', room: 'R-204' },
    { period: 5, subjectId: 'english', room: 'R-204' },
    { period: 6, subjectId: 'afaan-oromo', room: 'R-204' },
    { period: 7, subjectId: 'chemistry', room: 'R-204' },
    { period: 8, subjectId: 'hpe', room: 'Field' },
  ],
  Fri: [
    { period: 1, subjectId: 'mathematics', room: 'R-204' },
    { period: 2, subjectId: 'economics', room: 'R-204' },
    { period: 3, subjectId: 'biology', room: 'Lab-3' },
    { period: 4, subjectId: 'amharic', room: 'R-204' },
    { period: 5, subjectId: 'geography', room: 'R-204' },
    { period: 6, subjectId: 'physics', room: 'R-204' },
    { period: 7, subjectId: 'history', room: 'R-204' },
    { period: 8, subjectId: 'it', room: 'ICT-A' },
  ],
};

export function createDemoState(): AppState {
  const todayISO = toISODate(new Date());

  const scoresMap: Record<SubjectId, { s1: Array<number | null>; s2: Array<number | null> }> = {
    mathematics: { s1: [90, 95, 86, 90, 88, 92, 90, 88], s2: [94, 96, 90, 92, null, null, null, null] },
    english: { s1: [84, 88, 82, 86, 85, 84, 88, 84], s2: [88, 90, 85, null, null, null, null, null] },
    amharic: { s1: [86, 90, 80, 85, 82, 88, 86, 84], s2: [85, 88, 84, null, null, null, null, null] },
    'afaan-oromo': { s1: [76, 80, 74, 78, 75, 76, 78, 74], s2: [80, 82, 76, null, null, null, null, null] },
    physics: { s1: [74, 78, 68, 72, 70, 76, 72, 70], s2: [76, 80, 73, null, null, null, null, null] },
    chemistry: { s1: [88, 92, 84, 90, 86, 88, 90, 86], s2: [92, 95, 89, null, null, null, null, null] },
    biology: { s1: [86, 88, 82, 84, 88, 86, 84, 82], s2: [90, 92, 88, null, null, null, null, null] },
    geography: { s1: [78, 82, 75, 80, 78, 80, 82, 78], s2: [82, 85, 80, null, null, null, null, null] },
    history: { s1: [72, 76, 68, 74, 70, 72, 74, 70], s2: [70, 74, 68, null, null, null, null, null] },
    citizenship: { s1: [90, 92, 88, 90, 92, 88, 90, 88], s2: [94, 95, 91, null, null, null, null, null] },
    economics: { s1: [80, 84, 76, 82, 80, 78, 82, 78], s2: [85, 86, 82, null, null, null, null, null] },
    it: { s1: [94, 96, 92, 95, 92, 96, 94, 92], s2: [96, 98, 94, null, null, null, null, null] },
    hpe: { s1: [90, 92, 88, 92, 90, 90, 92, 90], s2: [92, 94, 90, null, null, null, null, null] },
  };

  const subjects: SubjectData[] = SUBJECT_META.map((meta) => ({
    ...meta,
    sem1: buildSeededSlots(`${meta.id}-s1`, scoresMap[meta.id].s1, '2026-09-21'),
    sem2: buildSeededSlots(`${meta.id}-s2`, scoresMap[meta.id].s2, '2026-11-30'),
    flashcards: [],
    notes: [],
    mistakes: [],
  }));

  // Seed rich sample flashcards, notes (EN + Amharic), and mistakes
  const byId = (id: SubjectId) => subjects.find((s) => s.id === id)!;

  byId('mathematics').flashcards = [
    {
      id: 'fc-math-1',
      question: 'State the Quadratic Formula for ax² + bx + c = 0.',
      answer: 'x = (-b ± √(b² - 4ac)) / (2a). The discriminant Δ = b² - 4ac tells how many real roots exist.',
      confidence: 'mastered',
    },
    {
      id: 'fc-math-2',
      question: 'What is the gradient (slope) between (x₁, y₁) and (x₂, y₂)?',
      answer: 'm = (y₂ - y₁) / (x₂ - x₁), provided x₁ ≠ x₂.',
      confidence: 'learning',
    },
  ];
  byId('mathematics').notes = [
    {
      id: 'nt-math-1',
      title: 'Laws of Exponents & Logarithms',
      content: 'a^m · a^n = a^(m+n) | log_b(xy) = log_b(x) + log_b(y) | Change of base: log_b(x) = ln(x)/ln(b)',
      lang: 'en',
      updatedAt: addDaysISO(todayISO, -2),
    },
  ];
  byId('mathematics').mistakes = [
    {
      id: 'mk-math-1',
      topic: 'Quadratic Inequalities',
      marksLost: 2,
      reason: 'Forgot to flip inequality sign when dividing by -3.',
      fix: 'Highlight negative divisors in red before rearranging.',
      date: addDaysISO(todayISO, -6),
    },
  ];

  byId('physics').flashcards = [
    {
      id: 'fc-phy-1',
      question: 'Write Newton’s Second Law and its SI units.',
      answer: 'F = m · a. Force in Newtons (N) = mass (kg) × acceleration (m/s²).',
      confidence: 'learning',
    },
    {
      id: 'fc-phy-2',
      question: 'What is Ohm’s Law for a resistor in a DC circuit?',
      answer: 'V = I · R (Voltage in Volts = Current in Amps × Resistance in Ohms).',
      confidence: 'new',
    },
  ];
  byId('physics').notes = [
    {
      id: 'nt-phy-1',
      title: 'የእንቅስቃሴ ቀመሮች (Kinematics)',
      content: 'v = u + at | s = ut + ½at² | v² = u² + 2as — ሁልጊዜ አቅጣጫን (+ / -) አስተካክለህ ምረጥ።',
      lang: 'am',
      updatedAt: addDaysISO(todayISO, -1),
    },
  ];
  byId('physics').mistakes = [
    {
      id: 'mk-phy-1',
      topic: 'Projectile Motion',
      marksLost: 3.5,
      reason: 'Used total velocity instead of vertical component vy = v·sin(θ).',
      fix: 'Always split vector into vx and vy table first.',
      date: addDaysISO(todayISO, -4),
    },
  ];

  byId('chemistry').flashcards = [
    {
      id: 'fc-chem-1',
      question: 'What is Avogadro’s number?',
      answer: '6.022 × 10²³ particles per mole.',
      confidence: 'mastered',
    },
  ];
  byId('chemistry').notes = [
    {
      id: 'nt-chem-1',
      title: 'Ideal Gas & Molar Mass',
      content: 'PV = nRT | n = m / M | At STP, 1 mole of ideal gas occupies 22.4 L.',
      lang: 'en',
      updatedAt: addDaysISO(todayISO, -5),
    },
  ];

  byId('amharic').notes = [
    {
      id: 'nt-am-1',
      title: 'የድርሰት አወቃቀር',
      content: 'መግቢያ (ሀሳቡን ማስተዋወቅ) → ዋና አካል (ማስረጃና ምሳሌ) → ማጠቃለያ (ፍሬ ሀሳብ)።',
      lang: 'am',
      updatedAt: addDaysISO(todayISO, -3),
    },
  ];

  byId('history').mistakes = [
    {
      id: 'mk-his-1',
      topic: '19th Century Timeline',
      marksLost: 2.5,
      reason: 'Mixed up two treaty dates during short answer.',
      fix: 'Drill timeline flashcards before Friday quiz.',
      date: addDaysISO(todayISO, -5),
    },
  ];

  byId('biology').flashcards = [
    {
      id: 'fc-bio-1',
      question: 'Name the two main stages of Photosynthesis.',
      answer: '1. Light-dependent reactions (thylakoids) 2. Calvin Cycle (stroma).',
      confidence: 'mastered',
    },
  ];

  // Seed 35 days of realistic attendance ticks
  const attendance: Record<string, AttendanceRecord> = {};
  for (let i = 34; i >= 1; i--) {
    const iso = addDaysISO(todayISO, -i);
    if (isWeekend(iso)) continue;
    if (i === 12) {
      attendance[iso] = {
        date: iso,
        status: 'absent',
        reason: 'Morning clinic checkup',
        catchUpCreated: true,
      };
    } else if (i === 23) {
      attendance[iso] = {
        date: iso,
        status: 'holiday',
        reason: 'School Founders Day',
      };
    } else {
      attendance[iso] = { date: iso, status: 'present' };
    }
  }

  return {
    version: 1,
    profile: {
      name: 'Hailemeskel',
      grade: 'Grade 10',
      targetPct: 90,
      shift: 'morning',
      pinEnabled: false,
      pinCode: '1234',
      uiSounds: true,
      themeId: 'ocean',
      after3pmReminder: true,
    },
    milestones: {
      schoolName: 'Menelik II Secondary School',
      schoolEntryDate: addDaysISO(todayISO, 28),
      schoolChangeDate: addDaysISO(todayISO, 145),
      nationalExamDate: addDaysISO(todayISO, 180),
      checklist: [
        { id: 'cl-1', label: 'Collect signed Grade 9 transcript', done: true },
        { id: 'cl-2', label: 'Prepare uniform & scientific calculator', done: true },
        { id: 'cl-3', label: 'Confirm Natural Science lab locker', done: false },
        { id: 'cl-4', label: 'Print backup StudyOS JSON archive', done: false },
      ],
    },
    subjects,
    attendance,
    tasks: [
      {
        id: 't-1',
        title: 'Physics Unit 3 Kinematics Quiz',
        subjectId: 'physics',
        type: 'exam',
        priority: 'high',
        dueDate: addDaysISO(todayISO, 3),
        completed: false,
        notes: 'Focus on vertical projectile components & graphs.',
      },
      {
        id: 't-2',
        title: 'History Chapter 4 Essay Draft',
        subjectId: 'history',
        type: 'homework',
        priority: 'high',
        dueDate: addDaysISO(todayISO, 2),
        completed: false,
      },
      {
        id: 't-3',
        title: 'Math Problem Set: Quadratics (#1–20)',
        subjectId: 'mathematics',
        type: 'homework',
        priority: 'medium',
        dueDate: addDaysISO(todayISO, 5),
        completed: false,
      },
      {
        id: 't-4',
        title: 'Chemistry Balancing Equations Lab',
        subjectId: 'chemistry',
        type: 'homework',
        priority: 'low',
        dueDate: addDaysISO(todayISO, 6),
        completed: true,
      },
      {
        id: 't-5',
        title: 'Afaan Oromo Oral Presentation',
        subjectId: 'afaan-oromo',
        type: 'exam',
        priority: 'medium',
        dueDate: addDaysISO(todayISO, 4),
        completed: false,
      },
    ],
    timetable: DEFAULT_TIMETABLE,
    focusLogs: [
      { id: 'fl-1', subjectId: 'physics', minutes: 50, completedAt: new Date(Date.now() - 86400000 * 1).toISOString(), mode: '50/10' },
      { id: 'fl-2', subjectId: 'mathematics', minutes: 50, completedAt: new Date(Date.now() - 86400000 * 2).toISOString(), mode: '50/10' },
      { id: 'fl-3', subjectId: 'chemistry', minutes: 25, completedAt: new Date(Date.now() - 86400000 * 2).toISOString(), mode: '25/5' },
      { id: 'fl-4', subjectId: 'history', minutes: 25, completedAt: new Date(Date.now() - 86400000 * 3).toISOString(), mode: '25/5' },
      { id: 'fl-5', subjectId: 'mathematics', minutes: 50, completedAt: new Date(Date.now() - 86400000 * 4).toISOString(), mode: '50/10' },
      { id: 'fl-6', subjectId: 'english', minutes: 25, completedAt: new Date(Date.now() - 86400000 * 5).toISOString(), mode: '25/5' },
    ],
    archives: [
      {
        id: 'arc-g9',
        schoolName: 'Saint Joseph Grade 9',
        academicYear: '2018 E.C. / 2025–26',
        archivedAt: '2026-07-10',
        overallAvg: 82.4,
        attendancePct: 95,
        subjectsSummary: SUBJECT_META.slice(0, 6).map((m, i) => ({
          id: m.id,
          name: m.name,
          shortCode: m.shortCode,
          sem1Avg: 80 + i,
          sem2Avg: 82 + (i % 4),
          fullAvg: 81 + (i % 5),
        })),
      },
    ],
    sprintPlan: [],
    sprintConfig: {
      examStartDate: addDaysISO(todayISO, 10),
      dailyHours: 3,
    },
    unlockedBadgeDates: {
      'perfect-week': todayISO,
      'ninety-club': addDaysISO(todayISO, -6),
      'zero-missed': addDaysISO(todayISO, -2),
    },
  };
}

export function createBlankState(): AppState {
  const todayISO = toISODate(new Date());
  return {
    version: 1,
    profile: {
      name: 'Hailemeskel',
      grade: 'Grade 10',
      targetPct: 90,
      shift: 'morning',
      pinEnabled: false,
      pinCode: '1234',
      uiSounds: true,
      themeId: 'ocean',
      after3pmReminder: true,
    },
    milestones: {
      schoolName: 'My School',
      schoolEntryDate: addDaysISO(todayISO, 30),
      schoolChangeDate: addDaysISO(todayISO, 150),
      nationalExamDate: addDaysISO(todayISO, 180),
      checklist: [],
    },
    subjects: SUBJECT_META.map((meta) => ({
      ...meta,
      sem1: buildEmptySlots(`${meta.id}-s1`),
      sem2: buildEmptySlots(`${meta.id}-s2`),
      flashcards: [],
      notes: [],
      mistakes: [],
    })),
    attendance: {},
    tasks: [],
    timetable: DEFAULT_TIMETABLE,
    focusLogs: [],
    archives: [],
    sprintPlan: [],
    sprintConfig: {
      examStartDate: addDaysISO(todayISO, 10),
      dailyHours: 2.5,
    },
    unlockedBadgeDates: {},
  };
}

export type ThemeId =
  | 'ocean'
  | 'violet'
  | 'emerald'
  | 'crimson'
  | 'amber'
  | 'obsidian';

export type NavTab = 'overview' | 'subjects' | 'focus' | 'planner';

export type SemesterFilter = 'sem1' | 'sem2' | 'full';

export type ShiftMode = 'morning' | 'afternoon' | 'fullday';

export type SubjectStream = 'natural' | 'social' | 'language' | 'core';

export type SubjectId =
  | 'mathematics'
  | 'english'
  | 'amharic'
  | 'afaan-oromo'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'geography'
  | 'history'
  | 'citizenship'
  | 'economics'
  | 'it'
  | 'hpe';

export interface MarkSlot {
  id: string;
  label: string;
  earned: number | null;
  maxWeight: number;
  date?: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  confidence: 'new' | 'learning' | 'mastered';
}

export interface NoteEntry {
  id: string;
  title: string;
  content: string;
  lang: 'en' | 'am';
  updatedAt: string;
}

export interface MistakeEntry {
  id: string;
  topic: string;
  marksLost: number;
  reason: string;
  fix: string;
  date: string;
}

export interface SubjectData {
  id: SubjectId;
  name: string;
  shortCode: string;
  amharicName: string;
  stream: SubjectStream;
  accent: string;
  sem1: MarkSlot[];
  sem2: MarkSlot[];
  flashcards: Flashcard[];
  notes: NoteEntry[];
  mistakes: MistakeEntry[];
}

export type AttendanceStatus = 'present' | 'absent' | 'holiday';

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  reason?: string;
  catchUpCreated?: boolean;
}

export type TaskType = 'homework' | 'exam' | 'catchup' | 'revision';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface StudyTask {
  id: string;
  title: string;
  subjectId: SubjectId;
  type: TaskType;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  notes?: string;
}

export type WeekdayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface TimetablePeriod {
  period: number; // 1..8
  subjectId: SubjectId | null;
  room?: string;
}

export type TimetableMap = Record<WeekdayKey, TimetablePeriod[]>;

export interface FocusSessionLog {
  id: string;
  subjectId: SubjectId;
  minutes: number;
  completedAt: string; // ISO
  mode: '25/5' | '50/10' | 'custom';
}

export interface TransitionChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface SchoolMilestones {
  schoolName: string;
  schoolEntryDate: string; // የምገባበት ቀን
  schoolChangeDate: string; // ትምህርት ቤት የምቀየርበት ቀን
  nationalExamDate: string;
  checklist: TransitionChecklistItem[];
}

export interface SchoolArchive {
  id: string;
  schoolName: string;
  academicYear: string;
  archivedAt: string;
  overallAvg: number;
  attendancePct: number;
  subjectsSummary: Array<{
    id: SubjectId;
    name: string;
    shortCode: string;
    sem1Avg: number | null;
    sem2Avg: number | null;
    fullAvg: number | null;
  }>;
}

export interface UserProfile {
  name: string;
  grade: string;
  targetPct: number;
  shift: ShiftMode;
  pinEnabled: boolean;
  pinCode: string;
  uiSounds: boolean;
  themeId: ThemeId;
  after3pmReminder: boolean;
}

export interface SprintDayPlan {
  date: string;
  tasks: Array<{
    subjectId: SubjectId;
    minutes: number;
    focusTopic: string;
  }>;
}

export interface AppState {
  version: number;
  profile: UserProfile;
  milestones: SchoolMilestones;
  subjects: SubjectData[];
  attendance: Record<string, AttendanceRecord>;
  tasks: StudyTask[];
  timetable: TimetableMap;
  focusLogs: FocusSessionLog[];
  archives: SchoolArchive[];
  sprintPlan: SprintDayPlan[];
  sprintConfig: {
    examStartDate: string;
    dailyHours: number;
  };
  unlockedBadgeDates: Record<string, string>;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  accentRgb: string;
  accentGlow: string;
  canvas: string;
  aurora1: string;
  aurora2: string;
  aurora3: string;
  swatchGradient: string;
  brainFilter: string;
  brainDarkFilter: string;
}

export interface ActiveFocusTimer {
  isRunning: boolean;
  isBreak: boolean;
  secondsLeft: number;
  totalSeconds: number;
  subjectId: SubjectId;
  mode: '25/5' | '50/10' | 'custom';
}

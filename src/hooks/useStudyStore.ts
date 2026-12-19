import { useCallback, useEffect, useState } from 'react';
import { createBlankState, createDemoState } from '../data/subjects';
import { applyThemeToDocument } from '../data/themes';
import type {
  AppState,
  AttendanceStatus,
  Flashcard,
  FocusSessionLog,
  MistakeEntry,
  NoteEntry,
  SchoolArchive,
  StudyTask,
  SubjectId,
  ThemeId,
  TimetablePeriod,
  WeekdayKey,
} from '../types/study';
import { computeAttendanceStats, computeOverallAvg, computeSubjectAvg, evaluateTrophies } from '../utils/analytics';
import { audioEngine } from '../utils/audio';
import { toISODate } from '../utils/ethiopianDate';

const STORAGE_KEY = 'hailemeskel_study_os_v1';

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return createDemoState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createDemoState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.subjects || parsed.subjects.length < 13) {
      const seeded = createDemoState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return createDemoState();
  }
}

export function useStudyStore() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [auroraPulseKey, setAuroraPulseKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const triggerAuroraCelebration = useCallback(
    (message?: string) => {
      setAuroraPulseKey((k) => k + 1);
      audioEngine.playCelebrate(state.profile.uiSounds);
      if (message) showToast(message);
    },
    [state.profile.uiSounds, showToast]
  );

  // Request persistent storage & apply theme
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }, []);

  useEffect(() => {
    applyThemeToDocument(state.profile.themeId);
  }, [state.profile.themeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Auto-detect newly unlocked trophies
  useEffect(() => {
    const trophies = evaluateTrophies(state);
    const today = toISODate(new Date());
    const newUnlocks = trophies.filter(
      (t) => t.unlocked && !state.unlockedBadgeDates[t.id]
    );
    if (newUnlocks.length > 0) {
      setState((prev) => {
        const nextDates = { ...prev.unlockedBadgeDates };
        for (const t of newUnlocks) {
          if (!nextDates[t.id]) nextDates[t.id] = today;
        }
        return { ...prev, unlockedBadgeDates: nextDates };
      });
      triggerAuroraCelebration(`Trophy Unlocked: ${newUnlocks[0].title}`);
    }
  }, [state.subjects, state.attendance, state.focusLogs, state.tasks, state.unlockedBadgeDates, triggerAuroraCelebration]);

  const tap = useCallback(() => {
    audioEngine.playTap(state.profile.uiSounds);
  }, [state.profile.uiSounds]);

  const setTheme = useCallback(
    (themeId: ThemeId) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, themeId },
      }));
      audioEngine.playTap(state.profile.uiSounds);
    },
    [state.profile.uiSounds]
  );

  const updateProfile = useCallback((patch: Partial<AppState['profile']>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateMilestones = useCallback((patch: Partial<AppState['milestones']>) => {
    setState((prev) => ({
      ...prev,
      milestones: { ...prev.milestones, ...patch },
    }));
  }, []);

  const updateMarkSlot = useCallback(
    (
      subjectId: SubjectId,
      semester: 'sem1' | 'sem2',
      slotId: string,
      patch: { label?: string; earned?: number | null; maxWeight?: number }
    ) => {
      let celebrated = false;
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) => {
          if (sub.id !== subjectId) return sub;
          const updatedSlots = sub[semester].map((slot) => {
            if (slot.id !== slotId) return slot;
            const nextEarned = patch.earned !== undefined ? patch.earned : slot.earned;
            const nextMax = patch.maxWeight !== undefined ? patch.maxWeight : slot.maxWeight;
            if (
              nextEarned !== null &&
              nextMax > 0 &&
              nextEarned / nextMax >= 0.9 &&
              (slot.earned === null || slot.earned / Math.max(1, slot.maxWeight) < 0.9)
            ) {
              celebrated = true;
            }
            return {
              ...slot,
              label: patch.label !== undefined ? patch.label : slot.label,
              earned: nextEarned,
              maxWeight: nextMax,
              date: nextEarned !== null ? slot.date || toISODate(new Date()) : undefined,
            };
          });
          return { ...sub, [semester]: updatedSlots };
        }),
      }));
      if (celebrated) {
        window.setTimeout(() => {
          triggerAuroraCelebration('90%+ Score Logged!');
        }, 60);
      }
    },
    [triggerAuroraCelebration]
  );

  const quickAddMark = useCallback(
    (subjectId: SubjectId, semester: 'sem1' | 'sem2', label: string, earned: number, maxWeight: number) => {
      const pct = maxWeight > 0 ? (earned / maxWeight) * 100 : 0;
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) => {
          if (sub.id !== subjectId) return sub;
          const slots = [...sub[semester]];
          const emptyIdx = slots.findIndex((s) => s.earned === null);
          const targetIdx = emptyIdx >= 0 ? emptyIdx : slots.length - 1;
          slots[targetIdx] = {
            ...slots[targetIdx],
            label: label.trim() || slots[targetIdx].label,
            earned,
            maxWeight,
            date: toISODate(new Date()),
          };
          return { ...sub, [semester]: slots };
        }),
      }));
      if (pct >= 90) {
        triggerAuroraCelebration(`Amazing ${Math.round(pct)}% logged!`);
      } else {
        showToast(`Saved ${earned}/${maxWeight} mark`);
      }
    },
    [showToast, triggerAuroraCelebration]
  );

  const addFlashcard = useCallback((subjectId: SubjectId, card: Omit<Flashcard, 'id'>) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, flashcards: [{ ...card, id: `fc-${Date.now()}` }, ...s.flashcards] }
          : s
      ),
    }));
  }, []);

  const updateFlashcardConfidence = useCallback(
    (subjectId: SubjectId, cardId: string, confidence: Flashcard['confidence']) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                flashcards: s.flashcards.map((c) =>
                  c.id === cardId ? { ...c, confidence } : c
                ),
              }
            : s
        ),
      }));
    },
    []
  );

  const deleteFlashcard = useCallback((subjectId: SubjectId, cardId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, flashcards: s.flashcards.filter((c) => c.id !== cardId) }
          : s
      ),
    }));
  }, []);

  const addNote = useCallback((subjectId: SubjectId, note: Omit<NoteEntry, 'id' | 'updatedAt'>) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              notes: [
                { ...note, id: `nt-${Date.now()}`, updatedAt: toISODate(new Date()) },
                ...s.notes,
              ],
            }
          : s
      ),
    }));
  }, []);

  const deleteNote = useCallback((subjectId: SubjectId, noteId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId ? { ...s, notes: s.notes.filter((n) => n.id !== noteId) } : s
      ),
    }));
  }, []);

  const addMistake = useCallback((subjectId: SubjectId, entry: Omit<MistakeEntry, 'id' | 'date'>) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              mistakes: [
                { ...entry, id: `mk-${Date.now()}`, date: toISODate(new Date()) },
                ...s.mistakes,
              ],
            }
          : s
      ),
    }));
  }, []);

  const deleteMistake = useCallback((subjectId: SubjectId, mistakeId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, mistakes: s.mistakes.filter((m) => m.id !== mistakeId) }
          : s
      ),
    }));
  }, []);

  const setAttendance = useCallback(
    (date: string, status: AttendanceStatus | null, reason?: string) => {
      setState((prev) => {
        const next = { ...prev.attendance };
        if (status === null) {
          delete next[date];
        } else {
          next[date] = {
            date,
            status,
            reason: status === 'present' ? undefined : reason,
            catchUpCreated: next[date]?.catchUpCreated,
          };
        }
        return { ...prev, attendance: next };
      });
    },
    []
  );

  const markCatchUpCreated = useCallback((date: string) => {
    setState((prev) => {
      const existing = prev.attendance[date];
      if (!existing) return prev;
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [date]: { ...existing, catchUpCreated: true },
        },
      };
    });
  }, []);

  const addTask = useCallback((task: Omit<StudyTask, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }, ...prev.tasks],
    }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const updateTimetablePeriod = useCallback(
    (day: WeekdayKey, period: TimetablePeriod) => {
      setState((prev) => ({
        ...prev,
        timetable: {
          ...prev.timetable,
          [day]: prev.timetable[day].map((p) =>
            p.period === period.period ? period : p
          ),
        },
      }));
    },
    []
  );

  const addFocusLog = useCallback(
    (log: Omit<FocusSessionLog, 'id' | 'completedAt'>) => {
      setState((prev) => ({
        ...prev,
        focusLogs: [
          {
            ...log,
            id: `fl-${Date.now()}`,
            completedAt: new Date().toISOString(),
          },
          ...prev.focusLogs,
        ],
      }));
      triggerAuroraCelebration(`Focus complete! +${log.minutes} min logged`);
    },
    [triggerAuroraCelebration]
  );

  const setSprintData = useCallback(
    (sprintConfig: AppState['sprintConfig'], sprintPlan: AppState['sprintPlan']) => {
      setState((prev) => ({ ...prev, sprintConfig, sprintPlan }));
      showToast('Exam sprint schedule generated');
    },
    [showToast]
  );

  const archiveCurrentSchool = useCallback(
    (newSchoolName: string, academicYear: string) => {
      setState((prev) => {
        const overallAvg = computeOverallAvg(prev.subjects, 'full');
        const att = computeAttendanceStats(prev);
        const archive: SchoolArchive = {
          id: `arc-${Date.now()}`,
          schoolName: prev.milestones.schoolName,
          academicYear: academicYear.trim() || '2019 E.C.',
          archivedAt: toISODate(new Date()),
          overallAvg,
          attendancePct: att.pct,
          subjectsSummary: prev.subjects.map((s) => ({
            id: s.id,
            name: s.name,
            shortCode: s.shortCode,
            sem1Avg: computeSubjectAvg(s, 'sem1'),
            sem2Avg: computeSubjectAvg(s, 'sem2'),
            fullAvg: computeSubjectAvg(s, 'full'),
          })),
        };
        return {
          ...prev,
          archives: [archive, ...prev.archives],
          milestones: {
            ...prev.milestones,
            schoolName: newSchoolName.trim() || prev.milestones.schoolName,
          },
        };
      });
      showToast('Current school archived safely');
    },
    [showToast]
  );

  const exportBackupJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hailemeskel-studyos-backup-${toISODate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded');
  }, [state, showToast]);

  const importBackupJSON = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as AppState;
        if (!parsed || !Array.isArray(parsed.subjects) || !parsed.profile) {
          showToast('Invalid backup file');
          return false;
        }
        setState(parsed);
        showToast('Backup restored successfully');
        return true;
      } catch {
        showToast('Could not read backup JSON');
        return false;
      }
    },
    [showToast]
  );

  const loadDemoData = useCallback(() => {
    setState(createDemoState());
    triggerAuroraCelebration('Demo data loaded');
  }, [triggerAuroraCelebration]);

  const clearAllData = useCallback(() => {
    setState(createBlankState());
    showToast('All data cleared');
  }, [showToast]);

  return {
    state,
    auroraPulseKey,
    toast,
    tap,
    showToast,
    triggerAuroraCelebration,
    setTheme,
    updateProfile,
    updateMilestones,
    updateMarkSlot,
    quickAddMark,
    addFlashcard,
    updateFlashcardConfidence,
    deleteFlashcard,
    addNote,
    deleteNote,
    addMistake,
    deleteMistake,
    setAttendance,
    markCatchUpCreated,
    addTask,
    toggleTask,
    deleteTask,
    updateTimetablePeriod,
    addFocusLog,
    setSprintData,
    archiveCurrentSchool,
    exportBackupJSON,
    importBackupJSON,
    loadDemoData,
    clearAllData,
  };
}

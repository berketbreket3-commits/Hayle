import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Flame, Palette, School, Settings, WifiOff } from 'lucide-react';
import {
  MilestonesModal,
  ReportCardModal,
  SettingsModal,
  TrophyRoomModal,
} from './components/AcademicModals';
import { AppDock } from './components/AppDock';
import { FocusTab } from './components/FocusTab';
import { OverviewTab } from './components/OverviewTab';
import { PinLockScreen } from './components/PinLockScreen';
import { PlannerTab, type PlannerSubTab } from './components/PlannerTab';
import { SubjectsTab } from './components/SubjectsTab';
import {
  GradePredictorModal,
  QuickAddModal,
  ScientificCalculatorModal,
  ThemePaletteModal,
} from './components/UtilityModals';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useStudyStore } from './hooks/useStudyStore';
import type {
  ActiveFocusTimer,
  NavTab,
  SemesterFilter,
  SubjectId,
} from './types/study';
import { computeAttendanceStats } from './utils/analytics';
import { daysUntil, formatDualDateLine, getGreeting, toISODate } from './utils/ethiopianDate';

type ActiveModal =
  | null
  | 'quickadd'
  | 'palette'
  | 'settings'
  | 'calculator'
  | 'predictor'
  | 'report'
  | 'trophies'
  | 'milestones';

export default function App() {
  const store = useStudyStore();
  const { state } = store;
  const isOnline = useOnlineStatus();

  const [unlocked, setUnlocked] = useState(!state.profile.pinEnabled);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [semester, setSemester] = useState<SemesterFilter>('full');
  const [expandedSubject, setExpandedSubject] = useState<SubjectId | null>(null);
  const [plannerSubTab, setPlannerSubTab] = useState<PlannerSubTab>('tasks');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  // Persistent Focus timer state (runs across all tabs with top live activity pill)
  const [timer, setTimer] = useState<ActiveFocusTimer>({
    isRunning: false,
    isBreak: false,
    secondsLeft: 25 * 60,
    totalSeconds: 25 * 60,
    subjectId: 'physics',
    mode: '25/5',
  });

  useEffect(() => {
    if (!timer.isRunning) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft <= 1) {
          if (!prev.isBreak) {
            const mins = Math.max(1, Math.round(prev.totalSeconds / 60));
            window.setTimeout(() => {
              store.addFocusLog({
                subjectId: prev.subjectId,
                minutes: mins,
                mode: prev.mode,
              });
            }, 0);
            const breakSecs = prev.mode === '50/10' ? 10 * 60 : 5 * 60;
            return {
              ...prev,
              isRunning: false,
              isBreak: true,
              secondsLeft: breakSecs,
              totalSeconds: breakSecs,
            };
          }
          const nextStudy = prev.mode === '50/10' ? 50 * 60 : 25 * 60;
          return {
            ...prev,
            isRunning: false,
            isBreak: false,
            secondsLeft: nextStudy,
            totalSeconds: nextStudy,
          };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.isRunning, store]);

  const handleSetFocusMode = (mode: '25/5' | '50/10' | 'custom', customMins = 35) => {
    const mins = mode === '25/5' ? 25 : mode === '50/10' ? 50 : customMins;
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      isBreak: false,
      mode,
      secondsLeft: mins * 60,
      totalSeconds: mins * 60,
    }));
  };

  const handleCompleteFocusNow = () => {
    const elapsedMins = Math.max(
      1,
      Math.round((timer.totalSeconds - timer.secondsLeft) / 60) || Math.round(timer.totalSeconds / 60)
    );
    store.addFocusLog({
      subjectId: timer.subjectId,
      minutes: elapsedMins,
      mode: timer.mode,
    });
    const resetSecs = timer.mode === '50/10' ? 50 * 60 : timer.mode === '25/5' ? 25 * 60 : timer.totalSeconds;
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      isBreak: false,
      secondsLeft: resetSecs,
      totalSeconds: resetSecs,
    }));
  };

  const examDays = Math.max(0, daysUntil(state.milestones.nationalExamDate));
  const attStats = computeAttendanceStats(state);
  const entryDays = daysUntil(state.milestones.schoolEntryDate);

  const openSubjectFromAnywhere = (id: SubjectId) => {
    store.tap();
    setExpandedSubject(id);
    setActiveTab('subjects');
  };

  const openPlannerSubTab = (sub: PlannerSubTab) => {
    store.tap();
    setPlannerSubTab(sub);
    setActiveTab('planner');
  };

  // Show PIN Gate if enabled and locked
  if (state.profile.pinEnabled && !unlocked) {
    return (
      <PinLockScreen
        studentName={state.profile.name}
        expectedPin={state.profile.pinCode || '1234'}
        onUnlock={() => setUnlocked(true)}
        onTap={store.tap}
      />
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[var(--canvas)] text-slate-900 dark:text-slate-50">
      {/* Luminous Multi-Layered Drifting Aurora Background + 3D Crystal Orbs */}
      <div className="no-print fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="animate-aurora-a absolute -top-24 -left-24 w-[460px] h-[380px] rounded-full blur-[78px]"
          style={{
            background: `radial-gradient(ellipse at center, var(--aurora-1) 0%, var(--aurora-2) 55%, transparent 78%)`,
          }}
        />
        <div
          className="animate-aurora-b absolute top-[28%] -right-28 w-[420px] h-[420px] rounded-full blur-[86px]"
          style={{
            background: `radial-gradient(circle at center, var(--aurora-2) 0%, var(--aurora-3) 58%, transparent 80%)`,
          }}
        />
        <div
          className="animate-orb-float absolute bottom-[12%] -left-16 w-[280px] h-[280px] rounded-full blur-[66px]"
          style={{
            background: `radial-gradient(circle at center, var(--aurora-3) 0%, var(--aurora-1) 52%, transparent 78%)`,
          }}
        />
        {/* Celebratory Aurora Glow Pulse */}
        {store.auroraPulseKey > 0 && (
          <div
            key={store.auroraPulseKey}
            className="animate-celebrate-pulse absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, var(--accent-glow) 0%, transparent 65%)',
            }}
          />
        )}
        {/* Subtle 2% Micro-Grain Overlay */}
        <div className="micro-grain absolute inset-0" />
      </div>

      {/* Centered Samsung Galaxy A16 Precision Shell */}
      <div className="relative z-10 w-full max-w-[430px] mx-auto min-h-[100dvh] px-4 pt-safe">
        {/* Editorial Header */}
        <header className="no-print pt-2 pb-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {getGreeting()}
              </p>
              <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 font-display leading-tight truncate">
                {state.profile.name}
              </h1>
            </div>
            <div className="flex items-center gap-2 shrink-0 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  store.tap();
                  setActiveModal('palette');
                }}
                className="w-11 h-11 rounded-full glass-crystal-sm flex items-center justify-center text-slate-700 dark:text-slate-100 active:scale-90 transition-transform cursor-pointer"
                aria-label="Switch theme palette"
              >
                <Palette className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  store.tap();
                  setActiveModal('settings');
                }}
                className="w-11 h-11 rounded-full glass-crystal-sm flex items-center justify-center text-slate-700 dark:text-slate-100 active:scale-90 transition-transform cursor-pointer"
                aria-label="Open settings"
              >
                <Settings className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Dual Date Line: Gregorian + Ethiopian */}
          <p className="text-[12px] font-medium text-slate-600 dark:text-slate-300 mt-1.5 font-ethiopic tabular-nums truncate">
            {formatDualDateLine(new Date())}
          </p>

          {/* 3 Clean Status Pills (single crisp spacing, zero glitch) */}
          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveModal('milestones')}
              className="px-2.5 py-1.5 rounded-full glass-crystal-sm flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <CalendarDays className="w-3 h-3 text-[var(--accent)]" />
              <span>National Exam in {examDays}d</span>
            </button>
            <button
              type="button"
              onClick={() => openPlannerSubTab('attendance')}
              className="px-2.5 py-1.5 rounded-full glass-crystal-sm flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <Flame className="w-3 h-3 text-amber-500" />
              <span>{attStats.streak}-day streak</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('milestones')}
              className="px-2.5 py-1.5 rounded-full glass-crystal-sm flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer capitalize tabular-nums"
            >
              <School className="w-3 h-3 text-emerald-500" />
              <span>
                {entryDays > 0 ? `${state.profile.shift} · ${entryDays}d` : `${state.profile.shift} shift`}
              </span>
            </button>
          </div>
        </header>

        {/* Active Tab Viewport */}
        <main className="mt-1">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <OverviewTab
                  state={state}
                  semester={semester}
                  onChangeSemester={(s) => {
                    store.tap();
                    setSemester(s);
                  }}
                  onNavigate={(tab) => {
                    store.tap();
                    setActiveTab(tab);
                  }}
                  onOpenSubject={openSubjectFromAnywhere}
                  onOpenPlannerSubTab={openPlannerSubTab}
                  onOpenModal={(m) => {
                    store.tap();
                    setActiveModal(m);
                  }}
                  onQuickCheckInPresent={() => {
                    store.tap();
                    store.setAttendance(toISODate(new Date()), 'present');
                    store.showToast('Today marked Present ✓');
                  }}
                />
              </motion.div>
            )}

            {activeTab === 'subjects' && (
              <motion.div
                key="tab-subjects"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <SubjectsTab
                  subjects={state.subjects}
                  semester={semester}
                  targetPct={state.profile.targetPct}
                  expandedId={expandedSubject}
                  onExpand={setExpandedSubject}
                  onUpdateMarkSlot={store.updateMarkSlot}
                  onAddFlashcard={store.addFlashcard}
                  onUpdateFlashcardConfidence={store.updateFlashcardConfidence}
                  onDeleteFlashcard={store.deleteFlashcard}
                  onAddNote={store.addNote}
                  onDeleteNote={store.deleteNote}
                  onAddMistake={store.addMistake}
                  onDeleteMistake={store.deleteMistake}
                  onTap={store.tap}
                />
              </motion.div>
            )}

            {activeTab === 'focus' && (
              <motion.div
                key="tab-focus"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <FocusTab
                  subjects={state.subjects}
                  focusLogs={state.focusLogs}
                  after3pmReminder={state.profile.after3pmReminder}
                  timer={timer}
                  onSetMode={handleSetFocusMode}
                  onSetSubject={(id) => setTimer((p) => ({ ...p, subjectId: id }))}
                  onToggleRun={() => setTimer((p) => ({ ...p, isRunning: !p.isRunning }))}
                  onReset={() =>
                    setTimer((p) => ({
                      ...p,
                      isRunning: false,
                      secondsLeft: p.totalSeconds,
                    }))
                  }
                  onCompleteNow={handleCompleteFocusNow}
                  onTap={store.tap}
                />
              </motion.div>
            )}

            {activeTab === 'planner' && (
              <motion.div
                key="tab-planner"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <PlannerTab
                  state={state}
                  subTab={plannerSubTab}
                  onChangeSubTab={setPlannerSubTab}
                  onAddTask={store.addTask}
                  onToggleTask={store.toggleTask}
                  onDeleteTask={store.deleteTask}
                  onSetAttendance={store.setAttendance}
                  onMarkCatchUpCreated={store.markCatchUpCreated}
                  onUpdateTimetablePeriod={store.updateTimetablePeriod}
                  onSetSprintData={store.setSprintData}
                  onTap={store.tap}
                  showToast={store.showToast}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="no-print fixed top-2.5 right-3 z-50 rounded-full bg-amber-500 text-white px-3 py-1 text-[10px] font-bold flex items-center gap-1 shadow-lg">
          <WifiOff className="w-3 h-3" /> Offline
        </div>
      )}

      {/* Celebratory / Action Toast */}
      <AnimatePresence>
        {store.toast && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            className="no-print fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] glass-smoked !rounded-full px-4 py-2 text-[12px] font-semibold text-white whitespace-nowrap shadow-xl"
          >
            {store.toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Morphing Floating Capsule Dock + Quick Add */}
      <AppDock
        activeTab={activeTab}
        onSelectTab={(tab) => {
          store.tap();
          setActiveTab(tab);
        }}
        onQuickAdd={() => {
          store.tap();
          setActiveModal('quickadd');
        }}
        timer={timer}
      />

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'quickadd' && (
          <QuickAddModal
            state={state}
            onClose={() => setActiveModal(null)}
            onAddTask={store.addTask}
            onQuickAddMark={store.quickAddMark}
            onSetAttendance={store.setAttendance}
            showToast={store.showToast}
            onTap={store.tap}
          />
        )}
        {activeModal === 'palette' && (
          <ThemePaletteModal
            currentTheme={state.profile.themeId}
            onSelectTheme={store.setTheme}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'settings' && (
          <SettingsModal
            state={state}
            onUpdateProfile={store.updateProfile}
            onUpdateMilestones={store.updateMilestones}
            onExportJSON={store.exportBackupJSON}
            onImportJSON={store.importBackupJSON}
            onLoadDemo={store.loadDemoData}
            onClearAll={store.clearAllData}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'calculator' && (
          <ScientificCalculatorModal
            onClose={() => setActiveModal(null)}
            onTap={store.tap}
          />
        )}
        {activeModal === 'predictor' && (
          <GradePredictorModal
            state={state}
            onUpdateTarget={(targetPct) => store.updateProfile({ targetPct })}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'report' && (
          <ReportCardModal
            state={state}
            onClose={() => setActiveModal(null)}
            showToast={store.showToast}
          />
        )}
        {activeModal === 'trophies' && (
          <TrophyRoomModal state={state} onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'milestones' && (
          <MilestonesModal
            state={state}
            onUpdateMilestones={store.updateMilestones}
            onChangeShift={(shift) => store.updateProfile({ shift })}
            onArchiveSchool={store.archiveCurrentSchool}
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

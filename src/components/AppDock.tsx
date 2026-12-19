import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CalendarCheck2, Home, Plus, Timer } from 'lucide-react';
import type { ActiveFocusTimer, NavTab } from '../types/study';
import { SUBJECT_META } from '../data/subjects';

interface AppDockProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onQuickAdd: () => void;
  timer: ActiveFocusTimer;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'planner', label: 'Planner', icon: CalendarCheck2 },
];

export const AppDock: React.FC<AppDockProps> = ({
  activeTab,
  onSelectTab,
  onQuickAdd,
  timer,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const subjectName =
    SUBJECT_META.find((s) => s.id === timer.subjectId)?.shortCode ?? 'Focus';

  return (
    <>
      {/* Dynamic Live Activity Pill (Top Center when timer runs) */}
      {timer.isRunning && (
        <motion.button
          type="button"
          onClick={() => onSelectTab('focus')}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          className="no-print fixed top-2.5 left-1/2 -translate-x-1/2 z-50 glass-smoked !rounded-full px-4 py-1.5 flex items-center gap-2 text-white shadow-xl cursor-pointer min-h-[36px]"
          aria-label="Return to active focus timer"
        >
          <Timer className="w-3.5 h-3.5 text-sky-300" />
          <span className="text-[12px] font-semibold font-mono-num">
            {formatTime(timer.secondsLeft)}
          </span>
          <span className="text-white/40">·</span>
          <span className="text-[12px] font-medium whitespace-nowrap">
            {timer.isBreak ? 'Break' : subjectName}
          </span>
        </motion.button>
      )}

      {/* Morphing Floating Capsule Dock + Floating Quick Add */}
      <div className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 px-3 pb-safe pointer-events-none">
        <div className="flex items-center justify-between gap-2.5 pointer-events-auto">
          <nav
            className="flex-1 flex items-center justify-between p-1.5 rounded-full bg-white/86 dark:bg-slate-900/86 backdrop-blur-2xl border border-white/80 dark:border-white/15 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.22)]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex-1 flex flex-col items-center justify-center min-h-[48px] rounded-full transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dockActiveCapsule"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0.5 rounded-full shadow-[0_6px_16px_var(--accent-glow)]"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--accent) 0%, var(--accent-soft) 100%)',
                      }}
                    />
                  )}
                  <Icon className="relative z-10 w-[19px] h-[19px]" />
                  <span className="relative z-10 text-[10px] font-semibold leading-tight mt-0.5 tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Floating + Quick Add Button */}
          <motion.button
            type="button"
            onClick={onQuickAdd}
            whileTap={{ scale: 0.9 }}
            className="w-[56px] h-[56px] rounded-full flex items-center justify-center text-white shrink-0 shadow-[0_12px_26px_-4px_var(--accent-glow)] border border-white/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{
              background:
                'linear-gradient(145deg, var(--accent-soft) 0%, var(--accent) 60%, var(--accent-strong) 100%)',
            }}
            aria-label="Quick add task, mark, or attendance"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </motion.button>
        </div>
      </div>
    </>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AppState,
  AttendanceStatus,
  StudyTask,
  SubjectId,
  TaskPriority,
  TaskType,
  TimetablePeriod,
  WeekdayKey,
} from '../types/study';
import {
  computeAttendanceStats,
  generateExamSprint,
  getPeriodTimes,
} from '../utils/analytics';
import {
  daysUntil,
  ETHIOPIAN_MONTHS_AMHARIC,
  formatEthiopianAmharic,
  getWeekdayKey,
  toEthiopianDate,
  toISODate,
} from '../utils/ethiopianDate';
import { SubjectIcon3D } from './SubjectIcons3D';

export type PlannerSubTab = 'tasks' | 'attendance' | 'timetable' | 'sprint';

interface PlannerTabProps {
  state: AppState;
  subTab: PlannerSubTab;
  onChangeSubTab: (t: PlannerSubTab) => void;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSetAttendance: (date: string, status: AttendanceStatus | null, reason?: string) => void;
  onMarkCatchUpCreated: (date: string) => void;
  onUpdateTimetablePeriod: (day: WeekdayKey, period: TimetablePeriod) => void;
  onSetSprintData: (cfg: AppState['sprintConfig'], plan: AppState['sprintPlan']) => void;
  onTap: () => void;
  showToast: (msg: string) => void;
}

const WEEKDAYS: WeekdayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const PlannerTab: React.FC<PlannerTabProps> = ({
  state,
  subTab,
  onChangeSubTab,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSetAttendance,
  onMarkCatchUpCreated,
  onUpdateTimetablePeriod,
  onSetSprintData,
  onTap,
  showToast,
}) => {
  // Tasks state
  const [taskFilter, setTaskFilter] = useState<'all' | 'homework' | 'exam' | 'completed'>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSub, setNewTaskSub] = useState<SubjectId>('mathematics');
  const [newTaskType, setNewTaskType] = useState<TaskType>('homework');
  const [newTaskPrio, setNewTaskPrio] = useState<TaskPriority>('medium');
  const [newTaskDue, setNewTaskDue] = useState(() => toISODate(new Date(Date.now() + 86400000 * 2)));

  // Attendance Calendar state
  const [calCursor, setCalCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(toISODate(new Date()));
  const [absentReason, setAbsentReason] = useState('');

  // Timetable state
  const [selectedDay, setSelectedDay] = useState<WeekdayKey>(
    getWeekdayKey(new Date()) ?? 'Mon'
  );
  const [editingPeriod, setEditingPeriod] = useState<number | null>(null);

  // Sprint state
  const [sprintDate, setSprintDate] = useState(state.sprintConfig.examStartDate);
  const [sprintHours, setSprintHours] = useState(state.sprintConfig.dailyHours);

  const attStats = computeAttendanceStats(state);
  const periodTimes = getPeriodTimes(state.profile.shift);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return state.tasks
      .filter((t) => {
        if (taskFilter === 'completed') return t.completed;
        if (taskFilter === 'homework') return !t.completed && (t.type === 'homework' || t.type === 'catchup');
        if (taskFilter === 'exam') return !t.completed && t.type === 'exam';
        return true;
      })
      .sort((a, b) => Number(a.completed) - Number(b.completed) || daysUntil(a.dueDate) - daysUntil(b.dueDate));
  }, [state.tasks, taskFilter]);

  // Calendar grid generation
  const calDays = useMemo(() => {
    const year = calCursor.getFullYear();
    const month = calCursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; ethDay: number } | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const iso = toISODate(dateObj);
      const eth = toEthiopianDate(dateObj);
      cells.push({ iso, day: d, ethDay: eth.day });
    }
    return cells;
  }, [calCursor]);

  const monthEthParts = toEthiopianDate(calCursor);
  const selectedRec = state.attendance[selectedDate];
  const selectedWeekday = getWeekdayKey(selectedDate);

  const handleTickAttendance = (status: AttendanceStatus | null) => {
    onTap();
    onSetAttendance(selectedDate, status, status === 'present' ? undefined : absentReason.trim() || undefined);
    if (status === 'absent') {
      showToast('Marked absent — catch-up option ready below');
    } else if (status === 'present') {
      showToast('Marked present ✓');
    }
  };

  const handleCreateCatchUp = () => {
    if (!selectedWeekday) return;
    const periods = state.timetable[selectedWeekday].filter((p) => p.subjectId);
    const uniqueSubIds = Array.from(new Set(periods.map((p) => p.subjectId!)));
    const dueISO = toISODate(new Date(Date.now() + 86400000 * 2));
    uniqueSubIds.slice(0, 4).forEach((subId) => {
      const sub = state.subjects.find((s) => s.id === subId);
      onAddTask({
        title: `Catch-up notes: ${sub?.name ?? subId} (${selectedDate.slice(5)})`,
        subjectId: subId,
        type: 'catchup',
        priority: 'high',
        dueDate: dueISO,
        completed: false,
        notes: absentReason || 'Missed class catch-up from timetable.',
      });
    });
    onMarkCatchUpCreated(selectedDate);
    showToast(`Added ${Math.min(4, uniqueSubIds.length)} catch-up tasks!`);
  };

  const currentWeekday = getWeekdayKey(new Date());
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  return (
    <div className="space-y-4 pb-32">
      <div className="pt-1 flex items-baseline gap-2">
        <h2 className="text-[22px] font-bold text-slate-900 dark:text-slate-50 font-display">
          Planner
        </h2>
        <span className="text-[15px] font-light text-slate-500 dark:text-slate-400">
          Tasks, Attendance & Schedule
        </span>
      </div>

      {/* 4 Sub-Tabs */}
      <div className="glass-crystal-sm p-1 rounded-full grid grid-cols-4 gap-1">
        {(
          [
            { id: 'tasks', label: 'Tasks' },
            { id: 'attendance', label: 'Attend' },
            { id: 'timetable', label: 'Schedule' },
            { id: 'sprint', label: 'Sprint' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              onTap();
              onChangeSubTab(t.id);
            }}
            className={`min-h-[38px] rounded-full text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              subTab === t.id
                ? 'bg-[var(--accent)] text-white shadow-[0_4px_12px_var(--accent-glow)]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. TASKS & EXAMS */}
      {subTab === 'tasks' && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'homework', label: 'Homework' },
                { id: 'exam', label: 'Exam' },
                { id: 'completed', label: 'Completed' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  onTap();
                  setTaskFilter(f.id);
                }}
                className={`px-3.5 min-h-[34px] rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                  taskFilter === f.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'glass-crystal-sm text-slate-600 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Add Task Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskTitle.trim()) return;
              onAddTask({
                title: newTaskTitle.trim(),
                subjectId: newTaskSub,
                type: newTaskType,
                priority: newTaskPrio,
                dueDate: newTaskDue,
                completed: false,
              });
              setNewTaskTitle('');
              showToast('Task added');
            }}
            className="glass-crystal p-3.5 space-y-2.5"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add homework, quiz, or exam..."
              className="w-full h-10 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[13px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
            />
            <div className="grid grid-cols-3 gap-1.5">
              <select
                value={newTaskSub}
                onChange={(e) => setNewTaskSub(e.target.value as SubjectId)}
                className="h-9 rounded-xl px-2 bg-white/80 dark:bg-slate-900/65 text-[11px] font-medium text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortCode} · {s.name}
                  </option>
                ))}
              </select>
              <select
                value={newTaskType}
                onChange={(e) => setNewTaskType(e.target.value as TaskType)}
                className="h-9 rounded-xl px-2 bg-white/80 dark:bg-slate-900/65 text-[11px] font-medium text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15"
              >
                <option value="homework">Homework</option>
                <option value="exam">Exam</option>
                <option value="revision">Revision</option>
              </select>
              <select
                value={newTaskPrio}
                onChange={(e) => setNewTaskPrio(e.target.value as TaskPriority)}
                className="h-9 rounded-xl px-2 bg-white/80 dark:bg-slate-900/65 text-[11px] font-medium text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                className="flex-1 h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[11px] tabular-nums text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-xl text-white text-[12px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                style={{ background: 'var(--accent)' }}
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </form>

          {/* Task List */}
          <div className="space-y-2">
            {filteredTasks.length === 0 ? (
              <div className="glass-crystal p-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
                No tasks in this view.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const sub = state.subjects.find((s) => s.id === task.subjectId);
                const left = daysUntil(task.dueDate);
                return (
                  <div
                    key={task.id}
                    className={`glass-crystal-sm rounded-2xl p-3 flex items-center gap-3 ${
                      task.completed ? 'opacity-65' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onTap();
                        onToggleTask(task.id);
                      }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                        task.completed
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-500 bg-white/60 dark:bg-white/10'
                      }`}
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed && <Check className="w-4 h-4" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-[13px] font-semibold truncate ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-slate-50'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-300 mt-0.5 tabular-nums">
                        <span>{sub?.name ?? task.subjectId}</span>
                        <span>·</span>
                        <span className="capitalize">{task.type}</span>
                        <span>·</span>
                        <span
                          className={
                            left < 0
                              ? 'text-rose-500 font-bold'
                              : left <= 2
                              ? 'text-amber-600 dark:text-amber-400 font-semibold'
                              : ''
                          }
                        >
                          {left === 0 ? 'Today' : left < 0 ? `${Math.abs(left)}d late` : `In ${left}d`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE ATTENDANCE TICK-TICK CALENDAR */}
      {subTab === 'attendance' && (
        <div className="space-y-3">
          {/* Stats Bar */}
          <div className="glass-vibrant p-4 text-white grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-white/80">Attendance</p>
              <p className="text-[22px] font-bold tabular-nums font-display">{attStats.pct}%</p>
            </div>
            <div className="border-x border-white/20">
              <p className="text-[10px] text-white/80">Streak</p>
              <p className="text-[22px] font-bold tabular-nums font-display">{attStats.streak}d</p>
            </div>
            <div>
              <p className="text-[10px] text-white/80">Absent</p>
              <p className="text-[22px] font-bold tabular-nums font-display">{attStats.absent}</p>
            </div>
          </div>

          {attStats.pct < 85 && (
            <div className="rounded-2xl bg-rose-500/12 border border-rose-500/30 p-3 flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <p className="text-[11px] font-semibold">
                Attendance dropped below 85%. Focus on consistent check-ins.
              </p>
            </div>
          )}

          {/* Dual Calendar */}
          <div className="glass-crystal p-3.5">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() =>
                  setCalCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                className="w-10 h-10 rounded-full glass-crystal-sm flex items-center justify-center cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4 text-slate-700 dark:text-slate-200" />
              </button>
              <div className="text-center">
                <p className="text-[14px] font-bold text-slate-900 dark:text-slate-50 font-display">
                  {calCursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                </p>
                <p className="text-[11px] font-ethiopic text-slate-500 dark:text-slate-300">
                  {ETHIOPIAN_MONTHS_AMHARIC[monthEthParts.month - 1]} {monthEthParts.year}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCalCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                className="w-10 h-10 rounded-full glass-crystal-sm flex items-center justify-center cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4 text-slate-700 dark:text-slate-200" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-1.5">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calDays.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const rec = state.attendance[cell.iso];
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === toISODate(new Date());
                let bg = 'bg-white/45 dark:bg-white/6 text-slate-800 dark:text-slate-200';
                if (rec?.status === 'present')
                  bg = 'bg-emerald-500/90 text-white shadow-sm';
                else if (rec?.status === 'absent')
                  bg = 'bg-rose-500/90 text-white shadow-sm';
                else if (rec?.status === 'holiday')
                  bg = 'bg-amber-400/90 text-slate-900 shadow-sm';

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      onTap();
                      setSelectedDate(cell.iso);
                      setAbsentReason(rec?.reason ?? '');
                    }}
                    className={`min-h-[44px] rounded-xl flex flex-col items-center justify-center leading-none transition-transform active:scale-90 cursor-pointer ${bg} ${
                      isSelected ? 'ring-2 ring-[var(--accent)] scale-[1.03]' : ''
                    } ${isToday && !rec ? 'border border-[var(--accent)]' : ''}`}
                  >
                    <span className="text-[12px] font-bold tabular-nums">{cell.day}</span>
                    <span className="text-[8px] opacity-80 tabular-nums mt-0.5 font-ethiopic">
                      {cell.ethDay}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Action Panel */}
          <div className="glass-crystal p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[13px] font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                  {selectedDate}
                </p>
                <p className="text-[11px] font-ethiopic text-slate-500 dark:text-slate-300">
                  {formatEthiopianAmharic(selectedDate)}
                  {selectedWeekday ? ` · ${selectedWeekday}` : ' · Weekend'}
                </p>
              </div>
              {selectedRec && (
                <button
                  type="button"
                  onClick={() => handleTickAttendance(null)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleTickAttendance('present')}
                className={`min-h-[44px] rounded-2xl text-[12px] font-bold border transition-all cursor-pointer ${
                  selectedRec?.status === 'present'
                    ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm'
                    : 'bg-white/60 dark:bg-white/8 text-slate-800 dark:text-slate-100 border-white/75 dark:border-white/15'
                }`}
              >
                ✓ Present
              </button>
              <button
                type="button"
                onClick={() => handleTickAttendance('absent')}
                className={`min-h-[44px] rounded-2xl text-[12px] font-bold border transition-all cursor-pointer ${
                  selectedRec?.status === 'absent'
                    ? 'bg-rose-500 text-white border-rose-400 shadow-sm'
                    : 'bg-white/60 dark:bg-white/8 text-slate-800 dark:text-slate-100 border-white/75 dark:border-white/15'
                }`}
              >
                ✕ Absent
              </button>
              <button
                type="button"
                onClick={() => handleTickAttendance('holiday')}
                className={`min-h-[44px] rounded-2xl text-[12px] font-bold border transition-all cursor-pointer ${
                  selectedRec?.status === 'holiday'
                    ? 'bg-amber-400 text-slate-900 border-amber-300 shadow-sm'
                    : 'bg-white/60 dark:bg-white/8 text-slate-800 dark:text-slate-100 border-white/75 dark:border-white/15'
                }`}
              >
                ★ Holiday
              </button>
            </div>

            <input
              type="text"
              value={absentReason}
              onChange={(e) => setAbsentReason(e.target.value)}
              placeholder="Optional reason (e.g. Clinic visit, holiday)..."
              className="w-full h-9 rounded-xl px-3 bg-white/75 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
            />

            {/* Smart Absent-Day Catch-Up */}
            {selectedRec?.status === 'absent' && selectedWeekday && (
              <div className="glass-smoked p-3.5 text-white space-y-2">
                <div className="flex items-center gap-1.5 text-sky-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold">Smart Absent-Day Catch-Up</span>
                </div>
                <p className="text-[11px] text-white/80 leading-snug">
                  You missed {selectedWeekday}’s classes (
                  {state.timetable[selectedWeekday]
                    .filter((p) => p.subjectId)
                    .slice(0, 4)
                    .map((p) => state.subjects.find((s) => s.id === p.subjectId)?.shortCode)
                    .join(', ')}
                  ). Create 1-tap catch-up tasks?
                </p>
                <button
                  type="button"
                  onClick={handleCreateCatchUp}
                  disabled={selectedRec.catchUpCreated}
                  className="w-full min-h-[38px] rounded-xl text-[12px] font-bold bg-white text-slate-900 disabled:opacity-60 cursor-pointer"
                >
                  {selectedRec.catchUpCreated
                    ? '✓ Catch-Up Tasks Created'
                    : 'Create Catch-Up Tasks'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. TIMETABLE (Mon–Fri, Periods 1–8) */}
      {subTab === 'timetable' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-slate-600 dark:text-slate-300 capitalize">
              {state.profile.shift} Shift Schedule
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Tap any period to edit
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {WEEKDAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => {
                  onTap();
                  setSelectedDay(day);
                  setEditingPeriod(null);
                }}
                className={`min-h-[42px] rounded-2xl text-[12px] font-bold cursor-pointer transition-all ${
                  selectedDay === day
                    ? 'bg-[var(--accent)] text-white shadow-[0_6px_14px_var(--accent-glow)]'
                    : 'glass-crystal-sm text-slate-600 dark:text-slate-300'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {state.timetable[selectedDay].map((p, idx) => {
              const sub = state.subjects.find((s) => s.id === p.subjectId);
              const tm = periodTimes[idx];
              const isLive =
                selectedDay === currentWeekday &&
                tm &&
                nowMin >= toMin(tm.start) &&
                nowMin <= toMin(tm.end);
              const isEditing = editingPeriod === p.period;

              return (
                <div
                  key={p.period}
                  className={`rounded-2xl p-3 border transition-all ${
                    isLive
                      ? 'bg-[var(--accent)] text-white border-white/30 shadow-[0_8px_20px_var(--accent-glow)]'
                      : 'glass-crystal-sm text-slate-900 dark:text-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingPeriod(isEditing ? null : p.period)}
                    className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`text-[11px] font-bold tabular-nums w-12 shrink-0 ${
                          isLive ? 'text-white/90' : 'text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        P{p.period} · {tm?.start}
                      </span>
                      {sub && <SubjectIcon3D subjectId={sub.id} size={32} />}
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold truncate">
                          {sub?.name ?? 'Free Period'}
                        </p>
                        <p
                          className={`text-[10px] ${
                            isLive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {p.room ?? 'Room'} · {tm?.start}–{tm?.end}
                        </p>
                      </div>
                    </div>
                    {isLive && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/25 shrink-0">
                        NOW
                      </span>
                    )}
                  </button>

                  {isEditing && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-900/10 dark:border-white/15 grid grid-cols-[1fr_84px] gap-2">
                      <select
                        value={p.subjectId ?? ''}
                        onChange={(e) =>
                          onUpdateTimetablePeriod(selectedDay, {
                            ...p,
                            subjectId: (e.target.value || null) as SubjectId | null,
                          })
                        }
                        className="h-9 rounded-xl px-2 bg-white text-slate-900 text-[12px] font-medium"
                      >
                        <option value="">Free Period</option>
                        {state.subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={p.room ?? ''}
                        onChange={(e) =>
                          onUpdateTimetablePeriod(selectedDay, {
                            ...p,
                            room: e.target.value,
                          })
                        }
                        placeholder="Room"
                        className="h-9 rounded-xl px-2.5 bg-white text-slate-900 text-[12px]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. EXAM SPRINT GENERATOR */}
      {subTab === 'sprint' && (
        <div className="space-y-3">
          <div className="glass-crystal p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-slate-50 font-display">
                Exam Sprint Generator
              </h3>
            </div>
            <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-snug">
              Automatically builds a revision plan prioritizing your lowest-scoring subjects first.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Exam Start Date
                <input
                  type="date"
                  value={sprintDate}
                  onChange={(e) => setSprintDate(e.target.value)}
                  className="mt-1 w-full h-10 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] tabular-nums text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15"
                />
              </label>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Daily Hours ({sprintHours}h)
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.5}
                  value={sprintHours}
                  onChange={(e) => setSprintHours(Number(e.target.value))}
                  className="mt-3 w-full accent-[var(--accent)]"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                onTap();
                const plan = generateExamSprint(state.subjects, sprintDate, sprintHours);
                onSetSprintData({ examStartDate: sprintDate, dailyHours: sprintHours }, plan);
              }}
              className="w-full min-h-[44px] rounded-2xl text-white font-bold text-[13px] cursor-pointer shadow-[0_8px_18px_var(--accent-glow)]"
              style={{ background: 'var(--accent)' }}
            >
              Generate Revision Plan
            </button>
          </div>

          {state.sprintPlan.length > 0 && (
            <div className="space-y-2.5">
              {state.sprintPlan.map((day) => (
                <div key={day.date} className="glass-crystal-sm rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-slate-900 dark:text-slate-50 flex items-center gap-1.5 tabular-nums">
                      <CalendarIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                      {day.date}
                    </span>
                    <span className="text-[10px] font-ethiopic text-slate-500 dark:text-slate-300">
                      {formatEthiopianAmharic(day.date)}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {day.tasks.map((item, i) => {
                      const sub = state.subjects.find((s) => s.id === item.subjectId);
                      return (
                        <div
                          key={`${day.date}-${i}`}
                          className="flex items-center justify-between gap-2 bg-white/55 dark:bg-white/6 rounded-xl px-2.5 py-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {sub && <SubjectIcon3D subjectId={sub.id} size={26} />}
                            <div className="min-w-0">
                              <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50 truncate">
                                {sub?.name}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-300 truncate">
                                {item.focusTopic}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold tabular-nums text-[var(--accent)] shrink-0">
                            {item.minutes}m
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

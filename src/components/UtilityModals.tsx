import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Delete, Palette, TrendingUp, X } from 'lucide-react';
import { THEME_LIST } from '../data/themes';
import type {
  AppState,
  AttendanceStatus,
  StudyTask,
  SubjectId,
  ThemeId,
} from '../types/study';
import { computeSubjectAvg } from '../utils/analytics';
import { toISODate } from '../utils/ethiopianDate';
import { SubjectIcon3D } from './SubjectIcons3D';

export const ModalSheet: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, onClose, children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    className="no-print fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 backdrop-blur-sm"
  >
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-[430px] max-h-[88dvh] overflow-y-auto rounded-t-[30px] bg-[#F4F7FD]/96 dark:bg-[#0B1224]/96 backdrop-blur-2xl border-t border-x border-white/80 dark:border-white/15 shadow-2xl p-4 pb-safe"
    >
      <div className="w-10 h-1 rounded-full bg-slate-400/40 mx-auto mb-3" />
      <div className="flex items-start justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-[18px] font-bold text-slate-900 dark:text-slate-50 font-display leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-slate-900/8 dark:bg-white/12 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      {children}
    </motion.div>
  </motion.div>
);

/* 1. Quick Add Modal (Task, Quiz Mark, or Today's Attendance) */
export const QuickAddModal: React.FC<{
  state: AppState;
  onClose: () => void;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onQuickAddMark: (
    subjectId: SubjectId,
    semester: 'sem1' | 'sem2',
    label: string,
    earned: number,
    maxWeight: number
  ) => void;
  onSetAttendance: (date: string, status: AttendanceStatus, reason?: string) => void;
  showToast: (msg: string) => void;
  onTap: () => void;
}> = ({ state, onClose, onAddTask, onQuickAddMark, onSetAttendance, showToast, onTap }) => {
  const [mode, setMode] = useState<'mark' | 'task' | 'attendance'>('mark');
  const [subId, setSubId] = useState<SubjectId>('mathematics');
  const [sem, setSem] = useState<'sem1' | 'sem2'>('sem2');
  const [markLabel, setMarkLabel] = useState('Quiz');
  const [earned, setEarned] = useState('18');
  const [maxW, setMaxW] = useState('20');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState<'homework' | 'exam'>('homework');
  const [due, setDue] = useState(() => toISODate(new Date(Date.now() + 86400000 * 2)));
  const [reason, setReason] = useState('');
  const todayISO = toISODate(new Date());

  return (
    <ModalSheet title="Quick Capture" subtitle="Log anything in 3 seconds" onClose={onClose}>
      <div className="grid grid-cols-3 gap-1.5 bg-slate-900/6 dark:bg-white/10 p-1 rounded-2xl mb-4">
        {(
          [
            { id: 'mark', label: 'Quiz Mark' },
            { id: 'task', label: 'Task / Exam' },
            { id: 'attendance', label: 'Today ✓/✕' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              onTap();
              setMode(t.id);
            }}
            className={`min-h-[38px] rounded-xl text-[11px] font-bold cursor-pointer ${
              mode === t.id
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === 'mark' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickAddMark(subId, sem, markLabel, Number(earned) || 0, Math.max(1, Number(maxW) || 1));
            onClose();
          }}
          className="space-y-3"
        >
          <select
            value={subId}
            onChange={(e) => setSubId(e.target.value as SubjectId)}
            className="w-full h-11 rounded-2xl px-3 bg-white dark:bg-slate-900 text-[13px] font-medium text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
          >
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.amharicName})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={sem}
              onChange={(e) => setSem(e.target.value as 'sem1' | 'sem2')}
              className="h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            >
              <option value="sem1">Semester 1</option>
              <option value="sem2">Semester 2</option>
            </select>
            <input
              type="text"
              value={markLabel}
              onChange={(e) => setMarkLabel(e.target.value)}
              placeholder="Label (Quiz 2)"
              className="h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            />
          </div>
          <div className="grid grid-cols-[1fr_20px_1fr] items-center gap-2">
            <input
              type="number"
              step="0.5"
              value={earned}
              onChange={(e) => setEarned(e.target.value)}
              className="h-12 rounded-2xl text-center text-[20px] font-bold tabular-nums bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
              placeholder="18"
            />
            <span className="text-center text-slate-400 font-bold text-[18px]">/</span>
            <input
              type="number"
              step="1"
              value={maxW}
              onChange={(e) => setMaxW(e.target.value)}
              className="h-12 rounded-2xl text-center text-[20px] font-bold tabular-nums bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
              placeholder="20"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-2xl text-white font-bold text-[13px] cursor-pointer shadow-[0_8px_18px_var(--accent-glow)]"
            style={{ background: 'var(--accent)' }}
          >
            Save Mark (
            {Math.round(((Number(earned) || 0) / Math.max(1, Number(maxW) || 1)) * 100)}%)
          </button>
        </form>
      )}

      {mode === 'task' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!taskTitle.trim()) return;
            onAddTask({
              title: taskTitle.trim(),
              subjectId: subId,
              type: taskType,
              priority: taskType === 'exam' ? 'high' : 'medium',
              dueDate: due,
              completed: false,
            });
            showToast('Task captured');
            onClose();
          }}
          className="space-y-3"
        >
          <input
            type="text"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Homework or exam title..."
            className="w-full h-11 rounded-2xl px-3 bg-white dark:bg-slate-900 text-[13px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
          />
          <select
            value={subId}
            onChange={(e) => setSubId(e.target.value as SubjectId)}
            className="w-full h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
          >
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value as 'homework' | 'exam')}
              className="h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            >
              <option value="homework">Homework</option>
              <option value="exam">Exam / Quiz</option>
            </select>
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] tabular-nums text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-2xl text-white font-bold text-[13px] cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            Add to Planner
          </button>
        </form>
      )}

      {mode === 'attendance' && (
        <div className="space-y-3">
          <p className="text-[12px] text-slate-600 dark:text-slate-300">
            Tick attendance for <strong>{todayISO}</strong>:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                onSetAttendance(todayISO, 'present');
                showToast('Today marked Present ✓');
                onClose();
              }}
              className="min-h-[54px] rounded-2xl bg-emerald-500 text-white font-bold text-[13px] cursor-pointer shadow-sm active:scale-95 transition-transform"
            >
              ✓ Present
            </button>
            <button
              type="button"
              onClick={() => {
                onSetAttendance(todayISO, 'absent', reason.trim() || undefined);
                showToast('Today marked Absent');
                onClose();
              }}
              className="min-h-[54px] rounded-2xl bg-rose-500 text-white font-bold text-[13px] cursor-pointer shadow-sm active:scale-95 transition-transform"
            >
              ✕ Absent
            </button>
            <button
              type="button"
              onClick={() => {
                onSetAttendance(todayISO, 'holiday', reason.trim() || 'Holiday');
                showToast('Today marked Holiday');
                onClose();
              }}
              className="min-h-[54px] rounded-2xl bg-amber-400 text-slate-900 font-bold text-[13px] cursor-pointer shadow-sm active:scale-95 transition-transform"
            >
              ★ Holiday
            </button>
          </div>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Optional reason if absent or holiday..."
            className="w-full h-10 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
          />
        </div>
      )}
    </ModalSheet>
  );
};

/* 2. Live 6-Theme Switcher Modal */
export const ThemePaletteModal: React.FC<{
  currentTheme: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  onClose: () => void;
}> = ({ currentTheme, onSelectTheme, onClose }) => (
  <ModalSheet
    title="Theme Atmosphere"
    subtitle="Shifts aurora ribbons, bento glass, and 3D crystal brain hue"
    onClose={onClose}
  >
    <div className="grid grid-cols-2 gap-2.5">
      {THEME_LIST.map((t) => {
        const active = t.id === currentTheme;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              onSelectTheme(t.id);
              onClose();
            }}
            className={`rounded-2xl p-3 text-left border transition-all active:scale-95 cursor-pointer ${
              active
                ? 'border-[var(--accent)] bg-white dark:bg-slate-800 shadow-[0_6px_18px_var(--accent-glow)]'
                : 'border-slate-200/80 dark:border-white/12 bg-white/70 dark:bg-white/6'
            }`}
          >
            <div
              className="h-12 w-full rounded-xl mb-2.5 flex items-center justify-end p-2 shadow-inner"
              style={{ background: t.swatchGradient }}
            >
              {active ? (
                <span className="w-6 h-6 rounded-full bg-white text-slate-900 flex items-center justify-center shadow">
                  <Check className="w-3.5 h-3.5" />
                </span>
              ) : (
                <Palette className="w-4 h-4 text-white/80" />
              )}
            </div>
            <p className="text-[13px] font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {t.name}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-300 mt-0.5">
              {t.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  </ModalSheet>
);

/* 3. Working Frosted-Glass Scientific Calculator */
function safeEvalMath(expr: string, degMode: boolean, lastAns: number): string {
  try {
    let cleaned = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, `(${Math.PI})`)
      .replace(/\be\b/g, `(${Math.E})`)
      .replace(/Ans/g, `(${lastAns})`)
      .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)')
      .replace(/\^/g, '**')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/log\(/g, 'Math.log10(');

    // Handle trig functions cleanly with DEG/RAD scaling
    const trigScale = degMode ? `*${Math.PI}/180` : '';
    cleaned = cleaned
      .replace(/sin\(([^()]+)\)/g, (_, inner) => `Math.sin((${inner})${trigScale})`)
      .replace(/cos\(([^()]+)\)/g, (_, inner) => `Math.cos((${inner})${trigScale})`)
      .replace(/tan\(([^()]+)\)/g, (_, inner) => `Math.tan((${inner})${trigScale})`);

    // Whitelist safe characters only after stripping allowed Math.* identifiers
    const stripped = cleaned.replace(/Math\.(sqrt|log10|log|sin|cos|tan|PI|E)/g, '');
    if (/[^0-9+\-*/(). ,]/.test(stripped)) {
      return 'Error';
    }
    const result = Function(`"use strict"; return (${cleaned})`)();
    if (typeof result !== 'number' || !Number.isFinite(result)) return 'Error';
    const rounded = Math.round(result * 1e9) / 1e9;
    return String(Math.abs(rounded) < 1e-12 ? 0 : rounded);
  } catch {
    return 'Error';
  }
}

export const ScientificCalculatorModal: React.FC<{ onClose: () => void; onTap: () => void }> = ({
  onClose,
  onTap,
}) => {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [ans, setAns] = useState(0);
  const [degMode, setDegMode] = useState(true);

  const press = (val: string) => {
    onTap();
    if (val === 'C') {
      setExpr('');
      setResult('0');
      return;
    }
    if (val === 'DEL') {
      setExpr((e) => e.slice(0, -1));
      return;
    }
    if (val === '=') {
      const out = safeEvalMath(expr || String(ans), degMode, ans);
      setResult(out);
      const n = Number(out);
      if (Number.isFinite(n)) setAns(n);
      return;
    }
    if (val === 'x²') {
      setExpr((e) => `${e}^2`);
      return;
    }
    setExpr((e) => e + val);
  };

  const sciKeys = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', '√(', 'x²', '^', '(', ')', 'π', 'e'];
  const numKeys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '%', '+'];

  return (
    <ModalSheet
      title="Scientific Calculator"
      subtitle="100% offline math keypad"
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {/* Display */}
        <div className="glass-smoked p-4 text-right text-white">
          <div className="flex items-center justify-between mb-1">
            <button
              type="button"
              onClick={() => setDegMode((d) => !d)}
              className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-wide cursor-pointer"
            >
              {degMode ? 'DEG' : 'RAD'}
            </button>
            <span className="text-[11px] text-white/60 font-mono-num truncate max-w-[230px]">
              {expr || '0'}
            </span>
          </div>
          <p className="text-[32px] font-bold font-mono-num leading-tight truncate">{result}</p>
        </div>

        {/* Scientific Row */}
        <div className="grid grid-cols-4 gap-1.5">
          {sciKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              className="h-10 rounded-xl bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-100 text-[12px] font-semibold font-mono-num border border-white/80 dark:border-white/12 active:scale-95 transition-transform cursor-pointer"
            >
              {k}
            </button>
          ))}
        </div>

        {/* Main Keypad */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => press('C')}
            className="h-12 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-[13px] cursor-pointer"
          >
            AC
          </button>
          <button
            type="button"
            onClick={() => press('Ans')}
            className="h-12 rounded-2xl bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-100 font-semibold text-[12px] cursor-pointer"
          >
            Ans
          </button>
          <button
            type="button"
            onClick={() => press('DEL')}
            className="h-12 rounded-2xl bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => press('=')}
            className="h-12 rounded-2xl text-white font-bold text-[18px] shadow-md cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            =
          </button>
          {numKeys.map((k) => {
            const isOp = ['÷', '×', '−', '+'].includes(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => press(k)}
                className={`h-12 rounded-2xl text-[16px] font-bold font-mono-num active:scale-95 transition-transform cursor-pointer ${
                  isOp
                    ? 'bg-[var(--accent)]/14 text-[var(--accent)] border border-[var(--accent)]/25'
                    : 'bg-white/85 dark:bg-white/10 text-slate-900 dark:text-white border border-white/80 dark:border-white/12'
                }`}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </ModalSheet>
  );
};

/* 4. Grade Predictor ("What-If" Simulator) */
export const GradePredictorModal: React.FC<{
  state: AppState;
  onUpdateTarget: (targetPct: number) => void;
  onClose: () => void;
}> = ({ state, onUpdateTarget, onClose }) => {
  const [simOffsets, setSimOffsets] = useState<Record<string, number>>({});

  const simRows = useMemo(
    () =>
      state.subjects.map((sub) => {
        const base = computeSubjectAvg(sub, 'full') ?? 75;
        const offset = simOffsets[sub.id] ?? 0;
        const simulated = Math.max(0, Math.min(100, base + offset));
        return { sub, base, offset, simulated };
      }),
    [state.subjects, simOffsets]
  );

  const baseOverall =
    simRows.reduce((acc, r) => acc + r.base, 0) / Math.max(1, simRows.length);
  const simOverall =
    simRows.reduce((acc, r) => acc + r.simulated, 0) / Math.max(1, simRows.length);
  const delta = simOverall - baseOverall;

  return (
    <ModalSheet
      title="Grade Predictor"
      subtitle="Slide any subject to simulate your final year average"
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="glass-vibrant p-4 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-white/85 text-[11px]">
              <TrendingUp className="w-3.5 h-3.5" /> Simulated Overall
            </div>
            <p className="text-[28px] font-bold tabular-nums font-display leading-tight">
              {simOverall.toFixed(1)}%
            </p>
            <p className="text-[11px] text-white/85 tabular-nums">
              {delta >= 0 ? `+${delta.toFixed(1)}%` : `${delta.toFixed(1)}%`} vs current{' '}
              {baseOverall.toFixed(1)}%
            </p>
          </div>
          <label className="text-right text-[10px] text-white/80">
            Target %
            <input
              type="number"
              min={50}
              max={100}
              value={state.profile.targetPct}
              onChange={(e) =>
                onUpdateTarget(Math.max(50, Math.min(100, Number(e.target.value) || 90)))
              }
              className="block mt-1 w-16 h-9 rounded-xl bg-white/20 text-white text-center font-bold tabular-nums text-[14px] border border-white/30"
            />
          </label>
        </div>

        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
          {simRows.map(({ sub, offset, simulated }) => (
            <div
              key={sub.id}
              className="rounded-2xl bg-white/75 dark:bg-white/8 border border-white/80 dark:border-white/12 p-3"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <SubjectIcon3D subjectId={sub.id} size={26} />
                  <span className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
                    {sub.name}
                  </span>
                </div>
                <span className="text-[12px] font-bold tabular-nums text-[var(--accent)]">
                  {simulated.toFixed(1)}%{' '}
                  {offset !== 0 && (
                    <span className={offset > 0 ? 'text-emerald-600' : 'text-rose-500'}>
                      ({offset > 0 ? `+${offset}` : offset})
                    </span>
                  )}
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={20}
                step={1}
                value={offset}
                onChange={(e) =>
                  setSimOffsets((p) => ({ ...p, [sub.id]: Number(e.target.value) }))
                }
                className="w-full accent-[var(--accent)]"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSimOffsets({})}
          className="w-full min-h-[40px] rounded-xl bg-slate-900/8 dark:bg-white/10 text-[12px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          Reset Sliders
        </button>
      </div>
    </ModalSheet>
  );
};
